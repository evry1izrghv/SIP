import {
  AlertTriangle,
  ArrowUp,
  ExternalLink,
  Lock,
  Phone,
  Plus,
  QrCode,
  RotateCcw,
  ShieldAlert,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import type {FormEvent} from 'react';
import {FRAUD_CATEGORY_LABELS, getDeterministicGuidance} from '../lib/fraudWorkflow';
import type {LocalQaEntry} from '../lib/localQa';
import type {
  ChatMessage,
  DemoBankId,
  DemoBankState,
  FraudAssessment,
  LanguageMode,
  LlmProviderId,
  VoiceState,
} from '../types';
import {DemoBankCard} from './DemoBankCard';
import {VoiceOrb} from './VoiceOrb';

interface AssistantViewProps {
  messages: ChatMessage[];
  language: LanguageMode;
  voiceState: VoiceState;
  interimTranscript: string;
  streamingAssistantText?: string;
  errorMessage: string | null;
  sensitiveWarning: string | null;
  isMuted: boolean;
  voiceLevel: number;
  bargeInEnabled: boolean;
  voiceInterruptEnabled: boolean;
  speechSupported: boolean;
  activeTtsSource: string | null;
  activeFraudAssessment: FraudAssessment;
  demoBankState: DemoBankState;
  isOnline: boolean;
  localQaMode: boolean;
  localQaEntries: LocalQaEntry[];
  llmProvider: LlmProviderId;
  llmConfigured: boolean | null;
  onLanguageChange: (lang: LanguageMode) => void;
  onOrbPress: () => void;
  onStopAll: () => void;
  onToggleMute: () => void;
  onReplay: (text?: string) => void;
  onSendMessage: (text: string) => void;
  onNewConversation: () => void;
  onOpenFraudGuidance: () => void;
  onDismissError: () => void;
  onSelectDemoBank: (bankId: DemoBankId) => void;
  onToggleDemoEnabled: () => void;
  onConfirmDemoFreeze: () => void;
  onCancelDemoFreeze: () => void;
  onResetDemoBank: () => void;
}

const LANGUAGE_OPTIONS: Array<{id: LanguageMode; label: string}> = [
  {id: 'hinglish', label: 'Hinglish'},
  {id: 'hi-IN', label: 'हिंदी'},
  {id: 'en-IN', label: 'English (IN)'},
];

const QUICK_ACTIONS = [
  {
    label: 'Block my account',
    prompt: 'Mere account se anjaan Rs. 45,000 UPI debit hua hai, turant block my account.',
    Icon: Lock,
  },
  {
    label: 'Freeze recent UPI',
    prompt: 'Freeze recent UPI transaction, unknown debit detected.',
    Icon: ShieldAlert,
  },
  {
    label: 'Fake QR scam',
    prompt: 'Someone sent a QR code saying I will receive money if I scan it.',
    Icon: QrCode,
  },
  {
    label: '1930 helpline',
    prompt: '1930 helpline par complaint kaise karein?',
    Icon: Phone,
  },
];

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AssistantView({
  messages,
  language,
  voiceState,
  interimTranscript,
  streamingAssistantText = '',
  errorMessage,
  sensitiveWarning,
  isMuted,
  voiceLevel,
  bargeInEnabled,
  voiceInterruptEnabled,
  speechSupported,
  activeTtsSource,
  activeFraudAssessment,
  demoBankState,
  isOnline,
  localQaMode,
  localQaEntries,
  llmProvider,
  llmConfigured,
  onLanguageChange,
  onOrbPress,
  onStopAll,
  onToggleMute,
  onReplay,
  onSendMessage,
  onNewConversation,
  onOpenFraudGuidance,
  onDismissError,
  onSelectDemoBank,
  onToggleDemoEnabled,
  onConfirmDemoFreeze,
  onCancelDemoFreeze,
  onResetDemoBank,
}: AssistantViewProps) {
  const [draftText, setDraftText] = useState('');
  const threadEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (messages.length === 0 && !interimTranscript.trim() && !streamingAssistantText.trim()) return;
    threadEndRef.current?.scrollIntoView({behavior: 'smooth', block: 'end'});
  }, [messages.length, interimTranscript, streamingAssistantText]);

  const hasAssistantReply = messages.some((m) => m.role === 'assistant' && !m.error);
  const isThinkingOrTranscribing =
    voiceState === 'transcribing' || voiceState === 'thinking' || voiceState === 'interrupted';
  const isBusy =
    voiceState === 'listening' ||
    voiceState === 'recording' ||
    isThinkingOrTranscribing ||
    voiceState === 'speaking';
  const guidance = activeFraudAssessment.isFraud
    ? getDeterministicGuidance(activeFraudAssessment.category, language)
    : null;
  const localQuickQuestions = [
    ...localQaEntries.filter((entry) => entry.id.startsWith('custom-')),
    ...localQaEntries.filter((entry) => !entry.id.startsWith('custom-')),
  ].slice(0, 6);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = draftText.trim();
    if (!text || isThinkingOrTranscribing) return;
    setDraftText('');
    onSendMessage(text);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-4 pb-24 md:py-8">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[356px_1fr] lg:items-start">
        {/* Left / Top Focal Anchor: Liquid-Glass Voice Stage */}
        <section
          aria-label="Voice controls"
          className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-6 lg:sticky lg:top-24"
        >
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-display text-lg font-semibold text-slate-900">
              Suraksha Voice
            </h1>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={onNewConversation}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-white/70 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-white whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New chat</span>
              </button>
            )}
          </div>

          {/* Language Selector */}
          <div
            role="group"
            aria-label="Voice language mode"
            className="mt-3.5 grid grid-cols-3 gap-1 rounded-2xl glass-pill-bar p-1"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onLanguageChange(opt.id)}
                  className={`min-h-[38px] rounded-xl px-2 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Primary Interactive Voice Orb */}
          <div className="my-2">
            <VoiceOrb
              voiceState={voiceState}
              speechSupported={speechSupported}
              bargeInEnabled={bargeInEnabled}
              voiceInterruptEnabled={voiceInterruptEnabled}
              voiceLevel={voiceLevel}
              onPress={onOrbPress}
            />
          </div>

          {/* Minimal State Caption */}
          <div className="min-h-[22px] text-center text-xs text-slate-600">
            {voiceState === 'listening' && (
              <span className="font-medium text-blue-700">Listening… speak now</span>
            )}
            {voiceState === 'recording' && (
              <span className="font-medium text-rose-700">Recording audio… tap orb when done</span>
            )}
            {voiceState === 'transcribing' && (
              <span className="font-medium text-slate-700">Transcribing speech…</span>
            )}
            {voiceState === 'thinking' && (
              <span className="font-medium text-slate-700">Thinking…</span>
            )}
            {voiceState === 'interrupted' && (
              <span className="font-medium text-amber-700">Interrupted — switching back to mic</span>
            )}
            {voiceState === 'speaking' && (
              <span className="font-medium text-slate-800">
                {voiceInterruptEnabled
                  ? 'Speaking · Speak anytime to interrupt'
                  : activeTtsSource === 'device'
                    ? 'Speaking · Device Voice'
                    : `Speaking · ${activeTtsSource || 'Neural'} Voice`}
              </span>
            )}
            {voiceState === 'idle' && (
              <span>
                {isMuted
                  ? 'Audio muted'
                  : voiceInterruptEnabled
                    ? 'Tap to talk · Interrupt anytime by speaking'
                    : 'Tap the orb and speak naturally'}
              </span>
            )}
            {voiceState === 'error' && (
              <span className="font-medium text-amber-700">Voice paused — type below</span>
            )}
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mt-2.5 flex items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50/95 px-3 py-2 text-xs text-amber-950"
            >
              <span className="leading-snug">{errorMessage}</span>
              <button
                type="button"
                onClick={onDismissError}
                className="shrink-0 rounded-lg px-2 py-1 font-medium text-amber-900 hover:bg-amber-100"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Stop / Replay / Mute Controls */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={onStopAll}
              disabled={!isBusy}
              aria-label="Stop voice interaction"
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-white/80 bg-white/75 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
            >
              <Square className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Stop</span>
            </button>

            <button
              type="button"
              onClick={() => onReplay()}
              disabled={!hasAssistantReply || isThinkingOrTranscribing}
              aria-label="Replay last response"
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-white/80 bg-white/75 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replay</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute assistant speech' : 'Mute assistant speech'}
              aria-pressed={isMuted}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                isMuted
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-white/80 bg-white/75 text-slate-700 hover:bg-white'
              }`}
            >
              {isMuted ? (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isMuted ? 'Muted' : 'Mute'}</span>
            </button>
          </div>
        </section>

        {/* Right Workspace: Simulated Indian Bank Sandbox + Live Transcript */}
        <div className="space-y-3.5">
          <DemoBankCard
            bankState={demoBankState}
            onSelectBank={onSelectDemoBank}
            onToggleEnabled={onToggleDemoEnabled}
            onConfirmFreeze={onConfirmDemoFreeze}
            onCancelFreeze={onCancelDemoFreeze}
            onResetDemo={onResetDemoBank}
          />

          <section
            aria-label="Conversation transcript and input"
            className="flex min-h-[320px] lg:min-h-[420px] flex-col rounded-3xl border border-white/80 glass-surface overflow-hidden"
          >
            {localQaMode ? (
              <div className="border-b border-emerald-200/80 bg-emerald-50/90 px-5 py-2.5 text-xs leading-relaxed text-emerald-900">
                Local saved-answer mode is on. Tap a sample question or speak/type; chat replies do not need an API key or Vercel route.
              </div>
            ) : (!isOnline || llmConfigured === false) && (
              <div className="border-b border-amber-200/80 bg-amber-50/90 px-5 py-2.5 text-xs leading-relaxed text-amber-900">
                {!isOnline
                  ? 'Offline mode — 1930 guidance & local history work without internet.'
                  : llmProvider === 'puter-gpt5-nano'
                    ? 'Puter is selected, but chat sharing is paused. Review and accept the Puter data-sharing notice in Settings before sending a message.'
                    : `Live ${llmProvider === 'openai-gpt4o-mini' ? 'OpenAI' : 'Gemini'} is not configured. Set ${llmProvider === 'openai-gpt4o-mini' ? 'OPENAI_API_KEY' : 'GEMINI_API_KEY'} as a server-side Vercel environment variable, then redeploy. Never paste API keys into this app.`}
              </div>
            )}

            {sensitiveWarning && (
              <div
                role="alert"
                className="flex items-start gap-2.5 border-b border-rose-200 bg-rose-50/95 px-5 py-3 text-xs text-rose-900"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
                <p className="leading-relaxed">{sensitiveWarning}</p>
              </div>
            )}

            {/* Transcript / Quick Voice Chips */}
            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
              {messages.length === 0 && !interimTranscript && !streamingAssistantText ? (
                <div className="flex h-full flex-col justify-center py-2">
                  <h2 className="font-display text-base sm:text-lg font-semibold tracking-tight text-slate-900">
                    Bol kar poochein — ya tap karein
                  </h2>

                  {localQaMode && (
                    <p className="mt-1 text-xs text-emerald-800">
                      Yeh saved sawal bina API key ke turant answer honge:
                    </p>
                  )}
                  <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {localQaMode
                      ? localQuickQuestions.map((entry) => (
                          <button
                            key={entry.id}
                            type="button"
                            onClick={() => onSendMessage(entry.question)}
                            className="flex min-h-[52px] items-center gap-3 rounded-2xl border border-white/90 bg-white/70 px-4 py-3 text-left text-sm font-medium text-slate-800 transition-all hover:bg-white hover:shadow-sm"
                          >
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700">
                              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <span className="line-clamp-2">{entry.question}</span>
                          </button>
                        ))
                      : QUICK_ACTIONS.map(({label, prompt, Icon}) => (
                          <button
                            key={label}
                            type="button"
                            onClick={() => onSendMessage(prompt)}
                            className="flex min-h-[52px] items-center gap-3 rounded-2xl border border-white/90 bg-white/70 px-4 py-3 text-left text-sm font-medium text-slate-800 transition-all hover:bg-white hover:shadow-sm"
                          >
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-700">
                              <Icon className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <span className="truncate">{label}</span>
                          </button>
                        ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                            isUser
                              ? 'bg-slate-900 text-white shadow-sm'
                              : msg.error
                                ? 'border border-amber-200 bg-amber-50 text-amber-950'
                                : 'border border-white/90 bg-white/85 text-slate-800 shadow-xs'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{msg.text}</p>

                          {!isUser && !msg.error && ((msg.toolTrace && msg.toolTrace.length > 0) || (msg.citations && msg.citations.length > 0)) && (
                            <details className="mt-2 border-t border-slate-200/70 pt-2 text-[11px] text-slate-600">
                              <summary className="cursor-pointer font-medium text-blue-700 select-none">
                                {msg.toolTrace?.length ? `${msg.toolTrace.length} tool(s)` : ''}
                                {msg.toolTrace?.length && msg.citations?.length ? ' · ' : ''}
                                {msg.citations?.length ? `${msg.citations.length} RAG source(s)` : ''}
                              </summary>
                              <div className="mt-1.5 space-y-1">
                                {msg.toolTrace?.map((t, i) => (
                                  <div key={`${t.name}-${i}`} className="font-mono text-[10px] text-slate-700">
                                    {t.name}({JSON.stringify(t.args)}) → {t.status} ({t.durationMs} ms)
                                  </div>
                                ))}
                                {msg.citations?.map((c) => (
                                  <div key={`${c.docId}-${c.chunkIndex}`} className="text-[11px] text-slate-600">
                                    [{c.docTitle} #{c.chunkIndex + 1} · {c.score.toFixed(2)}] {c.snippet}
                                  </div>
                                ))}
                              </div>
                            </details>
                          )}
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 px-1 text-[11px] text-slate-500">
                          <span>{isUser ? 'You' : 'SurakshaVoice'}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{formatTime(msg.timestamp)}</span>
                          {typeof msg.latencyMs === 'number' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {typeof msg.ttftMs === 'number' && msg.ttftMs > 0
                                  ? `TTFT ${msg.ttftMs} / ${msg.latencyMs} ms`
                                  : `${msg.latencyMs} ms`}
                              </span>
                            </>
                          )}
                          {msg.providerLabel && !isUser && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-[10px]">{msg.providerLabel}</span>
                            </>
                          )}
                          {msg.voiceQualityNote && !isUser && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[10px] text-slate-500">{msg.voiceQualityNote}</span>
                            </>
                          )}
                          {!isUser && !msg.error && (
                            <>
                              <span aria-hidden="true">·</span>
                              <button
                                type="button"
                                onClick={() => onReplay(msg.text)}
                                className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
                              >
                                <Volume2 className="h-3 w-3" aria-hidden="true" />
                                <span>Listen</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {interimTranscript && (
                    <div className="flex flex-col items-end">
                      <div className="max-w-[90%] sm:max-w-[82%] rounded-2xl border border-blue-200 bg-blue-50/85 px-4 py-3 text-sm text-blue-950">
                        <p>{interimTranscript}</p>
                      </div>
                      <span className="mt-1 px-1 text-[11px] text-blue-700">Live speech…</span>
                    </div>
                  )}

                  {streamingAssistantText && (
                    <div className="flex flex-col items-start">
                      <div className="max-w-[90%] sm:max-w-[82%] rounded-2xl border border-white/90 bg-white/85 px-4 py-3 text-sm leading-relaxed text-slate-800 shadow-xs">
                        <p className="whitespace-pre-wrap">{streamingAssistantText}</p>
                      </div>
                      <span className="mt-1 px-1 text-[11px] text-blue-700">Streaming reply…</span>
                    </div>
                  )}

                  {guidance && (
                    <div
                      data-testid="deterministic-fraud-strip"
                      className="rounded-2xl border border-rose-200/80 bg-white/85 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <ShieldAlert className="h-4 w-4 text-rose-700 shrink-0" aria-hidden="true" />
                          <h3 className="font-display text-sm font-semibold text-slate-900">
                            {guidance.title}
                          </h3>
                        </div>
                        <span className="text-xs text-slate-500">
                          {FRAUD_CATEGORY_LABELS[activeFraudAssessment.category]}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <a
                          href="tel:1930"
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-rose-700 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-rose-800 whitespace-nowrap"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Call 1930</span>
                        </a>

                        <a
                          href="https://cybercrime.gov.in"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>cybercrime.gov.in</span>
                        </a>

                        <button
                          type="button"
                          onClick={onOpenFraudGuidance}
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
                        >
                          <span>Bank Directory</span>
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
              <div ref={threadEndRef} />
            </div>

            {/* Fallback Text Input Bar */}
            <form
              onSubmit={handleSubmit}
              className="border-t border-white/70 bg-white/60 p-3 sm:p-4 backdrop-blur-md"
            >
              <div className="flex items-center gap-2">
                <label htmlFor="assistant-text-input" className="sr-only">
                  Type a message in Hindi, Hinglish, or English
                </label>
                <input
                  id="assistant-text-input"
                  type="text"
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder="Type in Hindi, Hinglish, or English…"
                  disabled={isThinkingOrTranscribing}
                  className="min-h-[44px] flex-1 rounded-2xl border border-slate-200/90 bg-white/90 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={!draftText.trim() || isThinkingOrTranscribing}
                  aria-label="Send message"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  <ArrowUp className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
