import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildMemoryContextString,
  extractUserFactsFromTurn,
  get_history_window,
  show_conversation,
  summarizeOverflowTurns,
} from './memoryStore';
import {
  buildRagDocument,
  chunkDocumentText,
  createSeedRagDocumentsSync,
  searchAndRerankRag,
} from './ragEngine';
import type {ChatMessage, ReferenceNote} from '../types';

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
