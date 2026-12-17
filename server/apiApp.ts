import express from 'express';
import type {Request, Response} from 'express';
import type {LanguageMode, SttProviderId, TtsEngineMode, WhisperModelSize} from '../src/types';
import {
  callLlmUnified,
  formatApiError,
  getGeminiClients,
  streamLlmUnified,
  type LlmTurnParams,
  type ServerLlmProviderId,
} from './llmProviders';
import {
  getProviderCapabilities,
  synthesizeTtsServer,
  transcribeAudioServer,
} from './mediaProviders';
import {executeServerTool, listToolCatalog} from './toolRegistry';
import {detectSensitiveInput} from '../src/lib/voiceUtils';
import {rateLimit} from './rateLimit';

interface RawHistoryItem {
  role?: string;
  content?: string;
}

function redactText(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== 'string' || !value.trim()) return undefined;
  return detectSensitiveInput(value.trim().slice(0, maxLength)).redactedText;
}

const FRAUD_CATEGORIES = new Set([
  'none',
  'unauthorized_upi',
  'otp_pin_phishing',
  'remote_access_scam',
  'qr_collect_scam',
  'digital_arrest',
  'fake_helpline',
]);

export function parseChatBody(body: Record<string, unknown>): LlmTurnParams | {error: string} {
  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
  if (!rawMessage || rawMessage.length > 4000) {
    return {error: 'Please provide a message between 1 and 4000 characters.'};
  }
  if (body.llmProvider === 'puter-gpt5-nano') {
    return {error: 'Puter is a consented browser-side provider and cannot be routed through the server chat API.'};
  }
  const message = detectSensitiveInput(rawMessage).redactedText;

  const language: LanguageMode =
    body.language === 'hi-IN' || body.language === 'en-IN' ? body.language : 'hinglish';

  const llmProvider: ServerLlmProviderId =
    body.llmProvider === 'gemini-hydrogen' ||
    body.llmProvider === 'openai-gpt4o-mini' ||
    body.llmProvider === 'gemini-flash-lite'
      ? body.llmProvider
      : 'gemini-flash-lite';

  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const history = rawHistory
    .slice(-24)
    .filter(
      (item: unknown): item is {role: 'user' | 'assistant'; content: string} =>
        Boolean(item) &&
        typeof item === 'object' &&
        ((item as RawHistoryItem).role === 'user' || (item as RawHistoryItem).role === 'assistant') &&
        typeof (item as RawHistoryItem).content === 'string' &&
        (item as RawHistoryItem).content!.trim().length > 0,
    )
    .map((item) => ({
      role: item.role,
      content: detectSensitiveInput(item.content.trim().slice(0, 1500)).redactedText,
    }));

  const fraudBody =
    body.fraudContext && typeof body.fraudContext === 'object'
      ? (body.fraudContext as {isFraud?: unknown; category?: unknown})
      : undefined;
  const fraudContext = fraudBody
    ? {
        isFraud: fraudBody.isFraud === true,
        category:
          typeof fraudBody.category === 'string' && FRAUD_CATEGORIES.has(fraudBody.category)
            ? fraudBody.category
            : 'none',
      }
    : undefined;
  const requestedTemperature = typeof body.temperature === 'number' ? body.temperature : 0.3;
  const requestedMaxTokens = typeof body.maxTokens === 'number' ? body.maxTokens : 300;

  return {
    message,
    history,
    language,
    llmProvider,
    temperature: Number.isFinite(requestedTemperature)
      ? Math.max(0, Math.min(1.2, requestedTemperature))
      : 0.3,
    maxTokens: Number.isFinite(requestedMaxTokens)
      ? Math.round(Math.max(64, Math.min(1200, requestedMaxTokens)))
      : 300,
    systemPrompt: redactText(body.systemPrompt, 2500),
    memoryContext: redactText(body.memoryContext, 2000),
    ragContext: redactText(body.ragContext, 3500),
    useTools: body.useTools !== false,
    fraudContext,
    bankDemoContext: redactText(body.bankDemoContext, 700),
  };
}

function respondIfLlmApiKeyMissing(provider: ServerLlmProviderId, res: Response): boolean {
  const keyName = provider === 'openai-gpt4o-mini' ? 'OPENAI_API_KEY' : 'GEMINI_API_KEY';
  if (process.env[keyName]?.trim()) return false;

  res.status(503).json({
    error: `${keyName} is not configured on the server. Set it as a server-side environment variable and redeploy.`,
    code: 'MISSING_API_KEY',
  });
  return true;
}

export function createApiApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    // Keep production pages non-embeddable, but allow the sandbox's development preview frame.
    if (process.env.NODE_ENV === 'production') {
      res.setHeader('X-Frame-Options', 'DENY');
    }
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'microphone=(self), camera=()');
    next();
  });
  app.use('/api', rateLimit({bucket: 'api', limit: 60, windowMs: 60_000}));
  app.use(
    ['/api/chat', '/api/chat/stream', '/api/ab-test', '/api/embeddings'],
    rateLimit({bucket: 'ai', limit: 10, windowMs: 60_000}),
  );
  app.use(
    ['/api/tts', '/api/transcribe'],
    rateLimit({bucket: 'media', limit: 12, windowMs: 60_000}),
  );
  app.use(express.json({limit: '4mb'}));

  app.get('/api/health', async (_req: Request, res: Response) => {
    const caps = await getProviderCapabilities();
    res.json(caps);
  });

  app.get('/api/tools', (_req: Request, res: Response) => {
    res.json({tools: listToolCatalog()});
  });

  app.get('/api/blueprint', (_req: Request, res: Response) => {
    res.redirect(302, '/assets/SurakshaVoice_Complete_A_to_Z_Blueprint.md');
  });

  app.post('/api/tools/execute', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as {name?: unknown; args?: unknown};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const args =
      body.args && typeof body.args === 'object' && !Array.isArray(body.args)
        ? (body.args as Record<string, unknown>)
        : {};
    if (!name) {
      res.status(400).json({error: 'Tool name is required.'});
      return;
    }
    const trace = await executeServerTool(name, args);
    res.json(trace);
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const parsed = parseChatBody((req.body ?? {}) as Record<string, unknown>);
    if ('error' in parsed) {
      res.status(400).json({error: parsed.error, code: 'INVALID_INPUT'});
      return;
    }
    if (respondIfLlmApiKeyMissing(parsed.llmProvider, res)) return;
    try {
      const output = await callLlmUnified(parsed);
      if (!output.reply) {
        res.status(502).json({
          error: 'Assistant returned an empty response. Please try asking again.',
          code: 'EMPTY_RESPONSE',
        });
        return;
      }
      res.json(output);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({error: formatted.message, code: formatted.code});
    }
  });

  app.post('/api/chat/stream', async (req: Request, res: Response) => {
    const parsed = parseChatBody((req.body ?? {}) as Record<string, unknown>);
    if ('error' in parsed) {
      res.status(400).json({error: parsed.error, code: 'INVALID_INPUT'});
      return;
    }
    if (respondIfLlmApiKeyMissing(parsed.llmProvider, res)) return;

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const writeEvent = (payload: Record<string, unknown>) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    try {
      const out = await streamLlmUnified(parsed, {
        onToolTrace: (toolTrace) => writeEvent({type: 'tool_trace', toolTrace}),
        onDelta: (text) => writeEvent({type: 'delta', text}),
      });
      writeEvent({
        type: 'done',
        reply: out.reply,
        latencyMs: out.latencyMs,
        ttftMs: out.ttftMs,
        providerLabel: out.providerLabel,
        toolTrace: out.toolTrace,
      });
      res.end();
    } catch (err) {
      const formatted = formatApiError(err);
      writeEvent({type: 'error', error: formatted.message, code: formatted.code});
      res.end();
    }
  });

  app.post('/api/ab-test', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as {
      transcript?: string;
      promptA?: string;
      promptB?: string;
      llmProvider?: ServerLlmProviderId;
    };
    const rawTranscript = typeof body.transcript === 'string' ? body.transcript.trim() : '';
    const rawPromptA = typeof body.promptA === 'string' ? body.promptA.trim() : '';
    const rawPromptB = typeof body.promptB === 'string' ? body.promptB.trim() : '';
    if (rawTranscript.length > 4000 || rawPromptA.length > 2500 || rawPromptB.length > 2500) {
      res.status(400).json({error: 'Transcript and prompts exceed their maximum lengths.'});
      return;
    }
    const transcript = redactText(rawTranscript, 4000) ?? '';
    const promptA = redactText(rawPromptA, 2500) ?? '';
    const promptB = redactText(rawPromptB, 2500) ?? '';
    const llmProvider: ServerLlmProviderId =
      body.llmProvider === 'gemini-hydrogen' ||
      body.llmProvider === 'openai-gpt4o-mini' ||
      body.llmProvider === 'gemini-flash-lite'
        ? body.llmProvider
        : 'gemini-flash-lite';

    if (!transcript || !promptA || !promptB) {
      res.status(400).json({error: 'transcript, promptA, and promptB are required.'});
      return;
    }
    if (respondIfLlmApiKeyMissing(llmProvider, res)) return;

    try {
      const [resultA, resultB] = await Promise.all([
        callLlmUnified({
          message: transcript,
          history: [],
          language: 'en-IN',
          llmProvider,
          systemPrompt: promptA,
          useTools: false,
        }),
        callLlmUnified({
          message: transcript,
          history: [],
          language: 'en-IN',
          llmProvider,
          systemPrompt: promptB,
          useTools: false,
        }),
      ]);
      res.json({resultA, resultB});
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({error: formatted.message, code: formatted.code});
    }
  });

  app.post('/api/embeddings', async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'GEMINI_API_KEY not configured for cloud embeddings.',
        code: 'MISSING_API_KEY',
      });
      return;
    }
    const body = (req.body ?? {}) as {texts?: unknown};
    const rawTexts = Array.isArray(body.texts)
      ? body.texts
          .filter((t): t is string => typeof t === 'string' && t.trim().length > 0)
          .slice(0, 32)
          .map((text) => text.trim())
      : [];
    if (rawTexts.length === 0) {
      res.status(400).json({error: 'At least one non-empty string is required.'});
      return;
    }
    if (rawTexts.some((text) => text.length > 4000) || rawTexts.reduce((sum, text) => sum + text.length, 0) > 16_000) {
      res.status(400).json({error: 'Embedding input exceeds the 16,000-character request limit.'});
      return;
    }
    const texts = rawTexts.map((text) => detectSensitiveInput(text).redactedText);
    try {
      const {ai} = getGeminiClients();
      const result = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: texts,
      });
      const embeddings = (result.embeddings ?? []).map((e) => e.values ?? []);
      res.json({embeddings, model: 'gemini-embedding-2'});
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({error: formatted.message, code: formatted.code});
    }
  });

  app.post('/api/tts', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as {
      text?: unknown;
      language?: unknown;
      engine?: unknown;
      coquiConsentGranted?: unknown;
    };
    const rawText = typeof body.text === 'string' ? body.text.trim() : '';
    const text = detectSensitiveInput(rawText).redactedText;
    const language: LanguageMode =
      body.language === 'hi-IN' || body.language === 'en-IN' ? body.language : 'hinglish';
    const engine: TtsEngineMode =
      body.engine === 'gtts' ||
      body.engine === 'openai-tts' ||
      body.engine === 'elevenlabs' ||
      body.engine === 'piper' ||
      body.engine === 'coqui-xtts' ||
      body.engine === 'browser' ||
      body.engine === 'auto'
        ? body.engine
        : 'auto';

    if (!text || text.length > 750) {
      res.status(400).json({
        error: 'Text for speech synthesis must be between 1 and 750 characters.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    try {
      const result = await synthesizeTtsServer({
        text,
        language,
        engine,
        coquiConsentGranted: body.coquiConsentGranted === true,
      });
      res.json(result);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({error: formatted.message, code: formatted.code});
    }
  });

  app.post('/api/transcribe', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as {
      audioBase64?: unknown;
      mimeType?: unknown;
      provider?: unknown;
      whisperModelSize?: unknown;
      language?: unknown;
    };
    const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim() : 'audio/webm';
    const allowedMimes = ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/mp3', 'audio/mpeg'];
    const safeMime = allowedMimes.find((m) => mimeType.startsWith(m)) || 'audio/webm';
    const provider: SttProviderId =
      body.provider === 'openai-whisper' ||
      body.provider === 'faster-whisper' ||
      body.provider === 'gemini-transcribe'
        ? body.provider
        : 'gemini-transcribe';
    const whisperModelSize: WhisperModelSize =
      body.whisperModelSize === 'tiny.en' ||
      body.whisperModelSize === 'small.en' ||
      body.whisperModelSize === 'medium'
        ? body.whisperModelSize
        : 'base.en';
    const language: LanguageMode =
      body.language === 'hi-IN' || body.language === 'en-IN' ? body.language : 'hinglish';

    if (
      !audioBase64 ||
      audioBase64.length > 3_500_000 ||
      audioBase64.length % 4 !== 0 ||
      !/^[A-Za-z0-9+/]+={0,2}$/.test(audioBase64)
    ) {
      res.status(400).json({
        error: 'Audio clip is empty, malformed, or exceeds the 3.5 MB upload limit.',
        code: 'INVALID_AUDIO',
      });
      return;
    }

    try {
      const result = await transcribeAudioServer({
        audioBase64,
        mimeType: safeMime,
        provider,
        whisperModelSize,
        language,
      });
      res.json(result);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({error: formatted.message, code: formatted.code});
    }
  });


  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({error: 'API route not found.', code: 'NOT_FOUND'});
  });
  app.use((err: unknown, _req: Request, res: Response, _next: express.NextFunction) => {
    const status = typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as {status?: unknown}).status)
      : 500;
    const code = status === 413 ? 'REQUEST_TOO_LARGE' : status === 400 ? 'INVALID_JSON' : 'INTERNAL_ERROR';
    res.status(status >= 400 && status < 600 ? status : 500).json({
      error: status === 413 ? 'Request exceeds the 4 MB API limit.' : status === 400 ? 'Request body must be valid JSON.' : 'Unexpected API error.',
      code,
    });
  });
  return app;
}
