import type {ChatMessage, ConversationSession, ReferenceNote, UserFact} from '../types';
import {detectSensitiveInput} from './voiceUtils';

const FACTS_KEY = 'surakshavoice.memory.facts.v1';
const NOTES_KEY = 'surakshavoice.memory.notes.v1';

export interface HistoryWindowEntry {
  index: number;
  role: 'user' | 'assistant';
  content: string;
  latencyMs?: number;
  inWindow: boolean;
}

export interface ConversationWindowResult {
  turnCount: number;
  windowSize: number;
  historyEnabled: boolean;
  messagesInPromptCount: number;
  windowMessages: Array<{role: 'user' | 'assistant'; content: string}>;
  overflowMessages: ChatMessage[];
  entries: HistoryWindowEntry[];
}

/**
 * Tier 1: Short-term sliding window (mirrors SIP Lab get_history_window()).
 */
export function get_history_window(
  conversation: ChatMessage[],
  windowSize = 4,
  historyEnabled = true,
): ConversationWindowResult {
  const clean = conversation.filter((m) => !m.error && m.text.trim().length > 0);
  const maxMessages = Math.max(0, windowSize * 2);
  const startIdx = historyEnabled ? Math.max(0, clean.length - maxMessages) : clean.length;

  const entries: HistoryWindowEntry[] = clean.map((m, idx) => ({
    index: idx,
    role: m.role,
    content: m.text,
    latencyMs: m.latencyMs,
    inWindow: historyEnabled && idx >= startIdx,
  }));

  const windowMessages = entries
    .filter((e) => e.inWindow)
    .map((e) => ({role: e.role, content: e.content}));

  const overflowMessages = clean.slice(0, startIdx);

  return {
    turnCount: Math.floor(clean.length / 2),
    windowSize,
    historyEnabled,
    messagesInPromptCount: windowMessages.length + 1,
    windowMessages,
    overflowMessages,
    entries,
  };
}

/**
 * Tier 2: Conversation summarization over messages evicted from the sliding window.
 */
export function summarizeOverflowTurns(overflowMessages: ChatMessage[], existingSummary = ''): string {
  if (overflowMessages.length === 0) return existingSummary.trim();
  const userPoints = overflowMessages
    .filter((m) => m.role === 'user')
    .map((m) => m.text.trim())
    .slice(-4);
  const assistantActions = overflowMessages
    .filter((m) => m.role === 'assistant')
    .map((m) => m.text.trim().split(/[.!?।]/)[0])
    .filter(Boolean)
    .slice(-3);

  const parts: string[] = [];
  if (existingSummary.trim()) parts.push(existingSummary.trim());
  if (userPoints.length > 0) parts.push(`User mentioned: ${userPoints.join(' | ')}`);
  if (assistantActions.length > 0) parts.push(`Assistant guided: ${assistantActions.join(' | ')}`);

  return parts.join(' ').slice(0, 600);
}

/**
 * Builds a short browser-derived context preview from recent saved conversations.
 * It is derived on demand, redacted again, and never written to a separate store.
 */
export function summarizeRecentSavedSessions(
  sessions: ConversationSession[],
  excludedSessionId?: string,
  maxUserTurns = 4,
): string {
  const limit = Math.max(0, Math.min(4, Math.floor(maxUserTurns)));
  if (limit === 0) return '';

  const recentMessages = sessions
    .filter((session) => session.id !== excludedSessionId)
    .flatMap((session) => session.messages)
    .filter((message) => message.role === 'user' && !message.error && message.text.trim())
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, limit)
    .reverse();

  const snippets: string[] = [];
  for (const message of recentMessages) {
    const snippet = detectSensitiveInput(message.text)
      .redactedText
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 180);
    if (snippet && !snippets.includes(snippet)) snippets.push(snippet);
  }

  return snippets.join(' | ').slice(0, 600);
}

/**
 * Tier 3: Automatic long-term user fact extractor from natural spoken utterances.
 */
export function extractUserFactsFromTurn(userText: string, existing: UserFact[]): UserFact[] {
  const next = [...existing];
  const now = Date.now();
  const upsert = (key: string, value: string) => {
    const cleanVal = value.trim();
    if (!cleanVal) return;
    const idx = next.findIndex((f) => f.key.toLowerCase() === key.toLowerCase());
    if (idx >= 0) {
      next[idx] = {...next[idx], value: cleanVal, updatedAt: now};
    } else {
      next.unshift({
        id: `fact-${now}-${Math.random().toString(36).slice(2, 6)}`,
        key,
        value: cleanVal,
        source: 'extracted',
        updatedAt: now,
      });
    }
  };

  const nameMatch = userText.match(/(?:my name is|mera naam(?: hai)?|i am|this is)\s+([A-Z][a-zA-Z]{2,20})\b/i);
  const nonNameLabels = new Set(['asking', 'beginner', 'calling', 'confused', 'facing', 'learning', 'new', 'reporting', 'scared', 'trying', 'worried']);
  if (nameMatch?.[1] && !nonNameLabels.has(nameMatch[1].toLowerCase())) {
    upsert('Caller Name', nameMatch[1]);
  }

  const cityMatch = userText.match(/(?:i live in|i am in|i'm in|i am from|i'm from|my city is)\s+(Mumbai|Delhi|Bengaluru|Bangalore|Hyderabad|Chennai|Pune|Kolkata|Jaipur|Gwalior|Lucknow|Noida|Gurugram)\b/i);
  if (cityMatch?.[1]) {
    upsert('City', cityMatch[1]);
  }

  const bankMatch = userText.match(/(?:my (?:primary )?(?:bank|upi app|payment app)(?: is|:)?|i use|i bank with|i pay (?:with|using)|with)\s+(SBI|HDFC|ICICI|Axis|Kotak|PNB|Canara|Bank of Baroda|PhonePe|Google Pay|Paytm|BHIM)\b/i);
  if (bankMatch?.[1]) {
    upsert('Primary Bank or App', bankMatch[1]);
  }

  const languageMatch = userText.match(/\b(?:(?:please\s+)?(?:always\s+)?(?:reply|respond|speak|talk|answer)(?:\s+to me)?\s+(?:in|using)|(?:i prefer|my preferred language is|i only understand))\s+(indian english|english(?:\s*\(in\))?|hindi|hinglish)\b/i);
  if (languageMatch?.[1]) {
    const language = languageMatch[1].toLowerCase();
    upsert('Language Preference', language.includes('hindi') ? 'Hindi' : language.includes('hinglish') ? 'Hinglish' : 'Indian English');
  } else if (/\b(hindi only|hindi me|hindi mein)\b/i.test(userText)) {
    upsert('Language Preference', 'Hindi');
  }

  if (/\b(?:i prefer|i like|please keep|keep your|always keep|always give me|give me)\b[^.!?]{0,50}\b(?:short|brief|concise)\b/i.test(userText)) {
    upsert('Response Style', 'Concise replies');
  } else if (/\b(?:i prefer|i like|please give|always give|always provide|keep your|i want)\b[^.!?]{0,50}\b(?:detailed|thorough|in-depth)\b/i.test(userText)) {
    upsert('Response Style', 'Detailed explanations');
  }

  if (
    /\b(?:i prefer|i like|please|always|usually|explain|show|walk me through)\b[^.!?]{0,50}\bstep[ -]by[ -]step\b/i.test(userText) ||
    /\bstep[ -]by[ -]step\s+(?:answers?|instructions?|explanations?)\b/i.test(userText)
  ) {
    upsert('Explanation Style', 'Step-by-step');
  } else if (/\b(?:i prefer|i like|please|always|usually|explain|keep|use)\b[^.!?]{0,50}\b(?:plain language|simple words|simple language|beginner-friendly|easy to understand)\b/i.test(userText)) {
    upsert('Explanation Style', 'Plain language');
  }

  return next.slice(0, 30);
}

/**
 *Tier 4: Permanent reference notes (seeded cleanly + full CRUD).
 */
export const DEFAULT_REFERENCE_NOTES: ReferenceNote[] = [
  {
    id: 'note-1930-checklist',
    title: 'Golden Hour 1930 Checklist',
    content: 'Keep UTR reference number, bank name, debited amount, exact timestamp, and suspect VPA ready before dialing 1930 or filing on cybercrime.gov.in.',
    pinned: true,
    updatedAt: Date.now(),
  },
  {
    id: 'note-never-share',
    title: 'Zero-Share Security Rule',
    content: 'No bank officer, RBI, NPCI, or police agency ever asks for OTP, UPI PIN, ATM PIN, CVV, or remote screen-share access to reverse or verify a payment.',
    pinned: true,
    updatedAt: Date.now(),
  },
];

export function loadUserFacts(): UserFact[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FACTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UserFact[]) : [];
  } catch {
    return [];
  }
}

export function saveUserFacts(facts: UserFact[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FACTS_KEY, JSON.stringify(facts.slice(0, 40)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadReferenceNotes(): ReferenceNote[] {
  if (typeof window === 'undefined') return DEFAULT_REFERENCE_NOTES;
  try {
    const raw = window.localStorage.getItem(NOTES_KEY);
    if (!raw) {
      window.localStorage.setItem(NOTES_KEY, JSON.stringify(DEFAULT_REFERENCE_NOTES));
      return DEFAULT_REFERENCE_NOTES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as ReferenceNote[]) : DEFAULT_REFERENCE_NOTES;
  } catch {
    return DEFAULT_REFERENCE_NOTES;
  }
}

export function saveReferenceNotes(notes: ReferenceNote[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearMemoryStores(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(FACTS_KEY);
  } catch {
    // Ignore
  }
}

export function buildMemoryContextString(params: {
  summary?: string;
  facts: UserFact[];
  notes: ReferenceNote[];
}): string {
  const sections: string[] = [];
  if (params.summary?.trim()) {
    sections.push(`Earlier conversation summary: ${params.summary.trim()}`);
  }
  if (params.facts.length > 0) {
    sections.push(
      `Known user facts: ${params.facts.map((f) => `${f.key}=${f.value}`).join('; ')}`,
    );
  }
  const pinnedNotes = params.notes.filter((n) => n.pinned);
  if (pinnedNotes.length > 0) {
    sections.push(
      `Pinned reference notes: ${pinnedNotes.map((n) => `${n.title}: ${n.content}`).join(' | ')}`,
    );
  }
  return sections.join('\n');
}

export function show_conversation(
  conversation: ChatMessage[],
  windowSize = 4,
  historyEnabled = true,
): string {
  const win = get_history_window(conversation, windowSize, historyEnabled);
  const header = `Turn ${win.turnCount} | History: ${historyEnabled ? 'ON' : 'OFF'} | Window: ${windowSize} turns | Messages in prompt: ${win.messagesInPromptCount} (incl. system)`;
  const lines = win.entries.map((e) => {
    const tag = e.inWindow ? '' : ' (outside window)';
    const lat = e.role === 'assistant' && e.latencyMs !== undefined ? ` (${e.latencyMs} ms)` : '';
    return `${e.role === 'user' ? 'You' : 'SurakshaVoice'}: ${e.content}${lat}${tag}`;
  });
  return `${header}\n---\n${lines.join('\n')}`;
}
