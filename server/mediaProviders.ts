import {execFile} from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import {promisify} from 'util';
import type {
  LanguageMode,
  ProviderCapabilities,
  SttProviderId,
  TtsEngineMode,
  WhisperModelSize,
} from '../src/types';
import {getGeminiClients, withResilientRetry} from './llmProviders';

const execFileAsync = promisify(execFile);

let cachedPythonInfo: {
  checkedAt: number;
  pythonAvailable: boolean;
  fasterWhisperAvailable: boolean;
} | null = null;

export async function getProviderCapabilities(): Promise<ProviderCapabilities> {
  const now = Date.now();
  if (!cachedPythonInfo || now - cachedPythonInfo.checkedAt > 30000) {
    let pythonAvailable = false;
    let fasterWhisperAvailable = false;
    try {
      const {stdout} = await execFileAsync(
        'python3',
        [
          '-c',
          'import importlib.util, json; print(json.dumps({"fw": bool(importlib.util.find_spec("faster_whisper"))}))',
        ],
        {timeout: 2500},
      );
      pythonAvailable = true;
      const parsed = JSON.parse(stdout.trim()) as {fw?: boolean};
      fasterWhisperAvailable = Boolean(parsed.fw);
    } catch {
      pythonAvailable = false;
      fasterWhisperAvailable = false;
    }
    cachedPythonInfo = {checkedAt: now, pythonAvailable, fasterWhisperAvailable};
  }

  const piperBin = process.env.PIPER_BIN || '';
  const piperModel = process.env.PIPER_MODEL_PATH || '';

  return {
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    openaiConfigured: Boolean(process.env.OPENAI_API_KEY?.trim()),
    elevenlabsConfigured: Boolean(process.env.ELEVENLABS_API_KEY?.trim()),
    pythonAvailable: cachedPythonInfo.pythonAvailable,
    fasterWhisperAvailable: cachedPythonInfo.fasterWhisperAvailable,
    piperConfigured: Boolean(piperBin && piperModel && fs.existsSync(piperBin) && fs.existsSync(piperModel)),
    coquiConfigured: Boolean(process.env.COQUI_TTS_URL),
    gttsServerAvailable: true,
  };
}

/**
 * Mirrors Course Session 3 call_gtts(text) using Google's free public TTS HTTP endpoint.
 */
export async function callGttsServer(text: string, language: LanguageMode): Promise<{audioBase64: string; mimeType: string}> {
  const tl = language === 'hi-IN' ? 'hi' : 'en';
  const tld = language === 'en-IN' || language === 'hinglish' ? 'co.in' : 'com';
  const snippet = text.slice(0, 200);
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&tld=${tld}&q=${encodeURIComponent(snippet)}`;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 7000);
  try {
    const resp = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
    });
    if (!resp.ok) {
      throw new Error(`gTTS HTTP ${resp.status}`);
    }
    const buf = Buffer.from(await resp.arrayBuffer());
    if (buf.length < 100) throw new Error('Empty gTTS audio response');
    return {
      audioBase64: buf.toString('base64'),
      mimeType: 'audio/mpeg',
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function synthesizeTtsServer(params: {
  text: string;
  language: LanguageMode;
  engine: TtsEngineMode;
  coquiConsentGranted?: boolean;
}): Promise<{audioBase64: string; mimeType: string; engineUsed: string}> {
  const {text, language, engine, coquiConsentGranted} = params;

  if (engine === 'gtts') {
    const res = await callGttsServer(text, language);
    return {...res, engineUsed: 'gtts'};
  }

  if (engine === 'openai-tts') {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error('OPENAI_API_KEY is not configured for OpenAI TTS.');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6500);
    try {
      const r = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        signal: ctrl.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({
          model: 'tts-1',
          voice: 'alloy',
          input: text,
        }),
      });
      if (!r.ok) throw new Error(`OpenAI TTS HTTP ${r.status}`);
      const buf = Buffer.from(await r.arrayBuffer());
      return {audioBase64: buf.toString('base64'), mimeType: 'audio/mpeg', engineUsed: 'openai-tts'};
    } finally {
      clearTimeout(timer);
    }
  }

  if (engine === 'elevenlabs') {
    const key = process.env.ELEVENLABS_API_KEY;
    if (!key) throw new Error('ELEVENLABS_API_KEY is not configured for ElevenLabs TTS.');
    const voiceId = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM';
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6500);
    try {
      const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: 'POST',
        signal: ctrl.signal,
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': key,
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_multilingual_v2',
        }),
      });
      if (!r.ok) throw new Error(`ElevenLabs TTS HTTP ${r.status}`);
      const buf = Buffer.from(await r.arrayBuffer());
      return {audioBase64: buf.toString('base64'), mimeType: 'audio/mpeg', engineUsed: 'elevenlabs'};
    } finally {
      clearTimeout(timer);
    }
  }

  if (engine === 'piper') {
    const bin = process.env.PIPER_BIN;
    const model = process.env.PIPER_MODEL_PATH;
    if (!bin || !model || !fs.existsSync(bin) || !fs.existsSync(model)) {
      throw new Error('Local Piper TTS binary/model (PIPER_BIN, PIPER_MODEL_PATH) is not installed on this server.');
    }
    const outPath = path.join(os.tmpdir(), `piper-${Date.now()}.wav`);
    try {
      await execFileAsync(bin, ['--model', model, '--output_file', outPath], {
        timeout: 15000,
        input: text,
      } as never);
      const buf = fs.readFileSync(outPath);
      return {audioBase64: buf.toString('base64'), mimeType: 'audio/wav', engineUsed: 'piper'};
    } finally {
      if (fs.existsSync(outPath)) fs.unlinkSync(outPath);
    }
  }

  if (engine === 'coqui-xtts') {
    if (!coquiConsentGranted) {
      throw new Error('Coqui XTTS voice cloning requires explicit speaker permission consent.');
    }
    const url = process.env.COQUI_TTS_URL;
    if (!url) {
      throw new Error('COQUI_TTS_URL local/remote XTTS server is not configured.');
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(`${url.replace(/\/$/, '')}/api/tts`, {
        method: 'POST',
        signal: ctrl.signal,
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({text, language: language === 'hi-IN' ? 'hi' : 'en'}),
      });
      if (!r.ok) throw new Error(`Coqui XTTS HTTP ${r.status}`);
      const buf = Buffer.from(await r.arrayBuffer());
      return {audioBase64: buf.toString('base64'), mimeType: 'audio/wav', engineUsed: 'coqui-xtts'};
    } finally {
      clearTimeout(timer);
    }
  }

  // Default ('auto'): use fast ~200ms Indian neural gTTS proxy first so turns never hang on 22s timeouts
  try {
    const fastGtts = await callGttsServer(text, language);
    return {...fastGtts, engineUsed: 'gtts-neural'};
  } catch {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('Neural TTS unavailable and GEMINI_API_KEY missing.');
    }
    const {audioAi} = getGeminiClients();
    const interaction = await withResilientRetry(
      () =>
        audioAi.interactions.create({
          model: 'gemini-3.8-flash-lite-tts',
          input: [
            {
              type: 'text',
              text,
              annotations: [
                {
                  type: 'speech_metadata',
                  style: 'Warm, calm, clear, natural Indian voice assistant',
                },
              ],
            },
          ],
          response_format: {type: 'audio'},
          generation_config: {
            speech_config: [
              {
                language: language === 'hi-IN' ? 'hi-IN' : 'en-IN',
                voice: 'Kore',
              },
            ],
          },
          store: false,
        }),
      {maxRetries: 0, timeoutMs: 5500},
    );

    const audioData = interaction.output_audio?.data;
    if (!audioData) {
      throw new Error('No audio returned from Gemini speech synthesizer.');
    }
    return {
      audioBase64: audioData,
      mimeType: 'audio/wav',
      engineUsed: 'gemini-3.8-flash-lite-tts',
    };
  }
}

export async function transcribeAudioServer(params: {
  audioBase64: string;
  mimeType: string;
  provider: SttProviderId;
  whisperModelSize?: WhisperModelSize;
  language: LanguageMode;
}): Promise<{transcript: string; providerUsed: string; fallbackNotice?: string}> {
  const {audioBase64, mimeType, provider, whisperModelSize = 'base.en', language} = params;

  if (provider === 'openai-whisper') {
    const key = process.env.OPENAI_API_KEY;
    if (!key) {
      throw new Error('OPENAI_API_KEY is missing. Select Gemini Transcribe or Browser Speech.');
    }
    const buf = Buffer.from(audioBase64, 'base64');
    const form = new FormData();
    form.append('file', new Blob([buf], {type: mimeType}), 'recording.webm');
    form.append('model', 'whisper-1');
    if (language === 'hi-IN') form.append('language', 'hi');
    const r = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {Authorization: `Bearer ${key}`},
      body: form,
    });
    if (!r.ok) throw new Error(`OpenAI Whisper HTTP ${r.status}`);
    const data = (await r.json()) as {text?: string};
    return {
      transcript: (data.text || '').trim(),
      providerUsed: 'openai-whisper-1',
    };
  }

  if (provider === 'faster-whisper') {
    const caps = await getProviderCapabilities();
    if (caps.fasterWhisperAvailable) {
      const tmpPath = path.join(os.tmpdir(), `sv-rec-${Date.now()}.webm`);
      try {
        fs.writeFileSync(tmpPath, Buffer.from(audioBase64, 'base64'));
        const scriptPath = path.resolve(process.cwd(), 'python_voice_lab', 'stt_whisper.py');
        const {stdout} = await execFileAsync(
          'python3',
          [scriptPath, '--file', tmpPath, '--model', whisperModelSize],
          {timeout: 45000},
        );
        const parsed = JSON.parse(stdout.trim()) as {transcript?: string};
        return {
          transcript: (parsed.transcript || '').trim(),
          providerUsed: `faster-whisper:${whisperModelSize}`,
        };
      } finally {
        if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      }
    }
    // Honest fallback to Gemini Transcribe if faster-whisper binary is not installed in container
    if (!process.env.GEMINI_API_KEY) {
      throw new Error(
        'Local faster-whisper package is not installed in this container and GEMINI_API_KEY is missing.',
      );
    }
  }

  if (!process.env.GEMINI_API_KEY) {
    throw new Error('Server transcription requires GEMINI_API_KEY.');
  }
  const {audioAi} = getGeminiClients();
  const interaction = await withResilientRetry(() =>
    audioAi.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        {
          type: 'audio',
          data: audioBase64,
          mime_type: mimeType,
        },
        {
          type: 'text',
          text: 'Transcribe the user speech accurately in Hindi, Hinglish, or Indian English. Return only the spoken words without commentary.',
        },
      ],
      store: false,
    }),
  );

  return {
    transcript: (interaction.output_text || '').trim(),
    providerUsed:
      provider === 'faster-whisper' ? 'gemini-3.5-transcribe (fallback)' : 'gemini-3.5-transcribe',
    fallbackNotice:
      provider === 'faster-whisper'
        ? 'Local faster-whisper package is not installed in container; fell back cleanly to gemini-3.5-transcribe.'
        : undefined,
  };
}
