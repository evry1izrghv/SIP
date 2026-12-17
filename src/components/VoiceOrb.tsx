import {AlertCircle, Loader2, Mic, MicOff, Radio} from 'lucide-react';
import {describeVoiceState} from '../lib/voiceStateMachine';
import type {VoiceState} from '../types';

interface VoiceOrbProps {
  voiceState: VoiceState;
  speechSupported: boolean;
  bargeInEnabled: boolean;
  voiceInterruptEnabled?: boolean;
  voiceLevel?: number;
  onPress: () => void;
}

const WAVE_BAR_WEIGHTS = [0.45, 0.85, 1.0, 0.72, 0.48];

export function VoiceOrb({
  voiceState,
  speechSupported,
  bargeInEnabled,
  voiceInterruptEnabled = true,
  voiceLevel = 0,
  onPress,
}: VoiceOrbProps) {
  const isListening = voiceState === 'listening';
  const isRecording = voiceState === 'recording';
  const isTranscribing = voiceState === 'transcribing';
  const isThinking = voiceState === 'thinking';
  const isBusyWait = isTranscribing || isThinking;
  const isSpeaking = voiceState === 'speaking';
  const isInterrupted = voiceState === 'interrupted';
  const isError = voiceState === 'error';

  const meta = describeVoiceState(voiceState);

  const ariaLabel = !speechSupported
    ? 'Microphone unavailable; use text input below'
    : isListening || isRecording
      ? 'Stop listening and send your message'
      : isBusyWait
        ? meta.label
        : isSpeaking
          ? bargeInEnabled || voiceInterruptEnabled
            ? 'Interrupt assistant and speak'
            : 'Stop assistant speech'
          : 'Start voice conversation';

  const orbSurface = isListening
    ? 'bg-gradient-to-br from-blue-600 to-blue-800 text-white border-blue-400/50 shadow-xl shadow-blue-700/25'
    : isRecording
      ? 'bg-gradient-to-br from-rose-600 to-blue-800 text-white border-rose-300/50 shadow-xl shadow-rose-700/25'
      : isSpeaking
        ? 'bg-gradient-to-br from-slate-800 to-slate-950 text-white border-white/25 shadow-xl shadow-slate-900/20'
        : isBusyWait
          ? 'bg-gradient-to-br from-slate-700 to-slate-900 text-white border-white/20 shadow-lg shadow-slate-900/15'
          : isInterrupted
            ? 'bg-gradient-to-br from-amber-500 to-blue-700 text-white border-amber-300/50 shadow-lg shadow-amber-700/20'
            : isError
              ? 'bg-gradient-to-br from-amber-500 to-amber-700 text-white border-amber-300/40 shadow-lg shadow-amber-700/20'
              : 'bg-gradient-to-br from-slate-800 via-slate-900 to-blue-950 text-white border-white/25 shadow-xl shadow-slate-900/20 hover:from-blue-700 hover:to-blue-900';

  const ringScale = 1 + Math.min(0.28, voiceLevel * 0.45);

  const shortLabel = !speechSupported
    ? 'Mic off'
    : isListening
      ? 'Listening'
      : isRecording
        ? 'Recording'
        : isTranscribing
          ? 'Transcribing'
          : isThinking
            ? 'Thinking'
            : isInterrupted
              ? 'Interrupted'
              : isSpeaking
                ? voiceInterruptEnabled
                  ? 'Speak to interrupt'
                  : bargeInEnabled
                    ? 'Tap to speak'
                    : 'Speaking'
                : isError
                  ? 'Retry mic'
                  : 'Tap to speak';

  return (
    <div className="relative flex flex-col items-center justify-center py-4">
      <div className="relative flex items-center justify-center">
        {(isListening || isRecording || isSpeaking) && (
          <>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute h-40 w-40 sm:h-48 sm:w-48 rounded-full border ${
                isRecording
                  ? 'border-rose-500/40'
                  : isListening
                    ? 'border-blue-500/35'
                    : 'border-sky-500/25'
              } animate-orb-ring`}
            />
            <span
              aria-hidden="true"
              style={{transform: `scale(${ringScale})`}}
              className={`pointer-events-none absolute h-36 w-36 sm:h-44 sm:w-44 rounded-full transition-transform duration-100 ${
                isRecording
                  ? 'bg-rose-500/12'
                  : isListening
                    ? 'bg-blue-500/12'
                    : 'bg-sky-500/10'
              } animate-orb-breathe`}
            />
          </>
        )}

        <button
          type="button"
          onClick={onPress}
          disabled={isBusyWait || !speechSupported}
          aria-label={ariaLabel}
          data-voice-state={voiceState}
          className={`relative z-10 flex h-32 w-32 sm:h-36 sm:w-36 flex-col items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${orbSurface}`}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-1.5 rounded-full bg-gradient-to-b from-white/20 via-transparent to-transparent"
          />

          {!speechSupported ? (
            <MicOff className="relative h-9 w-9 sm:h-10 sm:w-10" aria-hidden="true" />
          ) : isBusyWait ? (
            <Loader2 className="relative h-9 w-9 sm:h-10 sm:w-10 animate-spin" aria-hidden="true" />
          ) : isInterrupted ? (
            <Radio className="relative h-9 w-9 sm:h-10 sm:w-10 animate-pulse" aria-hidden="true" />
          ) : isSpeaking || isListening || isRecording ? (
            <div className="relative flex h-9 items-center justify-center gap-1.5" aria-hidden="true">
              {WAVE_BAR_WEIGHTS.map((weight, idx) => {
                const dynamicHeight =
                  voiceLevel > 0.02
                    ? Math.round(12 + Math.min(22, voiceLevel * 55 * weight))
                    : Math.round(14 + weight * 16);
                return (
                  <span
                    key={idx}
                    style={{
                      height: `${dynamicHeight}px`,
                      animationDelay: `${idx * 110}ms`,
                    }}
                    className={`w-1.5 rounded-full bg-white/95 transition-all duration-75 ${
                      voiceLevel <= 0.02 ? 'animate-wave-bar' : ''
                    }`}
                  />
                );
              })}
            </div>
          ) : isError ? (
            <AlertCircle className="relative h-9 w-9 sm:h-10 sm:w-10" aria-hidden="true" />
          ) : (
            <Mic className="relative h-9 w-9 sm:h-10 sm:w-10" aria-hidden="true" />
          )}

          <span className="relative mt-2 px-2 text-center text-[11px] font-medium tracking-wide text-white/95">
            {shortLabel}
          </span>
        </button>
      </div>
    </div>
  );
}
