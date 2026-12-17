import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildMemoryContextString,
  extractUserFactsFromTurn,
  get_history_window,
  show_conversation,
  summarizeOverflowTurns,
  summarizeRecentSavedSessions,
} from './memoryStore';
import {
  buildRagDocument,
  chunkDocumentText,
  createSeedRagDocumentsSync,
  DEFAULT_RAG_GUIDES,
  loadRagDocuments,
  mergeDefaultRagDocuments,
  searchAndRerankRag,
} from './ragEngine';
import type {ChatMessage, ConversationSession, ReferenceNote} from '../types';

test('Chunking and hybrid RAG retrieval return relevant RBI/1930 citations', async () => {
  const chunks = chunkDocumentText(
    'Sentence one explains 1930 helpline reporting in India. '.repeat(12),
    180,
    40,
  );
  assert.ok(chunks.length >= 2);

  const customDoc = await buildRagDocument({
    id: 'test-doc',
    title: 'UPI Freeze SOP',
    rawText: 'Dial 1930 within sixty minutes of unauthorized UPI debit and share the twelve-digit UTR.',
    sourceType: 'paste',
    category: 'SOP',
    chunkSize: 200,
    overlap: 30,
  });

  const allDocs = [customDoc, ...createSeedRagDocumentsSync()];
  const hits = await searchAndRerankRag('How to report unauthorized UPI debit on 1930 with UTR?', allDocs, 3);
  assert.ok(hits.length >= 1);
  assert.ok(hits[0].combinedScore > 0.2);
});

test('banking FAQ RAG covers lost phones, pending UPI, safe reporting, and refreshes old seeds', async () => {
  const docs = createSeedRagDocumentsSync();
  const faq = docs.find((doc) => doc.id === 'builtin-indian-banking-faq');
  assert.ok(faq);
  assert.ok(faq.rawText.includes('MERA PHONE KHO GAYA'));
  assert.ok(faq.rawText.includes('do not promise a specific date'));

  const lostPhoneHits = await searchAndRerankRag(
    'Mera phone kho gaya, mobile chori ho gaya; how do I secure bank and UPI?',
    docs,
    4,
  );
  assert.ok(lostPhoneHits.some((hit) => /suspend the SIM|lost phone/i.test(hit.chunk.text)));

  const pendingHits = await searchAndRerankRag(
    'UPI payment pending, paisa kat gaya but receiver did not get it. What should I do?',
    docs,
    4,
  );
  assert.ok(pendingHits.some((hit) => /pending|transaction history/i.test(hit.chunk.text)));

  const oldRbiGuide = {
    ...docs.find((doc) => doc.id === 'builtin-rbi-zero-liability')!,
    rawText: 'outdated stored banking advice',
    chunks: [],
  };
  const customDoc = await buildRagDocument({
    id: 'my-bank-note',
    title: 'My bank note',
    rawText: 'Use only my bank app for account-specific settings.',
    sourceType: 'paste',
    category: 'Custom',
  });
  const merged = mergeDefaultRagDocuments([oldRbiGuide, customDoc]);
  assert.equal(
    merged.find((doc) => doc.id === 'builtin-rbi-zero-liability')?.rawText,
    DEFAULT_RAG_GUIDES.find((guide) => guide.id === 'builtin-rbi-zero-liability')?.rawText,
  );
  assert.ok(merged.some((doc) => doc.id === 'builtin-indian-banking-faq'));
  assert.ok(merged.some((doc) => doc.id === 'my-bank-note'));

  const storageKey = 'surakshavoice.rag.docs.v1';
  const storage = new Map<string, string>([[storageKey, JSON.stringify([oldRbiGuide, customDoc])]]);
  const originalWindowDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'window');
  Object.defineProperty(globalThis, 'window', {
    configurable: true,
    value: {
      localStorage: {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
      },
    } as unknown as Window,
  });
  try {
    const migrated = loadRagDocuments();
    assert.equal(
      migrated.find((doc) => doc.id === 'builtin-rbi-zero-liability')?.rawText,
      DEFAULT_RAG_GUIDES.find((guide) => guide.id === 'builtin-rbi-zero-liability')?.rawText,
    );
    assert.ok(migrated.some((doc) => doc.id === 'builtin-indian-banking-faq'));
    assert.ok(migrated.some((doc) => doc.id === 'my-bank-note'));

    const persisted = JSON.parse(storage.get(storageKey) ?? '[]') as Array<{id: string}>;
    assert.ok(persisted.some((doc) => doc.id === 'builtin-indian-banking-faq'));
    assert.ok(persisted.some((doc) => doc.id === 'my-bank-note'));
  } finally {
    if (originalWindowDescriptor) {
      Object.defineProperty(globalThis, 'window', originalWindowDescriptor);
    } else {
      Reflect.deleteProperty(globalThis, 'window');
    }
  }
});

test('4-Tier Memory handles sliding window, overflow summary, fact extraction, and notes', () => {
  const convo: ChatMessage[] = Array.from({length: 10}, (_, i) => ({
    id: `m-${i}`,
    role: i % 2 === 0 ? 'user' : 'assistant',
    text: i === 0 ? 'My name is Raghav and I live in Gwalior using SBI.' : `Turn message ${i}`,
    timestamp: Date.now() + i,
    latencyMs: i % 2 === 1 ? 420 : undefined,
  }));

  const win = get_history_window(convo, 3, true);
  assert.equal(win.turnCount, 5);
  assert.equal(win.windowMessages.length, 6);
  assert.equal(win.overflowMessages.length, 4);
  assert.equal(win.messagesInPromptCount, 7);

  const summary = summarizeOverflowTurns(win.overflowMessages);
  assert.ok(summary.includes('Raghav'));

  const facts = extractUserFactsFromTurn('My name is Aarav and I live in Pune with HDFC Bank.', []);
  assert.ok(facts.some((f) => f.key === 'Caller Name' && f.value === 'Aarav'));
  assert.ok(facts.some((f) => f.key === 'City' && f.value === 'Pune'));
  assert.ok(facts.some((f) => f.key === 'Primary Bank or App' && f.value === 'HDFC'));

  const notes: ReferenceNote[] = [
    {id: 'n1', title: 'Rule', content: 'Never share OTP.', pinned: true, updatedAt: 1},
  ];
  const ctx = buildMemoryContextString({summary, facts, notes});
  assert.ok(ctx.includes('Known user facts'));
  assert.ok(ctx.includes('Pinned reference notes'));

  const transcript = show_conversation(convo, 3, true);
  assert.ok(transcript.includes('(outside window)'));
});

test('local personalization learns explicit style preferences and safely previews recent saved chats', () => {
  const facts = extractUserFactsFromTurn(
    'I prefer Hindi, concise replies, and step-by-step explanations.',
    [],
  );
  assert.ok(facts.some((fact) => fact.key === 'Language Preference' && fact.value === 'Hindi'));
  assert.ok(facts.some((fact) => fact.key === 'Response Style' && fact.value === 'Concise replies'));
  assert.ok(facts.some((fact) => fact.key === 'Explanation Style' && fact.value === 'Step-by-step'));

  const incidentalMention = extractUserFactsFromTurn('What does Hinglish mean? I read about SBI.', []);
  assert.equal(incidentalMention.length, 0);

  const oldMessages: ChatMessage[] = [
    {id: 'old-user-1', role: 'user', text: 'My phone was stolen and I need safe UPI steps.', timestamp: 10},
    {id: 'old-user-2', role: 'user', text: 'My OTP is 123456; should I share it?', timestamp: 20},
  ];
  const sessions: ConversationSession[] = [
    {
      id: 'older-session',
      title: 'Phone safety',
      updatedAt: 20,
      language: 'en-IN',
      fraudDetected: false,
      messages: oldMessages,
    },
    {
      id: 'active-session',
      title: 'Current',
      updatedAt: 30,
      language: 'en-IN',
      fraudDetected: false,
      messages: [
        {id: 'active-user', role: 'user', text: 'Do not reuse this active message.', timestamp: 30},
      ],
    },
  ];
  const recent = summarizeRecentSavedSessions(sessions, 'active-session');
  assert.ok(recent.includes('My phone was stolen'));
  assert.ok(recent.includes('[REDACTED_OTP]'));
  assert.ok(!recent.includes('123456'));
  assert.ok(!recent.includes('active message'));
  assert.equal(summarizeRecentSavedSessions(sessions, 'active-session', 0), '');
});
