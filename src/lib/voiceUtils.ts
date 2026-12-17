import type {ChatMessage} from '../types';
import {normalise} from './textNormaliser';

export interface SensitiveCheckResult {
  hasSensitive: boolean;
  warning: string | null;
  redactedText: string;
  types: string[];
}

export function detectSensitiveInput(rawText: string): SensitiveCheckResult {
  const text = rawText.trim();
  if (!text) {
    return {hasSensitive: false, warning: null, redactedText: '', types: []};
  }

  let redacted = text;
  const types: string[] = [];

  const cardPattern = /\b(?:\d[ -]*?){13,19}\b/g;
  if (cardPattern.test(redacted)) {
    redacted = redacted.replace(/\b(?:\d[ -]*?){12,19}\b/g, (match) => {
      const digits = match.replace(/\D/g, '');
      if (digits.length >= 12 && digits.length <= 19) {
        if (!types.includes('Card number')) types.push('Card number');
        return '[REDACTED_CARD]';
      }
      return match;
    });
  }

  const otpPattern = /\b(otp|one[\s-]*time[\s-]*password|verification[\s-]*code)\s*(?:is|was|:|=|-)?\s*(\d{4,8})\b/gi;
  if (otpPattern.test(redacted)) {
    types.push('OTP');
    redacted = redacted.replace(otpPattern, '$1 [REDACTED_OTP]');
  }

  const pinPattern = /\b(upi[\s-]*pin|m[\s-]*pin|mpin|atm[\s-]*pin|pin)\s*(?:is|was|hai|:|=|-)?\s*(\d{4,6})\b/gi;
  if (pinPattern.test(redacted)) {
    types.push('UPI/ATM PIN');
    redacted = redacted.replace(pinPattern, '$1 [REDACTED_PIN]');
  }

  const cvvPattern = /\b(cvv|cvc)\s*(?:is|was|hai|:|=|-)?\s*(\d{3,4})\b/gi;
  if (cvvPattern.test(redacted)) {
    types.push('CVV');
    redacted = redacted.replace(cvvPattern, '$1 [REDACTED_CVV]');
  }

  const passwordPattern = /\b(password|passcode)\s*(?:is|was|hai|:|=|-)\s*([^\s,;]{3,})/gi;
  if (passwordPattern.test(redacted)) {
    types.push('Password');
    redacted = redacted.replace(passwordPattern, '$1 [REDACTED_PASSWORD]');
  }

  if (types.length === 0) {
    return {hasSensitive: false, warning: null, redactedText: text, types: []};
  }

  return {
    hasSensitive: true,
    warning:
      'Never share your real OTP, UPI PIN, CVV, card number, or password—even with an assistant or caller. Sensitive digits were automatically masked and not saved.',
    redactedText: redacted,
    types,
  };
}

export function stripMarkdownForTTS(text: string): string {
  if (!text) return '';
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/[^\s)]+/g, (url) => {
      try {
        const parsed = new URL(url);
        return parsed.hostname.replace(/^www\./, '');
      } catch {
        return 'the official website';
      }
    })
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/_([^_\n]+)_/g, '$1')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/[()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeIndianSpeechText(text: string): string {
  const clean = stripMarkdownForTTS(text);
  return clean
    .replace(/₹\s*([\d,]+(?:\.\d{1,2})?)/g, '$1 rupees')
    .replace(/\bRs\.?\s*([\d,]+(?:\.\d{1,2})?)/gi, '$1 rupees')
    .replace(/\b1930\b/g, '1 9 3 0')
    .replace(/\bUPI\b/g, 'U P I')
    .replace(/\bOTP\b/g, 'O T P')
    .replace(/\bPIN\b/g, 'P I N')
    .replace(/\bCVV\b/g, 'C V V')
    .replace(/\bNCRP\b/g, 'N C R P')
    .replace(/\bRBI\b/g, 'R B I')
    .replace(/\bNPCI\b/g, 'N P C I')
    .replace(/\bUTR\b/g, 'U T R')
    .replace(/\s+/g, ' ')
    .trim();
}

export function splitForSpeechChunks(text: string, maxLength = 180): string[] {
  const normalized = normalizeIndianSpeechText(text);
  if (!normalized) return [];
  if (normalized.length <= maxLength) return [normalized];

  const sentences = normalized.split(/(?<=[.!?।])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if (!sentence) continue;
    if (sentence.length > maxLength) {
      if (current) {
        chunks.push(current.trim());
        current = '';
      }
      const words = sentence.split(/\s+/);
      let piece = '';
      for (const word of words) {
        if ((piece + ' ' + word).trim().length > maxLength) {
          if (piece) chunks.push(piece.trim());
          piece = word;
        } else {
          piece = (piece + ' ' + word).trim();
        }
      }
      if (piece) chunks.push(piece.trim());
      continue;
    }

    if ((current + ' ' + sentence).trim().length > maxLength) {
      if (current) chunks.push(current.trim());
      current = sentence;
    } else {
      current = (current + ' ' + sentence).trim();
    }
  }

  if (current) chunks.push(current.trim());
  return chunks;
}

export function word_count(text: string): number {
  if (!text) return 0;
  return (text.match(/\b\w+(?:[-']\w+)*\b/g) ?? []).length;
}

export function has_markdown(text: string): boolean {
  if (!text) return false;
  const patterns = [
    /```/,
    /^\s{0,3}#{1,6}\s+/m,
    /\*\*.*?\*\*|__.*?__/,
    /(?<!\w)\*[^*\n]+\*(?!\w)|(?<!\w)_[^_\n]+_(?!\w)/,
    /\[[^\]]+\]\([^)]+\)/,
  ];
  return patterns.some((p) => p.test(text));
}

export function has_lists(text: string): boolean {
  if (!text) return false;
  return /^\s*(?:[-*+]|\d+\.)\s+/m.test(text);
}

export interface VoiceAnalysisReport {
  wordCount: number;
  hasMarkdown: boolean;
  hasLists: boolean;
  hasParentheses: boolean;
  hasTables: boolean;
  needsNormalisation: boolean;
  voiceFriendly: boolean;
  issues: string[];
  summary: string;
  normalisedPreview: string;
}

export function voice_analysis(text: string, maxWords = 55): VoiceAnalysisReport {
  const wc = word_count(text);
  const md = has_markdown(text);
  const lst = has_lists(text);
  const parens = text.includes('(') || text.includes(')');
  const tables = /\|[^\n]+\|/.test(text);
  const needsNorm = /(\$\d+|₹\s*\d+|\b\d{1,2}\/\d{1,2}\/\d{4}\b|\b\d{1,2}(?::\d{2})?\s*[ap]m\b)/i.test(text);

  const issues: string[] = [];
  if (wc > maxWords) {
    issues.push(`Too long (${wc} words; target under ${maxWords} words for spoken replies).`);
  }
  if (md) {
    issues.push('Contains markdown characters (*, _, #) that TTS may pronounce literally.');
  }
  if (lst) {
    issues.push('Contains bullet or numbered list formatting unsuitable for speech.');
  }
  if (parens) {
    issues.push('Contains parentheses which disrupt spoken prosody.');
  }
  if (tables) {
    issues.push('Contains table pipes unsuitable for linear speech playback.');
  }

  const summary =
    issues.length === 0
      ? `Voice-friendly (${wc} words, no markdown, no lists)`
      : issues.join(' | ');

  return {
    wordCount: wc,
    hasMarkdown: md,
    hasLists: lst,
    hasParentheses: parens,
    hasTables: tables,
    needsNormalisation: needsNorm,
    voiceFriendly: issues.length === 0,
    issues,
    summary,
    normalisedPreview: normalise(stripMarkdownForTTS(text)),
  };
}

export function analyzeVoiceFriendliness(text: string) {
  const report = voice_analysis(text, 75);
  return {
    wordCount: report.wordCount,
    hasMarkdown: report.hasMarkdown,
    hasLists: report.hasLists,
    voiceFriendly: !report.hasMarkdown && !report.hasLists && report.wordCount <= 75,
  };
}

export function buildContextWindow(
  messages: ChatMessage[],
  windowTurns = 4,
): Array<{role: 'user' | 'assistant'; content: string}> {
  const clean = messages.filter((m) => !m.error && m.text.trim().length > 0);
  const maxMessages = windowTurns * 2;
  const sliced = clean.length > maxMessages ? clean.slice(-maxMessages) : clean;
  return sliced.map((m) => ({
    role: m.role,
    content: m.text,
  }));
}

export function computeRmsEnergy(samples: Uint8Array): number {
  if (!samples.length) return 0;
  let sumSquares = 0;
  for (let i = 0; i < samples.length; i++) {
    const centered = (samples[i] - 128) / 128;
    sumSquares += centered * centered;
  }
  return Math.sqrt(sumSquares / samples.length);
}

export function shouldTriggerVoiceBargeIn(
  rms: number,
  elapsedSincePlaybackMs: number,
  consecutiveHits: number,
  options: {threshold?: number; warmupMs?: number; requiredHits?: number} = {},
): {triggered: boolean; nextHits: number} {
  const threshold = options.threshold ?? 0.065;
  const warmupMs = options.warmupMs ?? 380;
  const requiredHits = options.requiredHits ?? 3;

  if (elapsedSincePlaybackMs < warmupMs) {
    return {triggered: false, nextHits: 0};
  }

  if (rms >= threshold) {
    const nextHits = consecutiveHits + 1;
    return {triggered: nextHits >= requiredHits, nextHits};
  }

  return {triggered: false, nextHits: 0};
}
