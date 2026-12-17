import {BookmarkPlus, Brain, Download, MessageSquare, Pin, Plus, Search, Trash2} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  get_history_window,
  show_conversation,
  summarizeOverflowTurns,
} from '../lib/memoryStore';
import type {
  ChatMessage,
  ConversationSession,
  ReferenceNote,
  UserFact,
} from '../types';

interface HistoryViewProps {
  sessions: ConversationSession[];
  activeMessages: ChatMessage[];
  historyWindowTurns: number;
  userFacts: UserFact[];
  referenceNotes: ReferenceNote[];
  saveHistoryLocally: boolean;
  recentSavedContext: string;
  personalizationMemoryEnabled: boolean;
  onResumeSession: (session: ConversationSession) => void;
  onDeleteSession: (sessionId: string) => void;
  onClearAll: () => void;
  onUpdateFacts: (facts: UserFact[]) => void;
  onUpdateNotes: (notes: ReferenceNote[]) => void;
  onGoToAssistant: () => void;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatLanguage(lang: ConversationSession['language']): string {
  if (lang === 'hi-IN') return 'Hindi';
  if (lang === 'en-IN') return 'English (IN)';
  return 'Hinglish';
}

export function HistoryView({
  sessions,
  activeMessages,
  historyWindowTurns,
  userFacts,
  referenceNotes,
  saveHistoryLocally,
  recentSavedContext,
  personalizationMemoryEnabled,
  onResumeSession,
  onDeleteSession,
  onClearAll,
  onUpdateFacts,
  onUpdateNotes,
  onGoToAssistant,
}: HistoryViewProps) {
  const [subTab, setSubTab] = useState<'conversations' | 'memory'>('conversations');
  const [query, setQuery] = useState('');
  const [factKey, setFactKey] = useState('');
  const [factVal, setFactVal] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.messages.some((m) => m.text.toLowerCase().includes(q)),
    );
  }, [query, sessions]);

  const windowAnalysis = useMemo(
    () => get_history_window(activeMessages, historyWindowTurns, historyWindowTurns > 0),
    [activeMessages, historyWindowTurns],
  );

  const overflowSummary = useMemo(
    () => summarizeOverflowTurns(windowAnalysis.overflowMessages),
    [windowAnalysis.overflowMessages],
  );

  const formattedTranscript = useMemo(
    () => show_conversation(activeMessages, historyWindowTurns, historyWindowTurns > 0),
    [activeMessages, historyWindowTurns],
  );

  const handleExport = (session: ConversationSession) => {
    const content = session.messages
      .map((m) => `[${formatDate(m.timestamp)}] ${m.role === 'user' ? 'You' : 'SurakshaVoice'}: ${m.text}`)
      .join('\n\n');
    const blob = new Blob([content], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `surakshavoice-${session.id.slice(0, 8)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleAddFact = () => {
    if (!factKey.trim() || !factVal.trim()) return;
    const item: UserFact = {
      id: `fact-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      key: factKey.trim(),
      value: factVal.trim(),
      source: 'manual',
      updatedAt: Date.now(),
    };
    onUpdateFacts([item, ...userFacts]);
    setFactKey('');
    setFactVal('');
  };

  const handleAddNote = () => {
    if (!noteTitle.trim() || !noteContent.trim()) return;
    const item: ReferenceNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: noteTitle.trim(),
      content: noteContent.trim(),
      pinned: true,
      updatedAt: Date.now(),
    };
    onUpdateNotes([item, ...referenceNotes]);
    setNoteTitle('');
    setNoteContent('');
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 pt-5 pb-24 md:py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            History &amp; 4-Tier Memory
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Inspect saved conversations, sliding-window turns, overflow summaries, user facts, and reference notes.
          </p>
        </div>

        <div className="inline-flex rounded-2xl border border-white/80 glass-surface p-1">
          <button
            type="button"
            onClick={() => setSubTab('conversations')}
            className={`min-h-[40px] rounded-xl px-4 py-1.5 text-xs font-medium transition-colors ${
              subTab === 'conversations' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Conversations ({sessions.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('memory')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-medium transition-colors ${
              subTab === 'memory' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Brain className="h-3.5 w-3.5" aria-hidden="true" />
            <span>4-Tier Memory</span>
          </button>
        </div>
      </div>

      {subTab === 'conversations' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {sessions.length > 0 && (
              <div className="relative flex-1 min-w-[240px]">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <label htmlFor="history-search" className="sr-only">
                  Search saved conversations
                </label>
                <input
                  id="history-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search past questions or fraud guidance…"
                  className="min-h-[44px] w-full rounded-2xl border border-slate-200 bg-white/90 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>
            )}

            {sessions.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 whitespace-nowrap"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Clear all history</span>
              </button>
            )}
          </div>

          {!saveHistoryLocally && (
            <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 text-sm text-slate-700">
              Local history saving is currently turned off in Settings. New conversations stay in memory until refresh.
            </div>
          )}

          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="rounded-3xl border border-slate-200/80 glass-surface p-8 text-center">
                <MessageSquare className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
                <h2 className="mt-3 font-display text-base font-semibold text-slate-900">
                  {sessions.length === 0 ? 'No saved conversations yet' : 'No matching conversations'}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {sessions.length === 0
                    ? 'Start speaking or typing with SurakshaVoice and your sessions will appear here.'
                    : 'Try a different search term or clear your filter.'}
                </p>
                <button
                  type="button"
                  onClick={onGoToAssistant}
                  className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                  Open Voice Assistant
                </button>
              </div>
            ) : (
              filtered.map((session) => (
                <article
                  key={session.id}
                  className="rounded-2xl border border-slate-200/80 glass-surface p-4 sm:p-5 transition-colors hover:border-slate-300"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onResumeSession(session)}
                        className="text-left font-display text-base font-semibold text-slate-900 hover:text-blue-700 rounded-sm"
                      >
                        {session.title}
                      </button>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="tabular-nums">{formatDate(session.updatedAt)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{session.messages.length} messages</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatLanguage(session.language)}</span>
                        {session.fraudDetected && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-rose-700">1930 fraud guidance</span>
                          </>
                        )}
                      </div>

                      {session.messages.length > 0 && (
                        <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                          {session.messages[session.messages.length - 1].text}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onResumeSession(session)}
                        className="min-h-[44px] rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExport(session)}
                        aria-label={`Export conversation "${session.title}"`}
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSession(session.id)}
                        aria-label={`Delete conversation "${session.title}"`}
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Tier 1 + Tier 2: Sliding Window & Overflow Summary */}
          <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Tier 1 &amp; 2 · Sliding Window &amp; Overflow Summary
                </h2>
                <p className="text-xs text-slate-600">
                  Turn {windowAnalysis.turnCount} · Window: {windowAnalysis.windowSize} turn pairs · Prompt messages:{' '}
                  {windowAnalysis.messagesInPromptCount} (incl. system)
                </p>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {windowAnalysis.overflowMessages.length} overflow messages summarized
              </span>
            </div>

            {overflowSummary && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
                <div className="font-semibold">Tier 2 Rolling Summary (evicted turns):</div>
                <p className="mt-1 leading-relaxed">{overflowSummary}</p>
              </div>
            )}

            {activeMessages.length === 0 ? (
              <p className="text-xs text-slate-500">
                No turns in the current active session yet. Start talking or open a saved session to inspect{' '}
                <code className="font-mono">get_history_window()</code> and <code className="font-mono">show_conversation()</code>.
              </p>
            ) : (
              <div className="space-y-2">
                {windowAnalysis.entries.map((entry) => (
                  <div
                    key={`${entry.index}-${entry.role}`}
                    className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                      entry.inWindow
                        ? 'border-blue-200 bg-white/90 text-slate-800'
                        : 'border-slate-200 bg-slate-100/70 text-slate-500 line-through'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="font-semibold uppercase">
                        {entry.role === 'user' ? 'You' : 'Assistant'}
                      </span>
                      <span>
                        {entry.inWindow ? 'in window' : 'outside window'}
                        {entry.latencyMs !== undefined ? ` · ${entry.latencyMs} ms` : ''}
                      </span>
                    </div>
                    <p className="mt-1">{entry.content}</p>
                  </div>
                ))}
                <details className="pt-2">
                  <summary className="cursor-pointer text-xs font-medium text-blue-700">
                    View raw show_conversation() output
                  </summary>
                  <pre className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] text-slate-700">
                    {formattedTranscript}
                  </pre>
                </details>
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Tier 3: Long-term user personalization memory */}
            <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900">
                    Tier 3 · Local Personalization Memory
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Learns explicit preferences and stable details, stores them in this browser, and includes them with AI requests while enabled. They are not used to train or fine-tune a model; review or remove them below.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateFacts([])}
                  disabled={userFacts.length === 0}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 text-xs font-medium text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear learned facts</span>
                </button>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50/60 px-3.5 py-3 text-xs">
                <div className="font-medium text-slate-800">Recent saved-chat context</div>
                <p className="mt-1 break-words leading-relaxed text-slate-600">
                  {!personalizationMemoryEnabled
                    ? 'Local personalization is off; saved context and learned facts are not included in new AI requests.'
                    : !saveHistoryLocally
                      ? 'Conversation history saving is off, so there are no previous chat topics to reuse.'
                      : recentSavedContext || 'No previous saved-chat context yet.'}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                <input
                  type="text"
                  value={factKey}
                  onChange={(e) => setFactKey(e.target.value)}
                  placeholder="Key (e.g. Primary Bank)"
                  aria-label="Fact key"
                  className="sm:col-span-2 min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                <input
                  type="text"
                  value={factVal}
                  onChange={(e) => setFactVal(e.target.value)}
                  placeholder="Value (e.g. HDFC Bank)"
                  aria-label="Fact value"
                  className="sm:col-span-2 min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddFact}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl bg-slate-900 px-3 text-xs font-medium text-white hover:bg-blue-700"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>

              <div className="space-y-2">
                {userFacts.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No learned facts yet. Try “I prefer Hindi and concise, step-by-step replies.” You can review and remove saved facts here.
                  </p>
                ) : (
                  userFacts.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-900">{f.key}:</span>{' '}
                        <span className="text-slate-700">{f.value}</span>
                        <span className="ml-2 font-mono text-[10px] text-slate-400">({f.source})</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onUpdateFacts(userFacts.filter((item) => item.id !== f.id))}
                        aria-label={`Delete fact ${f.key}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Tier 4: Permanent Reference Notes */}
            <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Tier 4 · Permanent Reference Notes
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Pinned rules and personal safety reminders injected into every voice prompt.
                </p>
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note title (e.g. Family Emergency Contact)"
                  aria-label="Reference note title"
                  className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder="Content injected into prompt when pinned…"
                    aria-label="Reference note content"
                    className="flex-1 min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddNote}
                    className="inline-flex min-h-[42px] items-center gap-1 rounded-xl bg-slate-900 px-3 text-xs font-medium text-white hover:bg-blue-700"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {referenceNotes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">{n.title}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateNotes(
                              referenceNotes.map((item) =>
                                item.id === n.id ? {...item, pinned: !item.pinned} : item,
                              ),
                            )
                          }
                          aria-label={n.pinned ? `Unpin ${n.title}` : `Pin ${n.title}`}
                          className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                            n.pinned
                              ? 'bg-blue-50 text-blue-700'
                              : 'text-slate-400 hover:bg-slate-100'
                          }`}
                        >
                          <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateNotes(referenceNotes.filter((item) => item.id !== n.id))
                          }
                          aria-label={`Delete note ${n.title}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{n.content}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
