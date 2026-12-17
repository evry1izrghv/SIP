import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BEGINNER_GUIDE_TOPICS,
  filterBeginnerGuideTopics,
  renderBeginnerGuideHtml,
  renderBeginnerGuideMarkdown,
} from './beginnerGuide.ts';
import {
  buildBeginnerGuidePdfDoc,
  buildFinalReportPdfDoc,
  toPdfSafeText,
} from './pdfExport.ts';

test('beginner guide covers core AI, RAG, API keys, parameters, and safety concepts', () => {
  assert.ok(BEGINNER_GUIDE_TOPICS.length >= 20);

  const requiredKeywords = [
    'rag',
    'api key',
    'temperature',
    'maxtokens',
    'stt',
    'tts',
    'mel-spectrogram',
    'barge-in',
    'historywindowturns',
    'two-step',
    'drive.file',
  ];

  const fullText = BEGINNER_GUIDE_TOPICS.map(
    (t) =>
      `${t.term} ${t.plainDefinition} ${t.analogy} ${t.howAppUsesIt} ${t.example} ${(t.parameters || [])
        .map((p) => `${p.name} ${p.rangeAndDefault} ${p.whatItDoes}`)
        .join(' ')}`,
  )
    .join(' ')
    .toLowerCase();

  for (const kw of requiredKeywords) {
    assert.ok(fullText.includes(kw), `Expected beginner guide to cover "${kw}"`);
  }

  for (const topic of BEGINNER_GUIDE_TOPICS) {
    assert.ok(topic.plainDefinition.length > 40);
    assert.ok(topic.analogy.length > 25);
    assert.ok(topic.howAppUsesIt.length > 35);
    assert.ok(topic.example.length > 25);
  }
});

test('filterBeginnerGuideTopics filters by query and category', () => {
  const ragMatches = filterBeginnerGuideTopics('RAG', 'All');
  assert.ok(ragMatches.length >= 1);
  assert.ok(ragMatches.some((t) => t.id === 'rag-retrieval-augmented-generation'));

  const tempMatches = filterBeginnerGuideTopics('temperature', 'LLM Brain & Prompts');
  assert.equal(tempMatches.length, 1);
  assert.equal(tempMatches[0].id, 'temperature-parameter');

  const none = filterBeginnerGuideTopics('xyznonexistentterm123', 'All');
  assert.equal(none.length, 0);
});

test('toPdfSafeText normalizes Indian Rupee symbols and Unicode punctuation cleanly', () => {
  const cleaned = toPdfSafeText('“Rs. 45,000” — ₹45,000 → 1930 · 2× faster');
  assert.ok(!cleaned.includes('₹'));
  assert.ok(!cleaned.includes('→'));
  assert.ok(!cleaned.includes('—'));
  assert.ok(cleaned.includes('Rs. 45,000'));
  assert.ok(cleaned.includes('->'));
});

test('buildBeginnerGuidePdfDoc and buildFinalReportPdfDoc generate valid multi-page PDFs', () => {
  const guidePdf = buildBeginnerGuidePdfDoc();
  const guideBytes = new Uint8Array(guidePdf.output('arraybuffer'));
  const guideHeader = new TextDecoder().decode(guideBytes.slice(0, 5));
  assert.equal(guideHeader, '%PDF-');
  assert.ok(guideBytes.byteLength > 10000);
  assert.ok(guidePdf.getNumberOfPages() >= 5);

  const reportPdf = buildFinalReportPdfDoc();
  const reportBytes = new Uint8Array(reportPdf.output('arraybuffer'));
  const reportHeader = new TextDecoder().decode(reportBytes.slice(0, 5));
  assert.equal(reportHeader, '%PDF-');
  assert.ok(reportBytes.byteLength > 8000);
  assert.ok(reportPdf.getNumberOfPages() >= 3);

  assert.ok(renderBeginnerGuideMarkdown().includes('Retrieval-Augmented Generation'));
  assert.ok(renderBeginnerGuideHtml().includes('API Keys'));
});
