import {AlertTriangle, CheckCircle2, Download, MinusCircle, Smartphone, Trash2} from 'lucide-react';
import {useEffect, useState} from 'react';
import {
  LLM_PROVIDER_OPTIONS,
  STT_PROVIDER_OPTIONS,
  TTS_ENGINE_OPTIONS,
  WHISPER_SIZE_OPTIONS,
} from '../lib/providers';
import {DEFAULT_LOCAL_QA, type LocalQaEntry} from '../lib/localQa';
import type {
  AppSettings,
  LanguageMode,
  ProviderCapabilities,
} from '../types';

interface SettingsViewProps {
  settings: AppSettings;
  capabilities: ProviderCapabilities;
  localQaEntries: LocalQaEntry[];
  onUpdateLocalQaEntries: (entries: LocalQaEntry[]) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClearLocalData: () => void;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstallClick: () => void;
  savedCount: number;
}

const LANGUAGE_CHOICES: Array<{value: LanguageMode; label: string; desc: string}> = [
  {value: 'hinglish', label: 'Hinglish (Auto)', desc: 'Understands mixed Hindi & Indian English naturally'},
  {value: 'hi-IN', label: 'Hindi (हिंदी)', desc: 'Devanagari recognition and Hindi spoken replies'},
  {value: 'en-IN', label: 'Indian English', desc: 'Clear Indian English recognition and speech'},
];

const RATE_OPTIONS = [0.9, 1.0, 1.1, 1.25];

export function SettingsView({
  settings,
  capabilities,
  localQaEntries,
  onUpdateLocalQaEntries,
  onUpdateSettings,
  onClearLocalData,
  isInstallable,
  isInstalled,
  isIOS,
  onInstallClick,
  savedCount,
}: SettingsViewProps) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    const sync = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) setVoices(list);
    };
    sync();
    window.speechSynthesis.addEventListener('voiceschanged', sync);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', sync);
  }, []);

  const [questionDraft, setQuestionDraft] = useState('');
  const [answerDraft, setAnswerDraft] = useState('');
  const [aliasesDraft, setAliasesDraft] = useState('');
  const [qaFeedback, setQaFeedback] = useState('');

  const saveLocalQa = () => {
    const question = questionDraft.trim();
    const answer = answerDraft.trim();
    if (!question || !answer) {
      setQaFeedback('Question aur answer dono likhein.');
      return;
    }
    if (localQaEntries.length >= 50) {
      setQaFeedback('Maximum 50 custom answers ho sakte hain.');
      return;
    }
    const aliases = aliasesDraft
      .split(/[\n,]/)
      .map((alias) => alias.trim())
      .filter(Boolean)
      .slice(0, 10);
    onUpdateLocalQaEntries([
      ...localQaEntries,
      {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        question,
        answer,
        aliases,
      },
    ]);
    setQuestionDraft('');
    setAnswerDraft('');
    setAliasesDraft('');
    setQaFeedback('Saved on this device. Ab aap yeh sawaal bol ya type karke pooch sakte hain.');
  };

  const deleteLocalQa = (id: string) => {
    onUpdateLocalQaEntries(localQaEntries.filter((entry) => entry.id !== id));
    setQaFeedback('Saved answer removed.');
  };

  const capabilityRows: Array<{label: string; active: boolean; note: string}> = [
    {
      label: 'Google Gemini (LLM, Transcribe, TTS, Embeddings)',
      active: capabilities.geminiConfigured,
      note: capabilities.geminiConfigured ? 'Configured on server' : 'Not configured in environment',
    },
    {
      label: 'OpenAI (GPT-4o Mini, Whisper-1, TTS-1)',
      active: capabilities.openaiConfigured,
      note: capabilities.openaiConfigured ? 'Configured on server' : 'Optional OPENAI_API_KEY not set',
    },
    {
      label: 'Puter.js · GPT-5 Nano (client-side)',
      active: settings.puterConsentGranted,
      note: settings.puterConsentGranted
        ? 'Data-sharing consent enabled; Puter may request account authorization'
        : 'Optional; requires a separate opt-in below',
    },
    {
      label: 'ElevenLabs Expressive TTS',
      active: capabilities.elevenlabsConfigured,
      note: capabilities.elevenlabsConfigured ? 'Configured on server' : 'Optional ELEVENLABS_API_KEY not set',
    },
    {
      label: 'gTTS Server Endpoint',
      active: capabilities.gttsServerAvailable,
      note: capabilities.gttsServerAvailable ? 'Server HTTP gTTS proxy active' : 'Unavailable offline',
    },
    {
      label: 'Local faster-whisper (Python)',
      active: capabilities.fasterWhisperAvailable,
      note: capabilities.fasterWhisperAvailable ? 'Ready on local CPU/GPU' : 'Python faster-whisper not installed in container',
    },
    {
      label: 'Local Piper / Coqui XTTS Binaries',
      active: capabilities.piperConfigured || capabilities.coquiConfigured,
      note:
        capabilities.piperConfigured || capabilities.coquiConfigured
          ? 'Local neural binary detected'
          : 'No local Piper/Coqui endpoint configured',
    },
  ];

  return (
    <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 pt-5 pb-24 md:py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Pipeline &amp; Voice Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Swap Speech-to-Text, LLM brains, Text-to-Speech engines, memory windows, and local privacy controls without restarting.
        </p>
      </div>

      {/* Environment Capabilities (Read-only, zero key inputs) */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 shadow-sm space-y-3">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Active Backend Capabilities
          </h2>
          <p className="text-xs text-slate-500">
            Detected automatically from server environment variables and installed runtimes.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {capabilityRows.map((row) => (
            <div
              key={row.label}
              className="flex items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-white/80 px-3.5 py-2.5 text-xs"
            >
              {row.active ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              ) : (
                <MinusCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              )}
              <div>
                <div className="font-medium text-slate-900">{row.label}</div>
                <div className="text-[11px] text-slate-500">{row.note}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Language */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Language &amp; Speech Recognition (STT)
        </h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {LANGUAGE_CHOICES.map((opt) => {
            const active = settings.language === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdateSettings({language: opt.value})}
                className={`rounded-2xl border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50/70'
                    : 'border-slate-200 bg-white/80 hover:border-slate-300'
                }`}
              >
                <div className="text-sm font-semibold text-slate-900">{opt.label}</div>
                <div className="mt-0.5 text-xs text-slate-600">{opt.desc}</div>
              </button>
            );
          })}
        </div>

        <div className="space-y-2 pt-2">
          <div className="text-xs font-medium text-slate-700">STT Provider</div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {STT_PROVIDER_OPTIONS.map((opt) => {
              const active = settings.sttProvider === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({sttProvider: opt.id})}
                  className={`rounded-2xl border p-3 text-left transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-50/70'
                      : 'border-slate-200 bg-white/80 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">{opt.label}</span>
                    <span className="font-mono text-[10px] text-slate-500">{opt.runtime}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-600">{opt.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {(settings.sttProvider === 'faster-whisper' || settings.sttProvider === 'openai-whisper') && (
          <div className="rounded-2xl border border-slate-200 bg-white/70 p-3.5 space-y-2">
            <label htmlFor="whisper-size" className="block text-xs font-medium text-slate-800">
              Whisper Model Size (Speed / Accuracy Trade-off)
            </label>
            <select
              id="whisper-size"
              value={settings.whisperModelSize}
              onChange={(e) =>
                onUpdateSettings({whisperModelSize: e.target.value as AppSettings['whisperModelSize']})
              }
              className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              {WHISPER_SIZE_OPTIONS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} ({m.vramOrRam}) — {m.tradeoff}
                </option>
              ))}
            </select>
          </div>
        )}
      </section>

      {/* LLM & Reasoning */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-900">
          LLM Brain, Prompt &amp; Memory
        </h2>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 space-y-3">
          <label className="flex cursor-pointer items-start justify-between gap-4">
            <span>
              <span className="block text-sm font-semibold text-emerald-950">
                Exhibition mode: local saved answers
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-emerald-900">
                ON rahega to built-in aur aapke saved jawab use honge—chat ke liye API key ya Vercel route nahi chahiye. OFF karne par selected online AI provider use hoga.
              </span>
            </span>
            <input
              type="checkbox"
              checked={settings.localQaMode}
              onChange={(e) => onUpdateSettings({localQaMode: e.target.checked})}
              aria-label="Use local saved answers instead of online AI"
              className="mt-1 h-5 w-5 shrink-0 rounded border-emerald-400 text-emerald-700"
            />
          </label>
          <p className="text-[11px] leading-relaxed text-emerald-900">
            Jawab isi phone ke browser mein save hote hain. Voice input browser speech service aur mic permission par depend karta hai, aur internet lag sakta hai; agar mic blocked ho to neeche type karein. Is build mein KIMI_API_KEY use nahi hoti.
          </p>
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white/75 p-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Offline Q&amp;A: apne sawal-jawab jodein</h3>
            <p className="mt-1 text-xs text-slate-600">
              Ek sawaal aur uska chhota jawab likho. Save ke baad yeh sirf isi device par rahega. Answer dene ke liye internet ya API key nahi lagegi.
            </p>
          </div>

          <details className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <summary className="cursor-pointer text-xs font-medium text-slate-800">
              Pehle se diye gaye sawal ({DEFAULT_LOCAL_QA.length})
            </summary>
            <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-slate-600">
              {DEFAULT_LOCAL_QA.map((entry) => <li key={entry.id}>{entry.question}</li>)}
            </ul>
          </details>

          {localQaEntries.length > 0 && (
            <ul className="space-y-2" aria-label="Your saved offline answers">
              {localQaEntries.map((entry) => (
                <li key={entry.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900">{entry.question}</div>
                    <div className="mt-1 line-clamp-2 text-[11px] text-slate-600">{entry.answer}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteLocalQa(entry.id)}
                    aria-label={`Remove saved answer: ${entry.question}`}
                    className="shrink-0 rounded-lg p-2 text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="space-y-2">
            <label htmlFor="offline-qa-question" className="block text-xs font-medium text-slate-800">
              Aapka sawaal
            </label>
            <input
              id="offline-qa-question"
              value={questionDraft}
              onChange={(e) => setQuestionDraft(e.target.value)}
              maxLength={200}
              placeholder="Jaise: Exhibition mein yeh demo kya dikhata hai?"
              className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
            <label htmlFor="offline-qa-answer" className="block text-xs font-medium text-slate-800">
              Iska jawab
            </label>
            <textarea
              id="offline-qa-answer"
              value={answerDraft}
              onChange={(e) => setAnswerDraft(e.target.value)}
              maxLength={1200}
              rows={3}
              placeholder="Jo jawab assistant bolega, woh yahan likhein."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
            <label htmlFor="offline-qa-aliases" className="block text-xs font-medium text-slate-800">
              Milte-julte shabd (optional)
            </label>
            <input
              id="offline-qa-aliases"
              value={aliasesDraft}
              onChange={(e) => setAliasesDraft(e.target.value)}
              placeholder="Comma se alag karein: demo, project, kaise kaam karta hai"
              className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={saveLocalQa}
              className="min-h-[44px] w-full rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              Save jawab is phone par
            </button>
            {qaFeedback && <p role="status" className="text-xs text-emerald-800">{qaFeedback}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {LLM_PROVIDER_OPTIONS.map((opt) => {
            const active = settings.llmProvider === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateSettings({llmProvider: opt.id})}
                className={`rounded-2xl border p-3 text-left transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50/70'
                    : 'border-slate-200 bg-white/80 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-semibold text-slate-900">{opt.label}</div>
                <div className="font-mono text-[10px] text-slate-500">{opt.modelName}</div>
                <p className="mt-1 text-[11px] leading-snug text-slate-600">{opt.description}</p>
              </button>
            );
          })}
        </div>

        {settings.llmProvider === 'puter-gpt5-nano' && (
          <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
            <div>
              <h3 className="text-sm font-semibold text-amber-950">Puter data-sharing notice</h3>
              <p className="mt-1 text-xs leading-relaxed text-amber-900">
                If you opt in, the text of each message you submit (typed text or a completed transcript),
                selected recent chat history, custom prompt, and any included memory, reference, or demo context
                will be sent from this browser to Puter.js and the model provider it uses. Puter may ask you to
                sign in or authorize access; their privacy terms and account-specific limits or costs apply.
              </p>
              <p className="mt-2 text-xs leading-relaxed text-amber-900">
                The Puter request does not include raw microphone audio; your separate speech-to-text provider may
                process audio according to its own settings. The app attempts to redact common OTP, PIN, CVV,
                card-number, and password patterns before sending, but this is not exhaustive—never share secrets.
                If tool calling is enabled, requested tool arguments are also sent to this app’s tools endpoint; a weather lookup may pass the city name to Open-Meteo.
              </p>
            </div>
            <label htmlFor="puter-consent" className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-amber-950">
              <input
                id="puter-consent"
                type="checkbox"
                checked={settings.puterConsentGranted}
                onChange={(e) => onUpdateSettings({puterConsentGranted: e.target.checked})}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-amber-400 text-blue-700"
              />
              <span>
                I have read this notice and consent to send chat text and included context to Puter for this provider.
                I can withdraw consent here to block subsequent requests; it cannot recall a request already sent.
              </span>
            </label>
            {!settings.puterConsentGranted && (
              <p role="status" className="text-xs font-medium text-amber-900">
                Puter requests stay blocked until you opt in. Gemini and OpenAI keep their existing server-side flows.
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-1">
          <div>
            <label htmlFor="temp-slider" className="flex justify-between text-xs font-medium text-slate-700">
              <span>Temperature</span>
              <span className="font-mono tabular-nums">{settings.temperature.toFixed(1)}</span>
            </label>
            <input
              id="temp-slider"
              type="range"
              min="0"
              max="1.5"
              step="0.1"
              value={settings.temperature}
              onChange={(e) => onUpdateSettings({temperature: Number(e.target.value)})}
              className="mt-2 w-full accent-blue-700"
            />
          </div>

          <div>
            <label htmlFor="max-tokens-slider" className="flex justify-between text-xs font-medium text-slate-700">
              <span>Max Tokens</span>
              <span className="font-mono tabular-nums">{settings.maxTokens}</span>
            </label>
            <input
              id="max-tokens-slider"
              type="range"
              min="120"
              max="600"
              step="20"
              value={settings.maxTokens}
              onChange={(e) => onUpdateSettings({maxTokens: Number(e.target.value)})}
              className="mt-2 w-full accent-blue-700"
            />
          </div>

          <div>
            <label htmlFor="window-turns-slider" className="flex justify-between text-xs font-medium text-slate-700">
              <span>Memory Window</span>
              <span className="font-mono tabular-nums">{settings.historyWindowTurns} turns</span>
            </label>
            <input
              id="window-turns-slider"
              type="range"
              min="0"
              max="10"
              step="1"
              value={settings.historyWindowTurns}
              onChange={(e) => onUpdateSettings({historyWindowTurns: Number(e.target.value)})}
              className="mt-2 w-full accent-blue-700"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 pt-1">
          <label className="flex min-h-[42px] items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/80 px-3 text-xs cursor-pointer">
            <span className="font-medium text-slate-800">SSE Streaming + Chunk TTS</span>
            <input
              type="checkbox"
              checked={settings.streamingEnabled}
              onChange={(e) => onUpdateSettings({streamingEnabled: e.target.checked})}
              className="h-4 w-4 rounded border-slate-300 text-blue-700"
            />
          </label>
          <label className="flex min-h-[42px] items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/80 px-3 text-xs cursor-pointer">
            <span className="font-medium text-slate-800">RAG Knowledge Grounding</span>
            <input
              type="checkbox"
              checked={settings.useRagGrounding}
              onChange={(e) => onUpdateSettings({useRagGrounding: e.target.checked})}
              className="h-4 w-4 rounded border-slate-300 text-blue-700"
            />
          </label>
          <label className="flex min-h-[42px] items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/80 px-3 text-xs cursor-pointer">
            <span className="font-medium text-slate-800">Tool Calling (Weather / Calc)</span>
            <input
              type="checkbox"
              checked={settings.useToolCalling}
              onChange={(e) => onUpdateSettings({useToolCalling: e.target.checked})}
              className="h-4 w-4 rounded border-slate-300 text-blue-700"
            />
          </label>
        </div>

        <div>
          <label htmlFor="custom-system-prompt" className="block text-xs font-medium text-slate-700">
            Custom Voice System Prompt Override (optional)
          </label>
          <textarea
            id="custom-system-prompt"
            rows={2}
            value={settings.customSystemPrompt}
            onChange={(e) => onUpdateSettings({customSystemPrompt: e.target.value})}
            placeholder="Leave blank to use SurakshaVoice's built-in voice-friendly spoken prompt…"
            className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>
      </section>

      {/* Voice & TTS Settings */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Text-to-Speech (TTS) Engine &amp; Voice
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {TTS_ENGINE_OPTIONS.map((opt) => {
              const active = settings.ttsMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({ttsMode: opt.id})}
                  className={`rounded-2xl border p-3 text-left transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-50/70'
                      : 'border-slate-200 bg-white/80 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">{opt.label}</span>
                    <span className="font-mono text-[10px] text-slate-500">{opt.mode}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-600">{opt.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {settings.ttsMode === 'coqui-xtts' && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.coquiConsentGranted}
                onChange={(e) => onUpdateSettings({coquiConsentGranted: e.target.checked})}
                className="mt-0.5 h-4 w-4 rounded border-amber-400 text-amber-700"
              />
              <span>
                I confirm explicit speaker voice-owner permission for Coqui XTTS voice synthesis (required safeguard before calling `/api/tts`).
              </span>
            </label>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="browser-voice-select" className="block text-xs font-medium text-slate-700">
              Device SpeechSynthesis Voice
            </label>
            <select
              id="browser-voice-select"
              value={settings.browserVoiceName}
              onChange={(e) => onUpdateSettings({browserVoiceName: e.target.value})}
              className="mt-1.5 min-h-[42px] w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="">Auto-select best Indian / English voice</option>
              {voices.map((v) => (
                <option key={`${v.name}-${v.lang}`} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-700">Speaking Pace</div>
            <div className="mt-1.5 grid grid-cols-4 gap-2">
              {RATE_OPTIONS.map((rate) => {
                const active = Math.abs(settings.speechRate - rate) < 0.01;
                return (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => onUpdateSettings({speechRate: rate})}
                    className={`min-h-[42px] rounded-xl border text-xs font-medium tabular-nums transition-colors ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {rate}×
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pitch-slider" className="flex justify-between text-xs font-medium text-slate-700">
              <span>Voice Pitch</span>
              <span className="font-mono tabular-nums">{settings.speechPitch.toFixed(2)}</span>
            </label>
            <input
              id="pitch-slider"
              type="range"
              min="0.7"
              max="1.4"
              step="0.05"
              value={settings.speechPitch}
              onChange={(e) => onUpdateSettings({speechPitch: Number(e.target.value)})}
              className="mt-2 w-full accent-blue-700"
            />
          </div>

          <div>
            <label htmlFor="volume-slider" className="flex justify-between text-xs font-medium text-slate-700">
              <span>Voice Volume</span>
              <span className="font-mono tabular-nums">{Math.round(settings.speechVolume * 100)}%</span>
            </label>
            <input
              id="volume-slider"
              type="range"
              min="0.2"
              max="1"
              step="0.05"
              value={settings.speechVolume}
              onChange={(e) => onUpdateSettings({speechVolume: Number(e.target.value)})}
              className="mt-2 w-full accent-blue-700"
            />
          </div>
        </div>

        <div className="space-y-3 border-t border-slate-200/70 pt-4">
          <label className="flex min-h-[44px] items-center justify-between gap-4 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-slate-900">Auto-speak replies</div>
              <div className="text-xs text-slate-500">Read assistant answers aloud automatically</div>
            </div>
            <input
              type="checkbox"
              checked={settings.autoSpeak}
              onChange={(e) => onUpdateSettings({autoSpeak: e.target.checked})}
              className="h-5 w-5 rounded border-slate-300 text-blue-700"
            />
          </label>

          <label className="flex min-h-[44px] items-center justify-between gap-4 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-slate-900">Speak-to-interrupt (Hands-free VAD barge-in)</div>
              <div className="text-xs text-slate-500">Start speaking while the assistant talks to interrupt automatically</div>
            </div>
            <input
              type="checkbox"
              checked={settings.voiceInterruptEnabled}
              onChange={(e) => onUpdateSettings({voiceInterruptEnabled: e.target.checked})}
              className="h-5 w-5 rounded border-slate-300 text-blue-700"
            />
          </label>

          <label className="flex min-h-[44px] items-center justify-between gap-4 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-slate-900">Tap-to-interrupt (Orb barge-in)</div>
              <div className="text-xs text-slate-500">Tap the orb while speaking to immediately ask a follow-up</div>
            </div>
            <input
              type="checkbox"
              checked={settings.bargeInEnabled}
              onChange={(e) => onUpdateSettings({bargeInEnabled: e.target.checked})}
              className="h-5 w-5 rounded border-slate-300 text-blue-700"
            />
          </label>
        </div>
      </section>

      {/* Privacy & Install */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Privacy &amp; On-Device Storage
        </h2>

        <label className="flex min-h-[44px] items-center justify-between gap-4 cursor-pointer">
          <div>
            <div className="text-sm font-medium text-slate-900">Save conversation history on this device</div>
            <div className="text-xs text-slate-500">
              Stored only in your browser’s local storage ({savedCount} saved)
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.saveHistoryLocally}
            onChange={(e) => onUpdateSettings({saveHistoryLocally: e.target.checked})}
            className="h-5 w-5 rounded border-slate-300 text-blue-700"
          />
        </label>

        <label className="flex min-h-[44px] items-start justify-between gap-4 cursor-pointer">
          <div>
            <div className="text-sm font-medium text-slate-900">Use local memory for personalization</div>
            <div className="text-xs leading-relaxed text-slate-500">
              Learns explicit preferences on this device and reuses a few recent saved-chat topics. These are included with AI requests while enabled, not used for model training. Turning this off stops new learning and excludes them from prompts; pinned reference notes remain. Review or remove profile facts in History → 4-Tier Memory.
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.personalizationMemoryEnabled}
            onChange={(e) => onUpdateSettings({personalizationMemoryEnabled: e.target.checked})}
            className="mt-1 h-5 w-5 shrink-0 rounded border-slate-300 text-blue-700"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={onClearLocalData}
            disabled={savedCount === 0}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Delete all saved conversations</span>
          </button>

          {!isInstalled && (isInstallable || isIOS) && (
            <button
              type="button"
              onClick={onInstallClick}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Install App</span>
            </button>
          )}
        </div>

        {!isInstalled && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-white/65 p-3 text-xs text-slate-600">
            <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
            <span>
              {isIOS
                ? 'In Safari, tap Share and choose "Add to Home Screen" for full-screen voice access.'
                : 'Open this URL in Chrome on Android and choose "Add to Home screen" for a native app experience.'}
            </span>
          </div>
        )}
      </section>
    </div>
  );
}
