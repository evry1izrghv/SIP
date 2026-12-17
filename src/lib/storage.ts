import type {AppSettings, ConversationSession, LatencyMetricRecord} from '../types';
import type {LocalQaEntry} from './localQa';

const SETTINGS_KEY = 'surakshavoice.settings.v2';
const SESSIONS_KEY = 'surakshavoice.sessions.v1';
const METRICS_KEY = 'surakshavoice.metrics.v1';
const LOCAL_QA_KEY = 'surakshavoice.local.qa.v1';

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'hinglish',
  sttProvider: 'browser-speech',
  whisperModelSize: 'base.en',
  localQaMode: true,
  llmProvider: 'gemini-flash-lite',
  ttsMode: 'auto',
  browserVoiceName: '',
  autoSpeak: true,
  speechRate: 1.0,
  speechPitch: 1.0,
  speechVolume: 1.0,
  temperature: 0.3,
  maxTokens: 280,
  historyWindowTurns: 4,
  streamingEnabled: true,
  useRagGrounding: true,
  useToolCalling: true,
  coquiConsentGranted: false,
  puterConsentGranted: false,
  customSystemPrompt: '',
  saveHistoryLocally: true,
  personalizationMemoryEnabled: true,
  bargeInEnabled: true,
  voiceInterruptEnabled: true,
};

export function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      language:
        parsed.language === 'hi-IN' || parsed.language === 'en-IN' || parsed.language === 'hinglish'
          ? parsed.language
          : DEFAULT_SETTINGS.language,
      sttProvider:
        parsed.sttProvider === 'browser-speech' ||
        parsed.sttProvider === 'gemini-transcribe' ||
        parsed.sttProvider === 'openai-whisper' ||
        parsed.sttProvider === 'faster-whisper'
          ? parsed.sttProvider
          : DEFAULT_SETTINGS.sttProvider,
      whisperModelSize:
        parsed.whisperModelSize === 'tiny.en' ||
        parsed.whisperModelSize === 'base.en' ||
        parsed.whisperModelSize === 'small.en' ||
        parsed.whisperModelSize === 'medium'
          ? parsed.whisperModelSize
          : DEFAULT_SETTINGS.whisperModelSize,
      localQaMode:
        typeof parsed.localQaMode === 'boolean' ? parsed.localQaMode : DEFAULT_SETTINGS.localQaMode,
      llmProvider:
        parsed.llmProvider === 'gemini-hydrogen' ||
        parsed.llmProvider === 'gemini-flash-lite' ||
        parsed.llmProvider === 'openai-gpt4o-mini' ||
        parsed.llmProvider === 'puter-gpt5-nano'
          ? parsed.llmProvider
          : DEFAULT_SETTINGS.llmProvider,
      ttsMode:
        parsed.ttsMode === 'auto' ||
        parsed.ttsMode === 'browser' ||
        parsed.ttsMode === 'gtts' ||
        parsed.ttsMode === 'openai-tts' ||
        parsed.ttsMode === 'elevenlabs' ||
        parsed.ttsMode === 'piper' ||
        parsed.ttsMode === 'coqui-xtts'
          ? parsed.ttsMode
          : DEFAULT_SETTINGS.ttsMode,
      browserVoiceName:
        typeof parsed.browserVoiceName === 'string'
          ? parsed.browserVoiceName
          : DEFAULT_SETTINGS.browserVoiceName,
      autoSpeak: typeof parsed.autoSpeak === 'boolean' ? parsed.autoSpeak : DEFAULT_SETTINGS.autoSpeak,
      speechRate:
        typeof parsed.speechRate === 'number' && parsed.speechRate >= 0.7 && parsed.speechRate <= 1.6
          ? parsed.speechRate
          : DEFAULT_SETTINGS.speechRate,
      speechPitch:
        typeof parsed.speechPitch === 'number' && parsed.speechPitch >= 0.7 && parsed.speechPitch <= 1.4
          ? parsed.speechPitch
          : DEFAULT_SETTINGS.speechPitch,
      speechVolume:
        typeof parsed.speechVolume === 'number' && parsed.speechVolume >= 0.1 && parsed.speechVolume <= 1.0
          ? parsed.speechVolume
          : DEFAULT_SETTINGS.speechVolume,
      temperature:
        typeof parsed.temperature === 'number' && parsed.temperature >= 0 && parsed.temperature <= 1.5
          ? parsed.temperature
          : DEFAULT_SETTINGS.temperature,
      maxTokens:
        typeof parsed.maxTokens === 'number' && parsed.maxTokens >= 80 && parsed.maxTokens <= 1024
          ? parsed.maxTokens
          : DEFAULT_SETTINGS.maxTokens,
      historyWindowTurns:
        typeof parsed.historyWindowTurns === 'number' &&
        parsed.historyWindowTurns >= 0 &&
        parsed.historyWindowTurns <= 12
          ? parsed.historyWindowTurns
          : DEFAULT_SETTINGS.historyWindowTurns,
      streamingEnabled:
        typeof parsed.streamingEnabled === 'boolean'
          ? parsed.streamingEnabled
          : DEFAULT_SETTINGS.streamingEnabled,
      useRagGrounding:
        typeof parsed.useRagGrounding === 'boolean'
          ? parsed.useRagGrounding
          : DEFAULT_SETTINGS.useRagGrounding,
      useToolCalling:
        typeof parsed.useToolCalling === 'boolean'
          ? parsed.useToolCalling
          : DEFAULT_SETTINGS.useToolCalling,
      coquiConsentGranted:
        typeof parsed.coquiConsentGranted === 'boolean'
          ? parsed.coquiConsentGranted
          : DEFAULT_SETTINGS.coquiConsentGranted,
      puterConsentGranted:
        typeof parsed.puterConsentGranted === 'boolean'
          ? parsed.puterConsentGranted
          : DEFAULT_SETTINGS.puterConsentGranted,
      customSystemPrompt:
        typeof parsed.customSystemPrompt === 'string'
          ? parsed.customSystemPrompt
          : DEFAULT_SETTINGS.customSystemPrompt,
      saveHistoryLocally:
        typeof parsed.saveHistoryLocally === 'boolean'
          ? parsed.saveHistoryLocally
          : DEFAULT_SETTINGS.saveHistoryLocally,
      personalizationMemoryEnabled:
        typeof parsed.personalizationMemoryEnabled === 'boolean'
          ? parsed.personalizationMemoryEnabled
          : DEFAULT_SETTINGS.personalizationMemoryEnabled,
      bargeInEnabled:
        typeof parsed.bargeInEnabled === 'boolean' ? parsed.bargeInEnabled : DEFAULT_SETTINGS.bargeInEnabled,
      voiceInterruptEnabled:
        typeof parsed.voiceInterruptEnabled === 'boolean'
          ? parsed.voiceInterruptEnabled
          : DEFAULT_SETTINGS.voiceInterruptEnabled,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadLocalQaEntries(): LocalQaEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_QA_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is LocalQaEntry =>
          Boolean(entry) &&
          typeof entry === 'object' &&
          typeof (entry as LocalQaEntry).id === 'string' &&
          typeof (entry as LocalQaEntry).question === 'string' &&
          typeof (entry as LocalQaEntry).answer === 'string',
      )
      .slice(0, 50)
      .map((entry) => ({
        id: entry.id.slice(0, 100),
        question: entry.question.trim().slice(0, 200),
        answer: entry.answer.trim().slice(0, 1200),
        aliases: Array.isArray(entry.aliases)
          ? entry.aliases
              .filter((alias): alias is string => typeof alias === 'string' && alias.trim().length > 0)
              .slice(0, 10)
              .map((alias) => alias.trim().slice(0, 100))
          : [],
      }))
      .filter((entry) => entry.question && entry.answer);
  } catch {
    return [];
  }
}

export function saveLocalQaEntries(entries: LocalQaEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    const safeEntries = entries
      .slice(0, 50)
      .map((entry) => ({
        id: entry.id.slice(0, 100),
        question: entry.question.trim().slice(0, 200),
        answer: entry.answer.trim().slice(0, 1200),
        aliases: (entry.aliases ?? [])
          .filter((alias) => typeof alias === 'string' && alias.trim().length > 0)
          .slice(0, 10)
          .map((alias) => alias.trim().slice(0, 100)),
      }))
      .filter((entry) => entry.question && entry.answer);
    window.localStorage.setItem(LOCAL_QA_KEY, JSON.stringify(safeEntries));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSessions(): ConversationSession[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (s): s is ConversationSession =>
        Boolean(s) && typeof s.id === 'string' && typeof s.title === 'string' && Array.isArray(s.messages),
    );
  } catch {
    return [];
  }
}

export function saveSessions(sessions: ConversationSession[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions.slice(0, 40)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadLatencyMetrics(): LatencyMetricRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(METRICS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LatencyMetricRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveLatencyMetrics(records: LatencyMetricRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(METRICS_KEY, JSON.stringify(records.slice(0, 50)));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearLatencyMetrics(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(METRICS_KEY);
  } catch {
    // Ignore
  }
}

export function clearAllLocalData(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SESSIONS_KEY);
    window.localStorage.removeItem(METRICS_KEY);
  } catch {
    // Ignore
  }
}
