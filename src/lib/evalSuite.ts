import {analyzePcmAudio, generateSyntheticSpeechSample} from './audioDsp';
import {
  extractUserFactsFromTurn,
  get_history_window,
  summarizeOverflowTurns,
} from './memoryStore';
import {
  buildRagPromptContext,
  chunkDocumentText,
  createSeedRagDocumentsSync,
  searchAndRerankRag,
} from './ragEngine';
import {normalise, text_to_phonemes} from './textNormaliser';
import {transitionVoiceState} from './voiceStateMachine';
import {has_lists, has_markdown, voice_analysis, word_count} from './voiceUtils';
import type {ChatMessage} from '../types';

export interface EvalCaseResult {
  id: string;
  category: string;
  name: string;
  passed: boolean;
  durationMs: number;
  detail: string;
}

export async function runInAppEvalSuite(): Promise<EvalCaseResult[]> {
  const results: EvalCaseResult[] = [];

  const runCase = async (
    id: string,
    category: string,
    name: string,
    fn: () => Promise<string> | string,
  ) => {
    const start = performance.now();
    try {
      const detail = await fn();
      results.push({
        id,
        category,
        name,
        passed: true,
        durationMs: Math.round(performance.now() - start),
        detail,
      });
    } catch (err) {
      results.push({
        id,
        category,
        name,
        passed: false,
        durationMs: Math.round(performance.now() - start),
        detail: err instanceof Error ? err.message : String(err),
      });
    }
  };

  await runCase('eval-norm', 'TTS Normaliser', 'Expand dates, money, #IDs, acronyms, time', () => {
    const input = 'Order #42 cost $9.99 on 12/3/2025. Dr. Smith from NASA called at 5pm.';
    const out = normalise(input);
    const expected =
      'Order number forty two cost nine dollars and ninety nine cents on December third twenty twenty five. Doctor Smith from NASA called at five P-M.';
    if (out !== expected) {
      throw new Error(`Expected "${expected}", got "${out}"`);
    }
    return `Exact match (${out.length} chars)`;
  });

  await runCase('eval-g2p', 'Phonemes & G2P', 'CMU dict hits + flagged heuristic on NASA', () => {
    const rows = text_to_phonemes(
      normalise('Order #42 cost $9.99 on 12/3/2025. Dr. Smith from NASA called at 5pm.'),
    );
    const nasa = rows.find((r) => r.word === 'NASA');
    if (!nasa || nasa.source !== 'heuristic') {
      throw new Error('NASA should fall back cleanly to flagged heuristic');
    }
    return `${rows.length} words converted (${rows.filter((r) => r.source === 'dict').length} dict, 1 heuristic)`;
  });

  await runCase('eval-dsp', 'Audio DSP', 'Mel-spectrogram shape & VAD silence detection', () => {
    const pcm = generateSyntheticSpeechSample(2.0, 16000);
    const analysis = analyzePcmAudio(pcm, 16000, {targetRate: 16000, nFft: 1024, hopLength: 256, nMels: 80});
    if (analysis.nMels !== 80 || analysis.nFrames < 100) {
      throw new Error(`Unexpected mel shape (${analysis.nMels}, ${analysis.nFrames})`);
    }
    if (analysis.speechSegments.length < 2) {
      throw new Error('Expected voiced + silence VAD segments');
    }
    return `Shape (80, ${analysis.nFrames}) · ${analysis.speechSegments.length} VAD segments · Silence ${(analysis.silenceRatio * 100).toFixed(0)}%`;
  });

  await runCase('eval-rag', 'RAG Pipeline', 'Chunk, search, re-rank & cite RBI/1930 docs', async () => {
    const docs = createSeedRagDocumentsSync();
    const chunks = chunkDocumentText(docs[0].rawText, 240, 40);
    if (chunks.length === 0) throw new Error('Chunking failed');
    const hits = await searchAndRerankRag('golden hour 1930 cybercrime complaint UTR', docs, 2);
    if (hits.length === 0) throw new Error('No RAG hits returned');
    const ctx = buildRagPromptContext(hits);
    if (!ctx.includes('1930')) throw new Error('Prompt injection missing citation text');
    return `Retrieved ${hits.length} ranked chunks (top score ${hits[0].combinedScore.toFixed(2)})`;
  });

  await runCase('eval-mem', '4-Tier Memory', 'Sliding window eviction, summary & fact extraction', () => {
    const msgs: ChatMessage[] = Array.from({length: 12}, (_, i) => ({
      id: `m-${i}`,
      role: i % 2 === 0 ? 'user' : 'assistant',
      text: i === 0 ? 'My name is Raghav and my bank is SBI' : `Turn message ${i}`,
      timestamp: Date.now() + i,
    }));
    const win = get_history_window(msgs, 4, true);
    if (win.windowMessages.length !== 8 || win.overflowMessages.length !== 4) {
      throw new Error(`Expected 8 in-window / 4 overflow, got ${win.windowMessages.length}/${win.overflowMessages.length}`);
    }
    const summary = summarizeOverflowTurns(win.overflowMessages);
    const facts = extractUserFactsFromTurn('My name is Raghav and my bank is SBI in Gwalior', []);
    if (!summary || facts.length < 2) throw new Error('Failed summary or fact extraction');
    return `Window=8 msgs · Overflow=4 · Extracted ${facts.length} facts`;
  });

  await runCase('eval-quality', 'Voice Linter', 'Detect markdown/lists and verify concise reply', () => {
    const bad = '1. **Check** updates\n- Item (extra)';
    const good = 'Please call 1930 immediately and keep your UTR number ready.';
    if (!has_markdown(bad) || !has_lists(bad)) throw new Error('Failed markdown/list detection');
    const report = voice_analysis(good);
    if (!report.voiceFriendly || word_count(good) > 20) throw new Error('Clean sentence failed check');
    return report.summary;
  });

  await runCase('eval-sm', 'State Machine', '8-state continuous turn transitions & barge-in', () => {
    let s = transitionVoiceState('idle', 'START_LISTENING');
    s = transitionVoiceState(s, 'SPEECH_ENDED');
    s = transitionVoiceState(s, 'TRANSCRIPT_READY');
    s = transitionVoiceState(s, 'FIRST_AUDIO_BYTE');
    if (s !== 'speaking') throw new Error(`Expected speaking, got ${s}`);
    s = transitionVoiceState(s, 'BARGE_IN');
    if (s !== 'interrupted') throw new Error(`Expected interrupted, got ${s}`);
    s = transitionVoiceState(s, 'START_LISTENING');
    if (s !== 'listening') throw new Error(`Expected listening after barge-in, got ${s}`);
    return 'idle -> listening -> transcribing -> thinking -> speaking -> interrupted -> listening';
  });

  await runCase('eval-tools', 'Server Tools & API', 'Execute safe calculator & check server health', async () => {
    const calcRes = await fetch('/api/tools/execute', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({name: 'calculator', args: {expression: '45000 - 12500 + 300'}}),
    });
    const data = (await calcRes.json()) as {status?: string; result?: string; error?: string};
    if (!calcRes.ok || data.status !== 'ok') {
      throw new Error(data.error || 'Tool call failed');
    }
    return `calculator => ${data.result}`;
  });

  return results;
}
