export type VoiceState =
  | 'idle'
  | 'listening'
  | 'recording'
  | 'transcribing'
  | 'thinking'
  | 'speaking'
  | 'interrupted'
  | 'error';

export type LanguageMode = 'hinglish' | 'hi-IN' | 'en-IN';

export type SttProviderId = 'browser-speech' | 'gemini-transcribe' | 'openai-whisper' | 'faster-whisper';

export type WhisperModelSize = 'tiny.en' | 'base.en' | 'small.en' | 'medium';

export type LlmProviderId =
  | 'gemini-hydrogen'
  | 'gemini-flash-lite'
  | 'openai-gpt4o-mini'
  | 'puter-gpt5-nano';

export type TtsEngineMode =
  | 'auto'
  | 'browser'
  | 'gtts'
  | 'openai-tts'
  | 'elevenlabs'
  | 'piper'
  | 'coqui-xtts';

export type FraudCategory =
  | 'none'
  | 'unauthorized_upi'
  | 'otp_pin_phishing'
  | 'remote_access_scam'
  | 'qr_collect_scam'
  | 'digital_arrest'
  | 'fake_helpline';

export type AppView = 'assistant' | 'history' | 'fraud-help' | 'studio' | 'settings' | 'safety';

export type StudioTab =
  | 'rag'
  | 'tools-prompts'
  | 'normalise-g2p'
  | 'audio-dsp'
  | 'benchmarks'
  | 'theory';

export interface FraudAssessment {
  isFraud: boolean;
  category: FraudCategory;
  urgency: 'immediate' | 'advisory' | 'none';
  matchedSignals: string[];
}

export interface ToolCallTrace {
  name: string;
  args: Record<string, unknown>;
  result: string;
  durationMs: number;
  status: 'ok' | 'error' | 'timeout';
}

export interface RagCitation {
  docId: string;
  docTitle: string;
  chunkIndex: number;
  score: number;
  snippet: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  language?: LanguageMode;
  fraudCategory?: FraudCategory;
  sanitized?: boolean;
  latencyMs?: number;
  ttftMs?: number;
  ttsTtfbMs?: number;
  providerLabel?: string;
  toolTrace?: ToolCallTrace[];
  citations?: RagCitation[];
  voiceQualityNote?: string;
  error?: boolean;
}

export interface ConversationSession {
  id: string;
  title: string;
  updatedAt: number;
  language: LanguageMode;
  fraudDetected: boolean;
  summary?: string;
  messages: ChatMessage[];
}

export interface UserFact {
  id: string;
  key: string;
  value: string;
  source: 'extracted' | 'manual';
  updatedAt: number;
}

export interface ReferenceNote {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  updatedAt: number;
}

export interface RagChunk {
  id: string;
  docId: string;
  docTitle: string;
  chunkIndex: number;
  text: string;
  embedding: number[];
  embeddingSource: 'gemini' | 'local';
}

export interface RagDocument {
  id: string;
  title: string;
  sourceType: 'builtin' | 'upload' | 'paste';
  category: string;
  rawText: string;
  chunkSize: number;
  overlap: number;
  updatedAt: number;
  chunks: RagChunk[];
}

export interface AppSettings {
  language: LanguageMode;
  sttProvider: SttProviderId;
  whisperModelSize: WhisperModelSize;
  localQaMode: boolean;
  llmProvider: LlmProviderId;
  ttsMode: TtsEngineMode;
  browserVoiceName: string;
  autoSpeak: boolean;
  speechRate: number;
  speechPitch: number;
  speechVolume: number;
  temperature: number;
  maxTokens: number;
  historyWindowTurns: number;
  streamingEnabled: boolean;
  useRagGrounding: boolean;
  useToolCalling: boolean;
  coquiConsentGranted: boolean;
  puterConsentGranted: boolean;
  customSystemPrompt: string;
  saveHistoryLocally: boolean;
  personalizationMemoryEnabled: boolean;
  bargeInEnabled: boolean;
  voiceInterruptEnabled: boolean;
}

export type DemoBankId = 'sbi' | 'hdfc' | 'icici' | 'suraksha';

export interface DemoTransaction {
  id: string;
  merchantOrVpa: string;
  amount: number;
  timeLabel: string;
  channel: 'UPI' | 'IMPS';
  suspicious: boolean;
  status: 'COMPLETED' | 'DISPUTED';
}

export interface DemoAuditItem {
  id: string;
  label: string;
  detail: string;
  timeLabel: string;
  tone: 'neutral' | 'warning' | 'critical';
}

export interface DemoBankState {
  enabled: boolean;
  bankId: DemoBankId;
  bankName: string;
  shortCode: string;
  accountMask: string;
  accountStatus: 'ACTIVE' | 'FROZEN';
  upiStatus: 'ACTIVE' | 'BLOCKED';
  pendingFreeze: boolean;
  demoReferenceId: string | null;
  transactions: DemoTransaction[];
  auditLog: DemoAuditItem[];
}

export interface BankDirectoryEntry {
  id: string;
  name: string;
  shortCode: string;
  category: 'bank' | 'upi_app';
  tollFree: string;
  alternateNumber?: string;
  officialPortal: string;
  fraudActionNote: string;
  accentColor: string;
}

export interface IncidentBriefInput {
  category: FraudCategory;
  institutionName: string;
  approximateAmount: string;
  incidentTime: string;
  utrOrRef: string;
  screenShareUsed: boolean;
  sharedCredential: boolean;
}

export interface ProviderCapabilities {
  ok: boolean;
  geminiConfigured: boolean;
  openaiConfigured: boolean;
  elevenlabsConfigured: boolean;
  pythonAvailable: boolean;
  fasterWhisperAvailable: boolean;
  piperConfigured: boolean;
  coquiConfigured: boolean;
  gttsServerAvailable: boolean;
}

export interface LatencyMetricRecord {
  id: string;
  timestamp: number;
  sttProvider: string;
  llmProvider: string;
  ttsProvider: string;
  sttMs: number;
  llmTtftMs: number;
  llmTotalMs: number;
  ttsTtfbMs: number;
  e2eMs: number;
  wordCount: number;
}
