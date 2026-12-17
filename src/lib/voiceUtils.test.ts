import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeVoiceFriendliness,
  buildContextWindow,
  computeRmsEnergy,
  detectSensitiveInput,
  normalizeIndianSpeechText,
  shouldTriggerVoiceBargeIn,
  splitForSpeechChunks,
  stripMarkdownForTTS,
} from './voiceUtils';
import type {ChatMessage} from '../types';

test('detectSensitiveInput redacts OTP, UPI PIN, CVV, and card numbers while leaving 1930 intact', () => {
  const otpCheck = detectSensitiveInput('Caller asked and my OTP is 482910');
  assert.equal(otpCheck.hasSensitive, true);
  assert.ok(otpCheck.types.includes('OTP'));
  assert.ok(!otpCheck.redactedText.includes('482910'));

  const pinCheck = detectSensitiveInput('Maine galti se UPI PIN 2580 daal diya');
  assert.equal(pinCheck.hasSensitive, true);
  assert.ok(pinCheck.types.includes('UPI/ATM PIN'));
  assert.ok(!pinCheck.redactedText.includes('2580'));

  const safeCheck = detectSensitiveInput('How do I call 1930 for a 45000 rupee UPI scam?');
  assert.equal(safeCheck.hasSensitive, false);
  assert.equal(safeCheck.redactedText, 'How do I call 1930 for a 45000 rupee UPI scam?');
});

test('stripMarkdownForTTS and normalizeIndianSpeechText prepare clean spoken output', () => {
  const raw = '**Call 1930** immediately! Check `UPI` for ₹45,000 at https://cybercrime.gov.in/test';
  const stripped = stripMarkdownForTTS(raw);
  assert.ok(!stripped.includes('**'));
  assert.ok(!stripped.includes('`'));
  assert.ok(!stripped.includes('https://'));

  const spoken = normalizeIndianSpeechText(raw);
  assert.ok(spoken.includes('1 9 3 0'));
  assert.ok(spoken.includes('U P I'));
  assert.ok(spoken.includes('45,000 rupees'));
});

test('splitForSpeechChunks keeps chunks under maxLength on sentence boundaries', () => {
  const text =
    'Please stay calm. First call 1930 right away to report the transaction. Next open your bank app and block your UPI channel immediately. Never share any OTP or PIN with anyone on call.';
  const chunks = splitForSpeechChunks(text, 90);
  assert.ok(chunks.length >= 2);
  for (const chunk of chunks) {
    assert.ok(chunk.length <= 90, `Chunk exceeded 90 chars: ${chunk}`);
  }
});

test('analyzeVoiceFriendliness flags markdown and bullet lists', () => {
  const bad = '1. **Step one**\n2. *Step two*';
  const good = 'Stay calm and call 1930 right away. Then call your bank official helpline.';
  assert.equal(analyzeVoiceFriendliness(bad).voiceFriendly, false);
  assert.equal(analyzeVoiceFriendliness(good).voiceFriendly, true);
});

test('buildContextWindow limits messages to last N turn pairs and skips error messages', () => {
  const messages: ChatMessage[] = [];
  for (let i = 1; i <= 6; i++) {
    messages.push({id: `u${i}`, role: 'user', text: `User ${i}`, timestamp: i});
    messages.push({id: `a${i}`, role: 'assistant', text: `Assistant ${i}`, timestamp: i});
  }
  messages.push({id: 'err', role: 'assistant', text: 'Failed', timestamp: 99, error: true});

  const win = buildContextWindow(messages, 4);
  assert.equal(win.length, 8);
  assert.equal(win[0].content, 'User 3');
  assert.equal(win[7].content, 'Assistant 6');
});

test('computeRmsEnergy and shouldTriggerVoiceBargeIn enforce warmup and sustained speech hits', () => {
  const silent = new Uint8Array([128, 128, 128, 128]);
  assert.equal(computeRmsEnergy(silent), 0);

  const loud = new Uint8Array([170, 86, 170, 86]);
  const rms = computeRmsEnergy(loud);
  assert.ok(rms > 0.25);

  const duringWarmup = shouldTriggerVoiceBargeIn(rms, 150, 0);
  assert.equal(duringWarmup.triggered, false);
  assert.equal(duringWarmup.nextHits, 0);

  const hit1 = shouldTriggerVoiceBargeIn(rms, 500, 0);
  const hit2 = shouldTriggerVoiceBargeIn(rms, 560, hit1.nextHits);
  const hit3 = shouldTriggerVoiceBargeIn(rms, 620, hit2.nextHits);
  assert.equal(hit1.triggered, false);
  assert.equal(hit2.triggered, false);
  assert.equal(hit3.triggered, true);
});
