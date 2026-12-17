import type {
  AppSettings,
  LanguageMode,
  LlmProviderId,
  ProviderCapabilities,
  RagCitation,
  SttProviderId,
  ToolCallTrace,
  TtsEngineMode,
  WhisperModelSize,
} from '../types';
import {callPuter} from './puterProvider';
import {recordOnce} from './audioDsp';
import {splitForSpeechChunks} from './voiceUtils';

export interface SttMeta {
  id: SttProviderId;
  label: string;
  runtime: 'Browser Web Speech' | 'Cloud API' | 'Local Python Binary';
  description: string;
}

export interface LlmMeta {
  id: LlmProviderId;
  label: string;
  modelName: string;
  description: string;
}

export interface TtsMeta {
  id: TtsEngineMode;
  label: string;
  mode: 'Auto' | 'Browser' | 'Cloud' | 'Local Binary';
  description: string;
}

export const STT_PROVIDER_OPTIONS: SttMeta[] = [
  {
    id: 'browser-speech',
    label: 'Browser Web Speech API',
    runtime: 'Browser Web Speech',
    description: 'Zero-latency streaming partial & final transcripts via SpeechRecognition.',
  },
  {
    id: 'gemini-transcribe',
    label: 'Gemini Transcribe (MediaRecorder)',
    runtime: 'Cloud API',
    description: 'Captures WebM audio and transcribes Hindi/Hinglish/English via Gemini.',
  },
  {
    id: 'openai-whisper',
    label: 'OpenAI Whisper (whisper-1)',
    runtime: 'Cloud API',
    description: 'Routes captured audio clip to OpenAI Whisper endpoint when OPENAI_API_KEY is set.',
  },
  {
    id: 'faster-whisper',
    label: 'Local faster-whisper (Python)',
    runtime: 'Local Python Binary',
    description: 'Uses WhisperModel.transcribe(beam_size=5, vad_filter=True) when installed locally.',
  },
];

export const WHISPER_SIZE_OPTIONS: Array<{
  id: WhisperModelSize;
  label: string;
  vramOrRam: string;
  tradeoff: string;
}> = [
  {id: 'tiny.en', label: 'tiny.en', vramOrRam: '~75 MB', tradeoff: 'Fastest CPU response (~1x real-time), higher WER on noisy mics.'},
  {id: 'base.en', label: 'base.en (Recommended)', vramOrRam: '~150 MB', tradeoff: 'Balanced CPU sweet spot for live demos.'},
  {id: 'small.en', label: 'small.en', vramOrRam: '~500 MB', tradeoff: 'Stronger accent accuracy; best on T4 GPU.'},
  {id: 'medium', label: 'medium (Multilingual)', vramOrRam: '~1.5 GB', tradeoff: 'High multilingual Hindi/English accuracy; slow on CPU.'},
];

export const LLM_PROVIDER_OPTIONS: LlmMeta[] = [
  {
    id: 'gemini-flash-lite',
    label: 'Gemini 3.5 Flash Lite',
    modelName: 'gemini-3.5-flash-lite',
    description: 'Low-latency default model tuned for voice-first interactive turns.',
  },
  {
    id: 'gemini-hydrogen',
    label: 'Gemini 4 Hydrogen',
    modelName: 'gemini-4-hydrogen',
    description: 'Higher-reasoning flagship Gemini model for complex multi-tool calls.',
  },
  {
    id: 'openai-gpt4o-mini',
    label: 'OpenAI GPT-4o Mini',
    modelName: 'gpt-4o-mini',
    description: 'Interchangeable OpenAI adapter when OPENAI_API_KEY is configured in environment.',
  },
  {
    id: 'puter-gpt5-nano',
    label: 'Puter.js · GPT-5 Nano',
    modelName: 'gpt-5-nano',
    description: 'Browser-side Puter adapter; requires explicit data-sharing consent and may ask you to authorize Puter.',
  },
];

export const TTS_ENGINE_OPTIONS: TtsMeta[] = [
  {
    id: 'auto',
    label: 'Auto (Gemini Neural -> Browser Fallback)',
    mode: 'Auto',
    description: 'Uses Gemini 3.8 Flash Lite TTS with automatic SpeechSynthesis fallback.',
  },
  {
    id: 'browser',
    label: 'Browser SpeechSynthesis',
    mode: 'Browser',
    description: 'Zero-network native SpeechSynthesis API with voice, rate, pitch & volume controls.',
  },
  {
    id: 'gtts',
    label: 'gTTS (Free Google TTS Proxy)',
    mode: 'Cloud',
    description: 'Course Session 3 free endpoint (call_gtts) returning MP3 audio chunks.',
  },
  {
    id: 'openai-tts',
    label: 'OpenAI TTS (tts-1)',
    mode: 'Cloud',
    description: 'Natural cloud voice synthesis via OpenAI Audio API when key is present.',
  },
  {
    id: 'elevenlabs',
    label: 'ElevenLabs Expressive TTS',
    mode: 'Cloud',
    description: 'Ultra-low-latency neural voices when ELEVENLABS_API_KEY is configured.',
  },
  {
    id: 'piper',
    label: 'Piper TTS (Local Neural)',
    mode: 'Local Binary',
    description: 'Offline VITS neural voice synthesis when local PIPER_BIN is configured.',
  },
  {
    id: 'coqui-xtts',
    label: 'Coqui XTTS (Consent Required)',
    mode: 'Local Binary',
    description: 'Multilingual cloning engine gated behind explicit speaker permission check.',
  },
];

export async function fetchProviderCapabilities(): Promise<ProviderCapabilities> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) throw new Error('Health request failed');
    return (await res.json()) as ProviderCapabilities;
  } catch {
    return {
      ok: false,
      geminiConfigured: false,
      openaiConfigured: false,
      elevenlabsConfigured: false,
      pythonAvailable: false,
      fasterWhisperAvailable: false,
      piperConfigured: false,
      coquiConfigured: false,
      gttsServerAvailable: false,
    };
  }
}

export interface TranscribeAudioResult {
  transcript: string;
  providerUsed: string;
  latencyMs: number;
  fallbackNotice?: string;
}

export async function transcribeAudioClip(params: {
  audioBase64: string;
  mimeType: string;
  provider: SttProviderId;
  whisperModelSize?: WhisperModelSize;
  language: LanguageMode;
}): Promise<TranscribeAudioResult> {
  const start = performance.now();
  const res = await fetch('/api/transcribe', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(params),
  });
  const data = (await res.json()) as {
    transcript?: string;
    providerUsed?: string;
    fallbackNotice?: string;
    error?: string;
  };
  if (!res.ok) {
    throw new Error(data.error || 'Transcription failed');
  }
  return {
    transcript: (data.transcript || '').trim(),
    providerUsed: data.providerUsed || params.provider,
    latencyMs: Math.round(performance.now() - start),
    fallbackNotice: data.fallbackNotice,
  };
}

/**
 * Reusable stt() function supporting configurable recording + cloud/local whisper transcription
 * when MediaRecorder mode is chosen instead of streaming browser SpeechRecognition.
 */
export async function stt(
  seconds = 5,
  options: {
    provider?: SttProviderId;
    whisperModelSize?: WhisperModelSize;
    language?: LanguageMode;
  } = {},
): Promise<TranscribeAudioResult> {
  const clip = await recordOnce(seconds);
  return transcribeAudioClip({
    audioBase64: clip.base64,
    mimeType: clip.mimeType,
    provider: options.provider ?? 'gemini-transcribe',
    whisperModelSize: options.whisperModelSize ?? 'base.en',
    language: options.language ?? 'hinglish',
  });
}

export interface CallLlmParams {
  message: string;
  history: Array<{role: 'user' | 'assistant'; content: string}>;
  language: LanguageMode;
  llmProvider: LlmProviderId;
  temperature: number;
  maxTokens: number;
  systemPrompt?: string;
  memoryContext?: string;
  ragContext?: string;
  useTools?: boolean;
  fraudContext?: {isFraud: boolean; category?: string};
  bankDemoContext?: string;
  puterConsentGranted?: boolean;
}

export interface CallLlmResponse {
  reply: string;
  latencyMs: number;
  ttftMs: number;
  providerLabel: string;
  toolTrace: ToolCallTrace[];
  citations?: RagCitation[];
}

export async function call_llm(
  params: CallLlmParams,
  signal?: AbortSignal,
): Promise<CallLlmResponse> {
  if (params.llmProvider === 'puter-gpt5-nano') {
    return callPuter(params, {signal});
  }

  const start = performance.now();
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(params),
    signal,
  });
  const data = (await res.json()) as Partial<CallLlmResponse> & {error?: string};
  if (!res.ok || !data.reply) {
    throw new Error(data.error || 'LLM request failed');
  }
  const total = Math.round(performance.now() - start);
  return {
    reply: data.reply,
    latencyMs: data.latencyMs ?? total,
    ttftMs: data.ttftMs ?? data.latencyMs ?? total,
    providerLabel: data.providerLabel || params.llmProvider,
    toolTrace: data.toolTrace ?? [],
  };
}

async function readStreamFailure(res: Response, fallback: string): Promise<string> {
  let responseText = '';
  try {
    responseText = await res.text();
  } catch {
    // Keep the HTTP status as a useful fallback if the response body cannot be read.
  }

  if (responseText.trim()) {
    try {
      const payload = JSON.parse(responseText) as {error?: unknown; message?: unknown};
      if (typeof payload.error === 'string' && payload.error.trim()) return payload.error;
      if (typeof payload.message === 'string' && payload.message.trim()) return payload.message;
    } catch {
      if (!responseText.trimStart().startsWith('<')) return responseText.trim().slice(0, 220);
    }
  }

  return `${fallback} (HTTP ${res.status}).`;
}

export async function call_llm_stream(
  params: CallLlmParams,
  onDelta: (partialText: string, delta: string, elapsedMs: number) => void,
  signal?: AbortSignal,
): Promise<CallLlmResponse> {
  if (params.llmProvider === 'puter-gpt5-nano') {
    return callPuter(params, {signal, onDelta});
  }

  const start = performance.now();
  const res = await fetch('/api/chat/stream', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(params),
    signal,
  });

  if (!res.ok || !res.body) {
    throw new Error(await readStreamFailure(res, 'Streaming request failed'));
  }

  const contentType = res.headers.get('content-type')?.toLowerCase() ?? '';
  if (contentType && !contentType.includes('text/event-stream')) {
    throw new Error(await readStreamFailure(res, 'Unexpected response from the streaming API'));
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullReply = '';
  let ttftMs = 0;
  let serverLatency = 0;
  let providerLabel: string = params.llmProvider;
  let toolTrace: ToolCallTrace[] = [];

  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, {stream: true});
    const events = buffer.split('\n\n');
    buffer = events.pop() ?? '';

    for (const rawEvent of events) {
      const line = rawEvent
        .split('\n')
        .find((l) => l.startsWith('data:'));
      if (!line) continue;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr || jsonStr === '[DONE]') continue;

      const evt = JSON.parse(jsonStr) as {
        type: 'delta' | 'tool_trace' | 'done' | 'error';
        text?: string;
        toolTrace?: ToolCallTrace[];
        reply?: string;
        latencyMs?: number;
        ttftMs?: number;
        providerLabel?: string;
        error?: string;
      };

      if (evt.type === 'error') {
        throw new Error(evt.error || 'Stream error');
      }
      if (evt.type === 'tool_trace' && evt.toolTrace) {
        toolTrace = evt.toolTrace;
      }
      if (evt.type === 'delta' && evt.text) {
        if (ttftMs === 0) {
          ttftMs = Math.round(performance.now() - start);
        }
        fullReply += evt.text;
        onDelta(fullReply, evt.text, Math.round(performance.now() - start));
      }
      if (evt.type === 'done') {
        fullReply = evt.reply || fullReply;
        serverLatency = evt.latencyMs ?? Math.round(performance.now() - start);
        ttftMs = evt.ttftMs ?? (ttftMs || serverLatency);
        providerLabel = evt.providerLabel || providerLabel;
        if (evt.toolTrace) toolTrace = evt.toolTrace;
      }
    }
  }

  const reply = fullReply.trim();
  if (!reply) throw new Error('The AI service returned an empty response. Please try again.');

  return {
    reply,
    latencyMs: serverLatency || Math.round(performance.now() - start),
    ttftMs: ttftMs || Math.round(performance.now() - start),
    providerLabel,
    toolTrace,
  };
}

/**
 * Simplified wrapper mirror of SIP Session 1 llm(transcript, system_prompt).
 */
export async function llm(transcript: string, systemPrompt?: string): Promise<string> {
  const res = await call_llm({
    message: transcript,
    history: [],
    language: 'en-IN',
    llmProvider: 'gemini-flash-lite',
    temperature: 0.3,
    maxTokens: 250,
    systemPrompt,
    useTools: false,
  });
  return res.reply;
}

export function selectBrowserVoice(
  voices: SpeechSynthesisVoice[],
  language: LanguageMode,
  preferredName?: string,
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  if (preferredName) {
    const exact = voices.find((v) => v.name === preferredName);
    if (exact) return exact;
  }
  const preferredLangs =
    language === 'hi-IN' ? ['hi-IN', 'en-IN', 'en-GB'] : ['en-IN', 'hi-IN', 'en-GB', 'en-US'];
  for (const tag of preferredLangs) {
    const found = voices.find((v) => v.lang.toLowerCase().startsWith(tag.toLowerCase()));
    if (found) return found;
  }
  return voices[0];
}

/**
 * Reusable tts(text) browser + server playback helper with configurable voice settings.
 */
export async function tts(
  text: string,
  settings: Pick<
    AppSettings,
    'language' | 'ttsMode' | 'browserVoiceName' | 'speechRate' | 'speechPitch' | 'speechVolume' | 'coquiConsentGranted'
  >,
): Promise<{ttfbMs: number; engineUsed: string}> {
  const start = performance.now();
  const chunks = splitForSpeechChunks(text, 220);
  if (!chunks.length) return {ttfbMs: 0, engineUsed: 'none'};

  const useServerTts = settings.ttsMode !== 'browser';
  if (useServerTts) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          text: chunks[0],
          language: settings.language,
          engine: settings.ttsMode,
          coquiConsentGranted: settings.coquiConsentGranted,
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
          engineUsed?: string;
        };
        if (data.audioBase64) {
          const ttfbMs = Math.round(performance.now() - start);
          const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
          audio.volume = settings.speechVolume;
          audio.playbackRate = settings.speechRate;
          const played = await new Promise<boolean>((resolve) => {
            let done = false;
            const finish = (ok: boolean) => {
              if (done) return;
              done = true;
              clearTimeout(startGuard);
              resolve(ok);
            };
            const startGuard = setTimeout(() => finish(false), 2000);
            audio.onplaying = () => clearTimeout(startGuard);
            audio.onended = () => finish(true);
            audio.onerror = () => finish(false);
            audio.play().catch(() => finish(false));
          });
          if (played) {
            return {ttfbMs, engineUsed: data.engineUsed || settings.ttsMode};
          }
        }
      }
    } catch {
      clearTimeout(timer);
      // Fall back smoothly to SpeechSynthesis
    }
  }

  if (typeof window === 'undefined' || !window.speechSynthesis) {
    return {ttfbMs: Math.round(performance.now() - start), engineUsed: 'unavailable'};
  }

  const voices = window.speechSynthesis.getVoices();
  const chosenVoice = selectBrowserVoice(voices, settings.language, settings.browserVoiceName);
  let ttfbMs = 0;

  for (const chunk of chunks) {
    await new Promise<void>((resolve) => {
      const utt = new SpeechSynthesisUtterance(chunk);
      if (chosenVoice) utt.voice = chosenVoice;
      utt.lang = chosenVoice?.lang || (settings.language === 'hi-IN' ? 'hi-IN' : 'en-IN');
      utt.rate = settings.speechRate;
      utt.pitch = settings.speechPitch;
      utt.volume = settings.speechVolume;
      utt.onstart = () => {
        if (ttfbMs === 0) ttfbMs = Math.round(performance.now() - start);
      };
      utt.onend = () => resolve();
      utt.onerror = () => resolve();
      window.speechSynthesis.speak(utt);
    });
  }

  return {
    ttfbMs: ttfbMs || Math.round(performance.now() - start),
    engineUsed: 'browser-speech-synthesis',
  };
}
