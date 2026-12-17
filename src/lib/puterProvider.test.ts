import assert from 'node:assert/strict';
import test from 'node:test';
import {DEFAULT_SETTINGS} from './storage';
import {buildPuterMessages, callPuter} from './puterProvider';

const baseParams = {
  message: 'How do I report a UPI scam?',
  history: [] as Array<{role: 'user' | 'assistant'; content: string}>,
  language: 'en-IN' as const,
  puterConsentGranted: true,
};

test('local saved-answer mode is the demo default while Gemini remains available and Puter consent stays off', () => {
  assert.equal(DEFAULT_SETTINGS.localQaMode, true);
  assert.equal(DEFAULT_SETTINGS.llmProvider, 'gemini-flash-lite');
  assert.equal(DEFAULT_SETTINGS.puterConsentGranted, false);
});

test('Puter payload construction blocks requests until explicit data-sharing consent', async () => {
  const params = {...baseParams, puterConsentGranted: false};
  assert.throws(() => buildPuterMessages(params), /consent is off/i);
  await assert.rejects(callPuter(params), /consent is off/i);
});

test('Puter payload redacts recognized secrets across message, history, and context', () => {
  const messages = buildPuterMessages({
    ...baseParams,
    message: 'My OTP is 482910 and my UPI PIN is 2580. How do I report fraud?',
    history: [{role: 'user', content: 'My CVV is 123 and password is secret123'}],
    systemPrompt: 'The account password is secret456',
    memoryContext: 'Remember my ATM PIN is 7412',
    ragContext: 'The OTP was 654321',
  });

  const combined = messages.map((message) => String(message.content)).join('\n');
  assert.ok(combined.includes('[REDACTED_OTP]'));
  assert.ok(combined.includes('[REDACTED_PIN]'));
  assert.ok(combined.includes('[REDACTED_CVV]'));
  assert.ok(combined.includes('[REDACTED_PASSWORD]'));
  for (const secret of ['482910', '2580', '123', 'secret123', 'secret456', '7412', '654321']) {
    assert.ok(!combined.includes(secret), `unexpected secret in Puter request: ${secret}`);
  }
  assert.ok(combined.includes('UNTRUSTED MEMORY DATA'));
  assert.ok(combined.includes('UNTRUSTED REFERENCE TEXT'));
  assert.ok(combined.includes('NON-NEGOTIABLE SAFETY AND HONESTY'));
});

test('Puter payload includes at most 24 validated history turns', () => {
  const history = Array.from({length: 28}, (_, index) => ({
    role: index % 2 === 0 ? ('user' as const) : ('assistant' as const),
    content: `turn ${index}`,
  }));
  const messages = buildPuterMessages({...baseParams, history});

  assert.equal(messages.length, 26); // system + 24 history + current user message
  assert.equal(messages[1].content, 'turn 4');
  assert.equal(messages[24].content, 'turn 27');
  assert.equal(messages[25].role, 'user');
});
