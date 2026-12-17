import {useCallback, useEffect, useRef, useState} from 'react';
import {arrayBufferToBase64Chunked} from '../lib/audioDsp';
import {processBankDemoTurn} from '../lib/bankDemoEngine';
import {assessFraudIntent, getDeterministicGuidance} from '../lib/fraudWorkflow';
import {
  buildMemoryContextString,
  extractUserFactsFromTurn,
  get_history_window,
  summarizeOverflowTurns,
} from '../lib/memoryStore';
import {findLocalQaEntry, localNoAnswerReply, type LocalQaEntry} from '../lib/localQa';
import {
  call_llm,
  call_llm_stream,
  selectBrowserVoice,
  transcribeAudioClip,
} from '../lib/providers';
import {
  buildRagPromptContext,
  searchAndRerankRag,
  toRagCitations,
} from '../lib/ragEngine';
import {transitionVoiceState, type VoiceEvent} from '../lib/voiceStateMachine';
import {
  computeRmsEnergy,
  detectSensitiveInput,
  normalizeIndianSpeechText,
  shouldTriggerVoiceBargeIn,
  splitForSpeechChunks,
  voice_analysis,
  word_count,
} from '../lib/voiceUtils';
import type {
  AppSettings,
  ChatMessage,
  DemoBankState,
  FraudAssessment,
  LanguageMode,
  LatencyMetricRecord,
  RagCitation,
  RagDocument,
  ReferenceNote,
  UserFact,
  VoiceState,
} from '../types';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface UseVoiceAgentOptions {
  settings: AppSettings;
  messages: ChatMessage[];
  demoBankState?: DemoBankState;
  ragDocuments: RagDocument[];
  localQaEntries: LocalQaEntry[];
  userFacts: UserFact[];
  referenceNotes: ReferenceNote[];
  recentConversationSummary?: string;
  onMessagesChange: (updater: (prev: ChatMessage[]) => ChatMessage[]) => void;
  onDemoBankStateChange?: (next: DemoBankState) => void;
  onUserFactsChange?: (facts: UserFact[]) => void;
  onRecordLatency?: (record: LatencyMetricRecord) => void;
}

function getSpeechRecognitionConstructor(): (new () => SpeechRecognitionInstanceLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstanceLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstanceLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function hasMediaRecorderSupport(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'
  );
}

/**
 * Unlock HTML5 Audio / WebAudio synchronously inside a tap gesture so mobile Chrome
 * allows TTS playback after an async LLM round-trip.
 */
function unlockAudioPlayback(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const buffer = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      src.start(0);
      setTimeout(() => {
        void ctx.close().catch(() => {});
      }, 150);
    }
  } catch {
    // Ignore unlock failure
  }
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.resume?.();
    }
  } catch {
    // Ignore
  }
}

export function useVoiceAgent({
  settings,
  messages,
  demoBankState,
  ragDocuments,
  localQaEntries,
  userFacts,
  referenceNotes,
  recentConversationSummary = '',
  onMessagesChange,
  onDemoBankStateChange,
  onUserFactsChange,
  onRecordLatency,
}: UseVoiceAgentOptions) {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [streamingAssistantText, setStreamingAssistantText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sensitiveWarning, setSensitiveWarning] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [voiceLevel, setVoiceLevel] = useState(0);
  const [activeFraudAssessment, setActiveFraudAssessment] = useState<FraudAssessment>({
    isFraud: false,
    category: 'none',
    urgency: 'none',
    matchedSignals: [],
  });
  const [activeTtsSource, setActiveTtsSource] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [micMode, setMicMode] = useState<'browser-asr' | 'audio-recorder'>('browser-asr');

  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const speechTokenRef = useRef(0);
  const sttStartTimeRef = useRef<number>(0);

  const messagesRef = useRef(messages);
  const settingsRef = useRef(settings);
  const demoBankRef = useRef(demoBankState);
  const ragDocsRef = useRef(ragDocuments);
  const factsRef = useRef(userFacts);
  const notesRef = useRef(referenceNotes);
  const isMutedRef = useRef(isMuted);
  const voiceStateRef = useRef(voiceState);
  const startListeningRef = useRef<(() => void) | null>(null);
  const stopMonitorRef = useRef<(() => void) | null>(null);

  messagesRef.current = messages;
  settingsRef.current = settings;
  demoBankRef.current = demoBankState;
  ragDocsRef.current = ragDocuments;
  factsRef.current = userFacts;
  notesRef.current = referenceNotes;
  isMutedRef.current = isMuted;
  voiceStateRef.current = voiceState;

  const dispatchState = useCallback((event: VoiceEvent) => {
    setVoiceState((curr) => {
      const next = transitionVoiceState(curr, event);
      voiceStateRef.current = next;
      return next;
    });
  }, []);

  useEffect(() => {
    const hasAsr = Boolean(getSpeechRecognitionConstructor());
    const hasMediaRecorder = hasMediaRecorderSupport();

    if (hasAsr) {
      setMicMode('browser-asr');
      setSpeechSupported(true);
    } else if (hasMediaRecorder) {
      setMicMode('audio-recorder');
      setSpeechSupported(true);
    } else {
      setSpeechSupported(false);
    }
  }, []);

  const stopSpeechOutput = useCallback(() => {
    speechTokenRef.current += 1;
    stopMonitorRef.current?.();
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.src = '';
      audioElRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setActiveTtsSource(null);
    setVoiceLevel(0);
  }, []);

  const stopListeningHardware = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore
      }
    }
    mediaRecorderRef.current = null;
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((t) => t.stop());
      audioStreamRef.current = null;
    }
  }, []);

  const stopAll = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    stopListeningHardware();
    stopSpeechOutput();
    setInterimTranscript('');
    setStreamingAssistantText('');
    setVoiceLevel(0);
    dispatchState('RESET');
  }, [dispatchState, stopListeningHardware, stopSpeechOutput]);

  useEffect(() => {
    return () => {
      stopAll();
    };
  }, [stopAll]);

  // Hands-free Speak-to-Interrupt (Voice Barge-in) VAD monitor while speaking
  useEffect(() => {
    if (voiceState !== 'speaking' || !settings.voiceInterruptEnabled || isMuted) {
      stopMonitorRef.current?.();
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return;
    }

    let cancelled = false;
    let monitorStream: MediaStream | null = null;
    let audioCtx: AudioContext | null = null;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    const cleanup = () => {
      cancelled = true;
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
      if (monitorStream) {
        monitorStream.getTracks().forEach((t) => t.stop());
        monitorStream = null;
      }
      if (audioCtx && audioCtx.state !== 'closed') {
        void audioCtx.close().catch(() => {});
        audioCtx = null;
      }
      setVoiceLevel(0);
    };

    stopMonitorRef.current = cleanup;

    void navigator.mediaDevices
      .getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })
      .then((stream) => {
        if (cancelled || voiceStateRef.current !== 'speaking') {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        monitorStream = stream;
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
        if (!AudioCtx) return;

        audioCtx = new AudioCtx();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 512;
        source.connect(analyser);

        const buffer = new Uint8Array(analyser.fftSize);
        const startedAt = performance.now();
        let hits = 0;

        pollTimer = setInterval(() => {
          if (cancelled || voiceStateRef.current !== 'speaking') return;
          analyser.getByteTimeDomainData(buffer);
          const rms = computeRmsEnergy(buffer);
          setVoiceLevel(Math.min(1, rms * 5));

          const check = shouldTriggerVoiceBargeIn(rms, performance.now() - startedAt, hits);
          hits = check.nextHits;

          if (check.triggered) {
            cleanup();
            if (abortControllerRef.current) {
              abortControllerRef.current.abort();
              abortControllerRef.current = null;
            }
            stopSpeechOutput();
            dispatchState('BARGE_IN');
            setInterimTranscript('Interrupted — listening…');
            setTimeout(() => {
              startListeningRef.current?.();
            }, 45);
          }
        }, 65);
      })
      .catch(() => {
        // Silent fallback if mic permission is not active
      });

    return () => {
      if (stopMonitorRef.current === cleanup) {
        stopMonitorRef.current = null;
      }
      cleanup();
    };
  }, [dispatchState, isMuted, settings.voiceInterruptEnabled, stopSpeechOutput, voiceState]);

  const speakSingleChunk = useCallback(
    async (
      chunkText: string,
      token: number,
      activeSettings: AppSettings,
    ): Promise<{ttfbMs: number; engineUsed: string}> => {
      const start = performance.now();
      const speakable = normalizeIndianSpeechText(chunkText);
      if (!speakable || speechTokenRef.current !== token || isMutedRef.current) {
        return {ttfbMs: 0, engineUsed: 'skipped'};
      }

      const tryServer =
        activeSettings.ttsMode !== 'browser' &&
        (typeof navigator === 'undefined' || navigator.onLine) &&
        speakable.length <= 700;

      if (tryServer) {
        const ttsAbort = new AbortController();
        const fetchTimeout = setTimeout(() => ttsAbort.abort(), 3500);
        try {
          setActiveTtsSource(activeSettings.ttsMode === 'auto' ? 'neural' : activeSettings.ttsMode);
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
              text: speakable,
              language: activeSettings.language,
              engine: activeSettings.ttsMode,
              coquiConsentGranted: activeSettings.coquiConsentGranted,
            }),
            signal: ttsAbort.signal,
          });
          clearTimeout(fetchTimeout);

          if (speechTokenRef.current !== token || isMutedRef.current) {
            return {ttfbMs: 0, engineUsed: 'cancelled'};
          }
          if (res.ok) {
            const data = (await res.json()) as {
              audioBase64?: string;
              mimeType?: string;
              engineUsed?: string;
            };
            if (data.audioBase64) {
              const ttfbMs = Math.round(performance.now() - start);
              dispatchState('FIRST_AUDIO_BYTE');
              const audioUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
              const audio = new Audio(audioUrl);
              audio.playbackRate = activeSettings.speechRate;
              audio.volume = activeSettings.speechVolume;
              audioElRef.current = audio;

              const played = await new Promise<boolean>((resolve) => {
                let settled = false;
                let startedPlaying = false;
                const finish = (ok: boolean) => {
                  if (settled) return;
                  settled = true;
                  clearTimeout(startGuard);
                  clearTimeout(maxPlayGuard);
                  resolve(ok);
                };

                // Guard against mobile autoplay stalls or silent hangs
                const startGuard = setTimeout(() => {
                  if (!startedPlaying) {
                    try {
                      audio.pause();
                    } catch {
                      // Ignore
                    }
                    finish(false);
                  }
                }, 2000);

                const maxPlayGuard = setTimeout(
                  () => finish(true),
                  Math.max(8000, speakable.length * 140),
                );

                audio.onplaying = () => {
                  startedPlaying = true;
                  clearTimeout(startGuard);
                };
                audio.onended = () => finish(true);
                audio.onerror = () => finish(false);
                audio.play().catch(() => finish(false));
              });

              if (speechTokenRef.current === token) {
                audioElRef.current = null;
              }
              if (played) {
                return {ttfbMs, engineUsed: data.engineUsed || activeSettings.ttsMode};
              }
              // Autoplay blocked or errored -> fall through to device SpeechSynthesis cleanly
            }
          }
        } catch {
          clearTimeout(fetchTimeout);
          // Smooth device fallback below
        }
      }

      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return {ttfbMs: 0, engineUsed: 'unavailable'};
      }

      const pieces = splitForSpeechChunks(speakable, 175);
      setActiveTtsSource('device');
      dispatchState('FIRST_AUDIO_BYTE');
      let ttfbMs = 0;

      for (const piece of pieces) {
        if (speechTokenRef.current !== token || isMutedRef.current) {
          window.speechSynthesis.cancel();
          return {ttfbMs, engineUsed: 'browser'};
        }
        await new Promise<void>((resolve) => {
          let settled = false;
          const finish = () => {
            if (settled) return;
            settled = true;
            clearTimeout(safetyTimer);
            resolve();
          };
          const safetyTimer = setTimeout(finish, Math.max(4000, piece.length * 110));
          const utterance = new SpeechSynthesisUtterance(piece);
          const voices = window.speechSynthesis.getVoices();
          const voice = selectBrowserVoice(
            voices,
            activeSettings.language,
            activeSettings.browserVoiceName,
          );
          if (voice) utterance.voice = voice;
          utterance.lang = voice?.lang || (activeSettings.language === 'hi-IN' ? 'hi-IN' : 'en-IN');
          utterance.rate = activeSettings.speechRate;
          utterance.pitch = activeSettings.speechPitch;
          utterance.volume = activeSettings.speechVolume;
          utterance.onstart = () => {
            if (ttfbMs === 0) ttfbMs = Math.round(performance.now() - start);
          };
          utterance.onend = finish;
          utterance.onerror = finish;
          try {
            window.speechSynthesis.speak(utterance);
          } catch {
            finish();
          }
        });
      }

      return {
        ttfbMs: ttfbMs || Math.round(performance.now() - start),
        engineUsed: 'browser-speech',
      };
    },
    [dispatchState],
  );

  const speakFullText = useCallback(
    async (rawText: string, langOverride?: LanguageMode, forceBrowserTts = false) => {
      if (!rawText.trim() || isMutedRef.current) {
        dispatchState('PLAYBACK_COMPLETE');
        return {ttfbMs: 0, engineUsed: 'muted'};
      }
      stopSpeechOutput();
      const token = ++speechTokenRef.current;
      const activeSettings: AppSettings = {
        ...settingsRef.current,
        ...(langOverride ? {language: langOverride} : {}),
        ...(forceBrowserTts ? {ttsMode: 'browser'} : {}),
      };

      dispatchState('FIRST_AUDIO_BYTE');
      const res = await speakSingleChunk(rawText, token, activeSettings);
      if (speechTokenRef.current === token) {
        setActiveTtsSource(null);
        dispatchState('PLAYBACK_COMPLETE');
      }
      return res;
    },
    [dispatchState, speakSingleChunk, stopSpeechOutput],
  );

  const sendUserMessage = useCallback(
    async (rawInput: string, measuredSttMs = 0) => {
      const trimmed = rawInput.trim();
      if (!trimmed) return;

      unlockAudioPlayback();

      const turnStart = performance.now();
      setErrorMessage(null);
      setInterimTranscript('');
      setStreamingAssistantText('');

      const safetyCheck = detectSensitiveInput(trimmed);
      setSensitiveWarning(safetyCheck.hasSensitive ? safetyCheck.warning : null);
      const safeText = safetyCheck.redactedText;
      const fraudAssessment = assessFraudIntent(safeText);

      // Learn explicit, low-risk profile preferences only while local personalization is enabled.
      if (settingsRef.current.personalizationMemoryEnabled) {
        const nextFacts = extractUserFactsFromTurn(safeText, factsRef.current);
        if (nextFacts.length !== factsRef.current.length || nextFacts.some((f, i) => f.value !== factsRef.current[i]?.value)) {
          factsRef.current = nextFacts;
          onUserFactsChange?.(nextFacts);
        }
      }

      // Deterministic simulated Indian bank workflow
      let bankDemoContext: string | undefined;
      if (demoBankRef.current) {
        const demoOutcome = processBankDemoTurn(demoBankRef.current, safeText);
        if (demoOutcome.nextState !== demoBankRef.current) {
          demoBankRef.current = demoOutcome.nextState;
          onDemoBankStateChange?.(demoOutcome.nextState);
        }
        if (demoOutcome.demoContextNote) bankDemoContext = demoOutcome.demoContextNote;
        if (
          (demoOutcome.actionTaken === 'pending_confirmation' || demoOutcome.actionTaken === 'frozen') &&
          !fraudAssessment.isFraud
        ) {
          setActiveFraudAssessment({
            isFraud: true,
            category: 'unauthorized_upi',
            urgency: 'immediate',
            matchedSignals: ['bank-demo'],
          });
        }
      }

      if (fraudAssessment.isFraud) {
        setActiveFraudAssessment(fraudAssessment);
      }

      const userMessage: ChatMessage = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        text: safeText,
        timestamp: Date.now(),
        language: settingsRef.current.language,
        fraudCategory: fraudAssessment.category,
        sanitized: safetyCheck.hasSensitive,
      };

      const priorMessages = messagesRef.current;
      onMessagesChange((prev) => [...prev, userMessage]);

      dispatchState('TRANSCRIPT_READY');
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;
      const turnWatchdog = setTimeout(() => controller.abort(), 20000);

      const activeSettings = settingsRef.current;
      const buildOfflineReply = () => {
        const match = findLocalQaEntry(safeText, localQaEntries);
        if (match) return match.answer;
        if (fraudAssessment.isFraud) {
          const guidance = getDeterministicGuidance(fraudAssessment.category, activeSettings.language);
          return `${guidance.goldenHourSummary} ${guidance.immediateSteps[0] ?? guidance.whatWeCannotDo}`;
        }
        return localNoAnswerReply(activeSettings.language);
      };
      const deliverOfflineReply = async (reply: string, providerLabel: string) => {
        const llmTotalMs = Math.round(performance.now() - turnStart);
        const quality = voice_analysis(reply);
        const assistantMessage: ChatMessage = {
          id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: 'assistant',
          text: reply,
          timestamp: Date.now(),
          language: activeSettings.language,
          fraudCategory: fraudAssessment.isFraud ? fraudAssessment.category : 'none',
          latencyMs: llmTotalMs,
          ttftMs: llmTotalMs,
          providerLabel,
          voiceQualityNote: quality.summary,
        };
        onMessagesChange((prev) => [...prev, assistantMessage]);
        setStreamingAssistantText('');

        let ttsTtfbMs = 0;
        let ttsEngineUsed = 'none';
        if (activeSettings.autoSpeak && !isMutedRef.current) {
          try {
            const ttsResult = await speakFullText(reply, activeSettings.language, true);
            ttsTtfbMs = ttsResult.ttfbMs;
            ttsEngineUsed = ttsResult.engineUsed;
          } catch {
            dispatchState('PLAYBACK_COMPLETE');
          }
        } else {
          dispatchState('PLAYBACK_COMPLETE');
        }

        onRecordLatency?.({
          id: `lat-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          timestamp: Date.now(),
          sttProvider: measuredSttMs > 0 ? activeSettings.sttProvider : 'typed-input',
          llmProvider: providerLabel,
          ttsProvider: ttsEngineUsed,
          sttMs: measuredSttMs,
          llmTtftMs: llmTotalMs,
          llmTotalMs,
          ttsTtfbMs,
          e2eMs: Math.round(performance.now() - turnStart + measuredSttMs),
          wordCount: word_count(reply),
        });
      };

      try {
        if (activeSettings.localQaMode) {
          await deliverOfflineReply(buildOfflineReply(), 'local-offline-qa');
          return;
        }

        // 4-Tier Memory assembly
        const windowRes = get_history_window(
          priorMessages,
          activeSettings.historyWindowTurns,
          activeSettings.historyWindowTurns > 0,
        );
        const overflowSummary = summarizeOverflowTurns(windowRes.overflowMessages);
        const memorySummary = [
          activeSettings.personalizationMemoryEnabled && recentConversationSummary
            ? `Recent saved-chat topics: ${recentConversationSummary}`
            : '',
          overflowSummary ? `Current conversation context: ${overflowSummary}` : '',
        ]
          .filter(Boolean)
          .join('\n');
        const memoryContext = buildMemoryContextString({
          summary: memorySummary,
          facts: activeSettings.personalizationMemoryEnabled ? factsRef.current : [],
          notes: notesRef.current,
        });

        // 10-Step RAG Retrieval
        let ragContext = '';
        let citations: RagCitation[] = [];
        if (activeSettings.useRagGrounding && ragDocsRef.current.length > 0) {
          const hits = await searchAndRerankRag(safeText, ragDocsRef.current, 3);
          if (hits.length > 0) {
            ragContext = buildRagPromptContext(hits);
            citations = toRagCitations(hits);
          }
        }

        const llmParams = {
          message: safeText,
          history: windowRes.windowMessages,
          language: activeSettings.language,
          llmProvider: activeSettings.llmProvider,
          temperature: activeSettings.temperature,
          maxTokens: activeSettings.maxTokens,
          systemPrompt: activeSettings.customSystemPrompt.trim() || undefined,
          memoryContext: memoryContext || undefined,
          ragContext: ragContext || undefined,
          useTools: activeSettings.useToolCalling,
          puterConsentGranted:
            activeSettings.llmProvider === 'puter-gpt5-nano'
              ? activeSettings.puterConsentGranted
              : undefined,
          fraudContext: {
            isFraud: fraudAssessment.isFraud,
            category: fraudAssessment.category,
          },
          bankDemoContext,
        };

        let reply = '';
        let ttftMs = 0;
        let llmTotalMs = 0;
        let providerLabel: string = activeSettings.llmProvider;
        let toolTrace = [] as NonNullable<ChatMessage['toolTrace']>;
        let ttsTtfbMs = 0;
        let ttsEngineUsed = 'none';

        if (activeSettings.streamingEnabled) {
          stopSpeechOutput();
          const token = ++speechTokenRef.current;
          const queuedSentences: string[] = [];
          let sentenceCursor = 0;
          let playbackChain = Promise.resolve();

          const enqueueSentence = (sentence: string) => {
            const clean = sentence.trim();
            if (!clean || !activeSettings.autoSpeak || isMutedRef.current) return;
            queuedSentences.push(clean);
            playbackChain = playbackChain
              .then(async () => {
                if (speechTokenRef.current !== token || isMutedRef.current) return;
                const res = await speakSingleChunk(clean, token, activeSettings);
                if (ttsTtfbMs === 0 && res.ttfbMs > 0) {
                  ttsTtfbMs = res.ttfbMs;
                }
                ttsEngineUsed = res.engineUsed;
              })
              .catch(() => {
                // Never stall the turn if a chunk fails
              });
          };

          const streamResult = await call_llm_stream(
            llmParams,
            (partialText) => {
              setStreamingAssistantText(partialText);
              const unseen = partialText.slice(sentenceCursor);
              const boundaryMatch = unseen.match(/^([\s\S]*?[.!?।])(?:\s+|$)/);
              if (boundaryMatch?.[1]) {
                enqueueSentence(boundaryMatch[1]);
                sentenceCursor += boundaryMatch[0].length;
              }
            },
            controller.signal,
          );

          reply = streamResult.reply;
          ttftMs = streamResult.ttftMs;
          llmTotalMs = streamResult.latencyMs;
          providerLabel = streamResult.providerLabel;
          toolTrace = streamResult.toolTrace;

          const remainder = reply.slice(sentenceCursor).trim();
          if (remainder) {
            enqueueSentence(remainder);
          }

          const quality = voice_analysis(reply);
          const assistantMessage: ChatMessage = {
            id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            role: 'assistant',
            text: reply,
            timestamp: Date.now(),
            language: activeSettings.language,
            fraudCategory: fraudAssessment.isFraud ? fraudAssessment.category : 'none',
            latencyMs: llmTotalMs,
            ttftMs,
            ttsTtfbMs: ttsTtfbMs || undefined,
            providerLabel,
            toolTrace: toolTrace.length > 0 ? toolTrace : undefined,
            citations: citations.length > 0 ? citations : undefined,
            voiceQualityNote: quality.summary,
          };

          setStreamingAssistantText('');
          onMessagesChange((prev) => [...prev, assistantMessage]);

          // Immediately exit 'thinking' as soon as the reply is committed
          if (activeSettings.autoSpeak && !isMutedRef.current) {
            dispatchState('FIRST_AUDIO_BYTE');
            await playbackChain;
            if (speechTokenRef.current === token) {
              setActiveTtsSource(null);
              dispatchState('PLAYBACK_COMPLETE');
            }
          } else {
            dispatchState('PLAYBACK_COMPLETE');
          }
        } else {
          const result = await call_llm(llmParams, controller.signal);
          reply = result.reply;
          ttftMs = result.ttftMs;
          llmTotalMs = result.latencyMs;
          providerLabel = result.providerLabel;
          toolTrace = result.toolTrace;

          const quality = voice_analysis(reply);
          const assistantMessage: ChatMessage = {
            id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            role: 'assistant',
            text: reply,
            timestamp: Date.now(),
            language: activeSettings.language,
            fraudCategory: fraudAssessment.isFraud ? fraudAssessment.category : 'none',
            latencyMs: llmTotalMs,
            ttftMs,
            providerLabel,
            toolTrace: toolTrace.length > 0 ? toolTrace : undefined,
            citations: citations.length > 0 ? citations : undefined,
            voiceQualityNote: quality.summary,
          };

          onMessagesChange((prev) => [...prev, assistantMessage]);

          // Immediately exit 'thinking' as soon as the reply is committed
          if (activeSettings.autoSpeak && !isMutedRef.current) {
            dispatchState('FIRST_AUDIO_BYTE');
            const ttsRes = await speakFullText(reply, activeSettings.language);
            ttsTtfbMs = ttsRes.ttfbMs;
            ttsEngineUsed = ttsRes.engineUsed;
          } else {
            dispatchState('PLAYBACK_COMPLETE');
          }
        }

        const e2eMs = Math.round(performance.now() - turnStart + measuredSttMs);
        onRecordLatency?.({
          id: `lat-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          timestamp: Date.now(),
          sttProvider: measuredSttMs > 0 ? activeSettings.sttProvider : 'typed-input',
          llmProvider: providerLabel,
          ttsProvider: ttsEngineUsed,
          sttMs: measuredSttMs,
          llmTtftMs: ttftMs,
          llmTotalMs,
          ttsTtfbMs,
          e2eMs,
          wordCount: word_count(reply),
        });
      } catch (err) {
        setStreamingAssistantText('');
        if ((err as Error)?.name === 'AbortError' && abortControllerRef.current !== controller) {
          dispatchState('RESET');
          return;
        }

        // A missing API route, key, or network must not ruin a live demo.
        // Answer from this device's saved Q&A instead of showing a server error.
        stopSpeechOutput();
        await deliverOfflineReply(buildOfflineReply(), 'local-offline-fallback');
      } finally {
        clearTimeout(turnWatchdog);
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        // Hard invariant: never leak a stuck thinking/transcribing state
        if (voiceStateRef.current === 'thinking' || voiceStateRef.current === 'transcribing') {
          dispatchState('PLAYBACK_COMPLETE');
        }
      }
    },
    [
      dispatchState,
      localQaEntries,
      onDemoBankStateChange,
      onMessagesChange,
      onRecordLatency,
      onUserFactsChange,
      recentConversationSummary,
      speakFullText,
      speakSingleChunk,
      stopSpeechOutput,
    ],
  );

  const startMediaRecorderCapture = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio: true});
      audioStreamRef.current = stream;
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const recorder = new MediaRecorder(stream, {mimeType});
      mediaRecorderRef.current = recorder;
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      sttStartTimeRef.current = performance.now();

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        audioStreamRef.current = null;
        mediaRecorderRef.current = null;

        if (!chunks.length) {
          dispatchState('RESET');
          return;
        }

        const blob = new Blob(chunks, {type: mimeType});
        const buffer = await blob.arrayBuffer();
        const base64 = arrayBufferToBase64Chunked(buffer);

        dispatchState('SPEECH_ENDED');
        setInterimTranscript('Transcribing audio clip…');

        try {
          const activeSettings = settingsRef.current;
          const sttProvider =
            activeSettings.sttProvider === 'browser-speech'
              ? 'gemini-transcribe'
              : activeSettings.sttProvider;

          const res = await transcribeAudioClip({
            audioBase64: base64,
            mimeType,
            provider: sttProvider,
            whisperModelSize: activeSettings.whisperModelSize,
            language: activeSettings.language,
          });
          if (res.fallbackNotice) {
            setErrorMessage(res.fallbackNotice);
          }
          if (!res.transcript) {
            setErrorMessage('Could not catch speech in audio clip. Please try again or type below.');
            setInterimTranscript('');
            dispatchState('FAIL');
            return;
          }
          const sttMs = Math.round(performance.now() - sttStartTimeRef.current);
          await sendUserMessage(res.transcript, sttMs);
        } catch (err) {
          setErrorMessage(err instanceof Error ? err.message : 'Unable to transcribe audio.');
          setInterimTranscript('');
          dispatchState('FAIL');
        }
      };

      dispatchState('START_RECORDING');
      setInterimTranscript('Recording audio… tap orb again when done speaking.');
      recorder.start();
    } catch {
      setErrorMessage('Microphone permission denied or unavailable. Type your question below.');
      dispatchState('FAIL');
    }
  }, [dispatchState, sendUserMessage]);

  const startListening = useCallback(() => {
    setErrorMessage(null);
    unlockAudioPlayback();

    if (voiceStateRef.current === 'speaking') {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      stopSpeechOutput();
      dispatchState('BARGE_IN');
      if (!settingsRef.current.bargeInEnabled && !settingsRef.current.voiceInterruptEnabled) {
        dispatchState('RESET');
        return;
      }
    }

    if (voiceStateRef.current === 'listening' || voiceStateRef.current === 'recording') {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          stopListeningHardware();
          dispatchState('RESET');
        }
      } else if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      return;
    }

    if (voiceStateRef.current === 'transcribing' || voiceStateRef.current === 'thinking') {
      return;
    }

    const activeSettings = settingsRef.current;
    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (activeSettings.localQaMode && !RecognitionCtor) {
      setErrorMessage('This browser has no built-in speech recognition. Type your question below, or turn off Offline Q&A to use server transcription.');
      dispatchState('FAIL');
      return;
    }
    const wantsMediaRecorder =
      !activeSettings.localQaMode && activeSettings.sttProvider !== 'browser-speech';

    if (wantsMediaRecorder || !RecognitionCtor) {
      if (micMode === 'audio-recorder' || hasMediaRecorderSupport()) {
        void startMediaRecorderCapture();
      } else {
        setErrorMessage('Voice capture is unavailable in this browser. Type your message below.');
        dispatchState('FAIL');
      }
      return;
    }

    try {
      const recognition = new RecognitionCtor();
      recognitionRef.current = recognition;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;
      recognition.lang = activeSettings.language === 'en-IN' ? 'en-IN' : 'hi-IN';

      let finalTranscript = '';
      let latestInterim = '';
      let switchedToRecorder = false;
      sttStartTimeRef.current = performance.now();

      recognition.onstart = () => {
        dispatchState('START_LISTENING');
        setInterimTranscript('');
      };

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const text = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalTranscript += (finalTranscript ? ' ' : '') + text;
          } else {
            interim += text;
          }
        }
        latestInterim = interim.trim();
        setInterimTranscript((finalTranscript + (latestInterim ? ' ' + latestInterim : '')).trim());
      };

      recognition.onerror = (event) => {
        recognitionRef.current = null;
        if (event.error === 'aborted') {
          dispatchState('RESET');
          return;
        }
        if (activeSettings.localQaMode && event.error !== 'no-speech') {
          setErrorMessage(
            event.error === 'not-allowed' || event.error === 'service-not-allowed'
              ? 'Microphone access is blocked here. Allow mic permission, or open this page in a browser tab and try again.'
              : 'Browser speech recognition is unavailable right now. Type your question below; your saved answers still work offline.',
          );
          setInterimTranscript('');
          dispatchState('FAIL');
          return;
        }
        // In mobile preview iframes, Web Speech often fires service-not-allowed/network.
        // Automatically switch to MediaRecorder -> /api/transcribe when supported.
        if (
          (event.error === 'network' ||
            event.error === 'service-not-allowed' ||
            event.error === 'language-not-supported') &&
          hasMediaRecorderSupport()
        ) {
          switchedToRecorder = true;
          setMicMode('audio-recorder');
          setInterimTranscript('');
          void startMediaRecorderCapture();
          return;
        }
        if (event.error === 'no-speech') {
          setErrorMessage('No speech heard. Tap the orb and speak clearly, or type below.');
        } else if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setErrorMessage('Microphone access is blocked in this preview frame. Tap Type below or open in a standalone tab.');
        } else {
          setErrorMessage(`Voice recognition error (${event.error}). Use the text box below.`);
        }
        setInterimTranscript('');
        dispatchState('FAIL');
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        if (switchedToRecorder) return;
        const combined = (finalTranscript || latestInterim).trim();
        if (combined) {
          const sttMs = Math.round(performance.now() - sttStartTimeRef.current);
          void sendUserMessage(combined, sttMs);
        } else {
          if (voiceStateRef.current === 'listening') {
            dispatchState('RESET');
          }
          setInterimTranscript('');
        }
      };

      recognition.start();
    } catch {
      if (!activeSettings.localQaMode && hasMediaRecorderSupport()) {
        void startMediaRecorderCapture();
      } else {
        setErrorMessage('Microphone unavailable. Please allow mic access or type your question below.');
        dispatchState('FAIL');
      }
    }
  }, [dispatchState, micMode, sendUserMessage, startMediaRecorderCapture, stopListeningHardware, stopSpeechOutput]);

  startListeningRef.current = startListening;

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next) {
        stopSpeechOutput();
        if (voiceStateRef.current === 'speaking') {
          dispatchState('PLAYBACK_COMPLETE');
        }
      }
      return next;
    });
  }, [dispatchState, stopSpeechOutput]);

  const replayLastAssistant = useCallback(
    (specificText?: string) => {
      unlockAudioPlayback();
      if (isMutedRef.current) {
        setIsMuted(false);
        isMutedRef.current = false;
      }
      if (specificText) {
        void speakFullText(specificText);
        return;
      }
      const lastAssistant = [...messagesRef.current].reverse().find((m) => m.role === 'assistant' && !m.error);
      if (lastAssistant) {
        void speakFullText(lastAssistant.text, lastAssistant.language);
      }
    },
    [speakFullText],
  );

  const resetFraudBanner = useCallback(() => {
    setActiveFraudAssessment({
      isFraud: false,
      category: 'none',
      urgency: 'none',
      matchedSignals: [],
    });
    setSensitiveWarning(null);
    setErrorMessage(null);
  }, []);

  return {
    voiceState,
    interimTranscript,
    streamingAssistantText,
    errorMessage,
    sensitiveWarning,
    isMuted,
    voiceLevel,
    activeFraudAssessment,
    activeTtsSource,
    speechSupported,
    micMode,
    startListening,
    stopAll,
    toggleMute,
    replayLastAssistant,
    sendUserMessage,
    resetFraudBanner,
    clearError: () => {
      setErrorMessage(null);
      if (voiceState === 'error') dispatchState('RESET');
    },
  };
}
