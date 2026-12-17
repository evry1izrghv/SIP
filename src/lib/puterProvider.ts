import type {
  ChatMessage as PuterChatMessage,
  ChatResponse as PuterChatResponse,
  ChatResponseChunk,
  StreamingChatOptions,
  Tool as PuterTool,
  ToolCall as PuterToolCall,
} from '@heyputer/puter.js';
import type {ToolCallTrace} from '../types';
import {buildSystemInstruction, type SystemInstructionParams} from './promptBuilder';
import {detectSensitiveInput} from './voiceUtils';

export const PUTER_MODEL = 'gpt-5-nano';
const MAX_TOOL_CALLS_PER_TURN = 4;
const MAX_TOOL_ROUNDS = 3;
const SAFE_TOOL_NAMES = new Set(['get_weather', 'calculator', 'lookup_upi_safety_protocol']);
const SAFE_FRAUD_CATEGORIES = new Set([
  'none',
  'unauthorized_upi',
  'otp_pin_phishing',
  'remote_access_scam',
  'qr_collect_scam',
  'digital_arrest',
  'fake_helpline',
]);

export interface PuterCallParams extends SystemInstructionParams {
  message: string;
  history: Array<{role: 'user' | 'assistant'; content: string}>;
  temperature?: number;
  maxTokens?: number;
  useTools?: boolean;
  puterConsentGranted?: boolean;
}

export interface PuterCallResult {
  reply: string;
  latencyMs: number;
  ttftMs: number;
  providerLabel: string;
  toolTrace: ToolCallTrace[];
}

interface PuterCallOptions {
  signal?: AbortSignal;
  onDelta?: (partialText: string, delta: string, elapsedMs: number) => void;
}

interface ToolCatalogItem {
  name?: unknown;
  description?: unknown;
  parameters?: unknown;
}

let cachedToolDeclarations: PuterTool[] | null = null;

function redactText(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  return detectSensitiveInput(value.trim().slice(0, maxLength)).redactedText;
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    const error = new Error('The Puter request was cancelled.');
    error.name = 'AbortError';
    throw error;
  }
}

function withAbort<T>(promise: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return promise;
  if (signal.aborted) {
    const error = new Error('The Puter request was cancelled.');
    error.name = 'AbortError';
    return Promise.reject(error);
  }

  return new Promise<T>((resolve, reject) => {
    const cleanup = () => signal.removeEventListener('abort', onAbort);
    const onAbort = () => {
      cleanup();
      const error = new Error('The Puter request was cancelled.');
      error.name = 'AbortError';
      reject(error);
    };
    signal.addEventListener('abort', onAbort, {once: true});
    promise.then(
      (value) => {
        cleanup();
        resolve(value);
      },
      (error: unknown) => {
        cleanup();
        reject(error);
      },
    );
  });
}

function safeFraudContext(
  context: PuterCallParams['fraudContext'],
): PuterCallParams['fraudContext'] {
  if (!context) return undefined;
  return {
    isFraud: context.isFraud === true,
    category:
      typeof context.category === 'string' && SAFE_FRAUD_CATEGORIES.has(context.category)
        ? context.category
        : 'none',
  };
}

/**
 * Build the exact provider payload locally, with the same bounds and common
 * credential redaction used by the server adapters. This does not make the
 * browser-side redaction exhaustive; users should still avoid sharing secrets.
 */
export function buildPuterMessages(params: PuterCallParams): PuterChatMessage[] {
  if (!params.puterConsentGranted) {
    throw new Error('Puter is selected, but data-sharing consent is off. Review the Puter notice in Settings to continue.');
  }

  const message = typeof params.message === 'string' ? params.message.trim() : '';
  if (!message || message.length > 4000) {
    throw new Error('Please provide a message between 1 and 4000 characters.');
  }

  const safeParams: SystemInstructionParams = {
    language: params.language,
    systemPrompt: redactText(params.systemPrompt, 2500),
    memoryContext: redactText(params.memoryContext, 2000),
    ragContext: redactText(params.ragContext, 3500),
    bankDemoContext: redactText(params.bankDemoContext, 700),
    fraudContext: safeFraudContext(params.fraudContext),
  };
  const history = (Array.isArray(params.history) ? params.history : [])
    .slice(-24)
    .filter(
      (turn): turn is {role: 'user' | 'assistant'; content: string} =>
        Boolean(turn) &&
        (turn.role === 'user' || turn.role === 'assistant') &&
        typeof turn.content === 'string' &&
        turn.content.trim().length > 0,
    )
    .map((turn) => ({
      role: turn.role,
      content: detectSensitiveInput(turn.content.trim().slice(0, 1500)).redactedText,
    }));

  return [
    {role: 'system', content: buildSystemInstruction(safeParams)},
    ...history,
    {role: 'user', content: detectSensitiveInput(message).redactedText},
  ];
}

function parseArguments(value: unknown): Record<string, unknown> {
  if (typeof value === 'string') {
    try {
      const parsed: unknown = JSON.parse(value);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

async function loadPuterToolDeclarations(signal?: AbortSignal): Promise<PuterTool[]> {
  if (cachedToolDeclarations) return cachedToolDeclarations;
  throwIfAborted(signal);
  const requestController = new AbortController();
  const timeout = setTimeout(() => requestController.abort(), 3000);
  const forwardAbort = () => requestController.abort();
  signal?.addEventListener('abort', forwardAbort, {once: true});

  try {
    const res = await fetch('/api/tools', {signal: requestController.signal});
    if (!res.ok) return [];
    const payload = (await res.json()) as {tools?: ToolCatalogItem[]};
    const declarations = (Array.isArray(payload.tools) ? payload.tools : [])
      .filter(
        (tool) =>
          typeof tool.name === 'string' &&
          SAFE_TOOL_NAMES.has(tool.name) &&
          typeof tool.description === 'string' &&
          Boolean(tool.parameters) &&
          typeof tool.parameters === 'object' &&
          !Array.isArray(tool.parameters),
      )
      .map((tool) => ({
        type: 'function',
        function: {
          name: tool.name as string,
          description: tool.description as string,
          parameters: tool.parameters as object,
        },
      }));
    cachedToolDeclarations = declarations;
    return declarations;
  } catch (error) {
    if (signal?.aborted) throw error;
    // Tool calling is optional. If the app API is unavailable, the direct Puter
    // chat can still work without tools (including when /api/chat is misrouted).
    return [];
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', forwardAbort);
  }
}

function isToolTrace(value: unknown, expectedName: string): value is ToolCallTrace {
  if (!value || typeof value !== 'object') return false;
  const trace = value as Partial<ToolCallTrace>;
  return (
    trace.name === expectedName &&
    typeof trace.result === 'string' &&
    typeof trace.durationMs === 'number' &&
    (trace.status === 'ok' || trace.status === 'error' || trace.status === 'timeout')
  );
}

function failedToolTrace(
  name: string,
  args: Record<string, unknown>,
  message: string,
  status: ToolCallTrace['status'] = 'error',
): ToolCallTrace {
  return {
    name,
    args,
    result: JSON.stringify({error: message}),
    durationMs: 0,
    status,
  };
}

async function executePuterTool(
  call: PuterToolCall,
  signal?: AbortSignal,
): Promise<ToolCallTrace> {
  const name = call.function.name;
  const rawArgs = parseArguments(call.function.arguments);
  const args = Object.fromEntries(
    Object.entries(rawArgs).map(([key, value]) => [
      key,
      typeof value === 'string' ? detectSensitiveInput(value).redactedText : value,
    ]),
  );
  const started = performance.now();
  if (!SAFE_TOOL_NAMES.has(name)) {
    return failedToolTrace(name, args, 'This tool is not available to the Puter provider.');
  }

  try {
    const res = await fetch('/api/tools/execute', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({name, args}),
      signal,
    });
    if (!res.ok) throw new Error('Tool endpoint unavailable.');
    const result: unknown = await res.json();
    if (!isToolTrace(result, name)) throw new Error('Invalid tool response.');
    return result;
  } catch (error) {
    if (signal?.aborted) throw error;
    return failedToolTrace(
      name,
      args,
      `The ${name} tool could not be reached. Do not claim that it ran; answer without tool-verified data.`,
      Math.round(performance.now() - started) > 6000 ? 'timeout' : 'error',
    );
  }
}

function extractText(content: unknown): string {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content
    .map((part) => {
      if (typeof part === 'string') return part;
      if (part && typeof part === 'object' && typeof (part as {text?: unknown}).text === 'string') {
        return (part as {text: string}).text;
      }
      return '';
    })
    .join('');
}

function makeToolCall(name: string, id: string | undefined, args: unknown): PuterToolCall {
  const parsedArgs = parseArguments(args);
  return {
    id: id || `puter-tool-${Math.random().toString(36).slice(2, 9)}`,
    function: {name, arguments: JSON.stringify(parsedArgs)},
  };
}

async function readStreamingResponse(
  puter: (typeof import('@heyputer/puter.js'))['puter'],
  messages: PuterChatMessage[],
  options: Omit<StreamingChatOptions, 'stream'>,
  signal: AbortSignal | undefined,
  onDelta: PuterCallOptions['onDelta'],
  turnStarted: number,
): Promise<{text: string; calls: PuterToolCall[]; ttftMs: number}> {
  const stream = await withAbort(
    puter.ai.chat(messages, {...options, stream: true}) as Promise<AsyncIterable<ChatResponseChunk>>,
    signal,
  );
  const iterator = stream[Symbol.asyncIterator]();
  let text = '';
  let ttftMs = 0;
  const calls: PuterToolCall[] = [];

  try {
    while (true) {
      const next = await withAbort(iterator.next(), signal);
      if (next.done) break;
      const chunk = next.value;
      if (chunk.type === 'error') {
        throw new Error(chunk.message || 'Puter streaming response failed.');
      }
      if (chunk.type === 'text' && chunk.text) {
        if (ttftMs === 0) ttftMs = Math.round(performance.now() - turnStarted);
        text += chunk.text;
        onDelta?.(text, chunk.text, Math.round(performance.now() - turnStarted));
      } else if (chunk.type === 'tool_use' && chunk.name) {
        calls.push(makeToolCall(chunk.name, chunk.id, chunk.input));
      }
    }
  } finally {
    if (signal?.aborted) {
      void iterator.return?.().catch(() => undefined);
    }
  }

  return {text, calls, ttftMs};
}

export async function callPuter(
  params: PuterCallParams,
  callOptions: PuterCallOptions = {},
): Promise<PuterCallResult> {
  // Consent is checked before loading the SDK, asking for Puter authorization,
  // or making any network request.
  const messages = buildPuterMessages(params);
  if (typeof window === 'undefined') {
    throw new Error('Puter.js is available only in the browser.');
  }

  throwIfAborted(callOptions.signal);
  const {puter} = await import('@heyputer/puter.js');
  const start = performance.now();
  const toolTrace: ToolCallTrace[] = [];
  const tools = params.useTools === false ? [] : await loadPuterToolDeclarations(callOptions.signal);
  const temperature =
    typeof params.temperature === 'number' && Number.isFinite(params.temperature)
      ? Math.max(0, Math.min(1.2, params.temperature))
      : 0.3;
  const maxTokens =
    typeof params.maxTokens === 'number' && Number.isFinite(params.maxTokens)
      ? Math.round(Math.max(64, Math.min(1200, params.maxTokens)))
      : 300;
  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    throwIfAborted(callOptions.signal);
    const canUseTools = tools.length > 0 && toolTrace.length < MAX_TOOL_CALLS_PER_TURN && round < MAX_TOOL_ROUNDS - 1;
    const baseOptions = {
      model: PUTER_MODEL,
      temperature,
      max_tokens: maxTokens,
      normalize: true,
      ...(canUseTools ? {tools} : {}),
    };
    let responseText = '';
    let calls: PuterToolCall[] = [];
    let turnTtftMs = 0;

    if (callOptions.onDelta) {
      const streamed = await readStreamingResponse(
        puter,
        messages,
        baseOptions,
        callOptions.signal,
        callOptions.onDelta,
        start,
      );
      responseText = streamed.text;
      calls = streamed.calls;
      turnTtftMs = streamed.ttftMs;
    } else {
      const response = await withAbort(
        puter.ai.chat(messages, baseOptions) as Promise<PuterChatResponse>,
        callOptions.signal,
      );
      responseText = extractText(response.message?.content);
      calls = response.message?.tool_calls ?? [];
      turnTtftMs = Math.round(performance.now() - start);
    }

    throwIfAborted(callOptions.signal);
    if (calls.length > 0) {
      // Do not leave an incomplete tool-planning phrase visible while the final
      // answer is being generated after tool results arrive.
      if (responseText && callOptions.onDelta) callOptions.onDelta('', '', Math.round(performance.now() - start));
      if (round === MAX_TOOL_ROUNDS - 1) {
        throw new Error('Puter tool execution exceeded the maximum number of rounds.');
      }

      messages.push({role: 'assistant', content: responseText, tool_calls: calls});
      for (const call of calls) {
        throwIfAborted(callOptions.signal);
        if (toolTrace.length >= MAX_TOOL_CALLS_PER_TURN) {
          messages.push({
            role: 'tool',
            tool_call_id: call.id,
            content: JSON.stringify({error: 'Tool call limit reached. Continue without additional tool calls.'}),
          });
          continue;
        }
        const trace = await executePuterTool(call, callOptions.signal);
        toolTrace.push(trace);
        messages.push({role: 'tool', tool_call_id: call.id, content: trace.result});
      }
      continue;
    }

    const reply = responseText.trim();
    if (!reply) throw new Error('Puter returned an empty response. Please try again.');
    if (callOptions.onDelta && !turnTtftMs) turnTtftMs = Math.round(performance.now() - start);
    return {
      reply,
      latencyMs: Math.round(performance.now() - start),
      ttftMs: turnTtftMs || Math.round(performance.now() - start),
      providerLabel: `puter:${PUTER_MODEL}`,
      toolTrace,
    };
  }

  throw new Error('Puter tool execution exceeded the maximum number of rounds.');
}
