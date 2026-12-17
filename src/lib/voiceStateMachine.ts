import type {VoiceState} from '../types';

export type VoiceEvent =
  | 'START_LISTENING'
  | 'START_RECORDING'
  | 'SPEECH_ENDED'
  | 'TRANSCRIPT_READY'
  | 'FIRST_AUDIO_BYTE'
  | 'PLAYBACK_COMPLETE'
  | 'BARGE_IN'
  | 'FAIL'
  | 'RESET';

export interface VoiceStateMeta {
  state: VoiceState;
  label: string;
  hint: string;
  isBusy: boolean;
  canInterrupt: boolean;
}

const VALID_TRANSITIONS: Record<VoiceState, VoiceEvent[]> = {
  idle: ['START_LISTENING', 'START_RECORDING', 'SPEECH_ENDED', 'TRANSCRIPT_READY', 'FAIL', 'RESET'],
  listening: ['START_RECORDING', 'SPEECH_ENDED', 'TRANSCRIPT_READY', 'BARGE_IN', 'FAIL', 'RESET'],
  recording: ['SPEECH_ENDED', 'TRANSCRIPT_READY', 'BARGE_IN', 'FAIL', 'RESET'],
  transcribing: ['TRANSCRIPT_READY', 'BARGE_IN', 'FAIL', 'RESET'],
  thinking: ['FIRST_AUDIO_BYTE', 'PLAYBACK_COMPLETE', 'BARGE_IN', 'FAIL', 'RESET'],
  speaking: ['PLAYBACK_COMPLETE', 'BARGE_IN', 'FAIL', 'RESET'],
  interrupted: ['START_LISTENING', 'START_RECORDING', 'RESET', 'FAIL'],
  error: ['START_LISTENING', 'START_RECORDING', 'TRANSCRIPT_READY', 'RESET'],
};

export function transitionVoiceState(current: VoiceState, event: VoiceEvent): VoiceState {
  if (!VALID_TRANSITIONS[current].includes(event)) {
    if (event === 'RESET') return 'idle';
    if (event === 'FAIL') return 'error';
    if (event === 'BARGE_IN') return 'interrupted';
    return current;
  }

  switch (event) {
    case 'START_LISTENING':
      return 'listening';
    case 'START_RECORDING':
      return 'recording';
    case 'SPEECH_ENDED':
      return 'transcribing';
    case 'TRANSCRIPT_READY':
      return 'thinking';
    case 'FIRST_AUDIO_BYTE':
      return 'speaking';
    case 'PLAYBACK_COMPLETE':
    case 'RESET':
      return 'idle';
    case 'BARGE_IN':
      return 'interrupted';
    case 'FAIL':
      return 'error';
  }
}

export function describeVoiceState(state: VoiceState): VoiceStateMeta {
  switch (state) {
    case 'idle':
      return {
        state,
        label: 'Tap to speak',
        hint: 'Ask naturally in Hindi, Hinglish, or Indian English',
        isBusy: false,
        canInterrupt: false,
      };
    case 'listening':
      return {
        state,
        label: 'Listening...',
        hint: 'Speak naturally — endpointing detects when you finish',
        isBusy: true,
        canInterrupt: true,
      };
    case 'recording':
      return {
        state,
        label: 'Recording audio...',
        hint: 'Capturing WebM audio buffer for Whisper / Gemini STT',
        isBusy: true,
        canInterrupt: true,
      };
    case 'transcribing':
      return {
        state,
        label: 'Transcribing speech...',
        hint: 'Converting waveform frames to text transcript',
        isBusy: true,
        canInterrupt: true,
      };
    case 'thinking':
      return {
        state,
        label: 'Thinking...',
        hint: 'Running safety checks, memory context, tools & LLM',
        isBusy: true,
        canInterrupt: true,
      };
    case 'speaking':
      return {
        state,
        label: 'Speaking — tap or speak to interrupt',
        hint: 'Streaming sentence chunks to speaker · Barge-in ready',
        isBusy: true,
        canInterrupt: true,
      };
    case 'interrupted':
      return {
        state,
        label: 'Interrupted — listening again',
        hint: 'Audio cancelled cleanly · Switching back to mic',
        isBusy: true,
        canInterrupt: false,
      };
    case 'error':
      return {
        state,
        label: 'Microphone or service error',
        hint: 'Tap orb to retry or type below',
        isBusy: false,
        canInterrupt: false,
      };
  }
}
