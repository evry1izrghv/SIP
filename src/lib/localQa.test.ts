import assert from 'node:assert/strict';
import test from 'node:test';
import {DEFAULT_LOCAL_QA, findLocalQaEntry, localNoAnswerReply} from './localQa';

test('offline saved answers recognize greetings, Hindi/Hinglish fraud questions, and QR scams', () => {
  assert.equal(findLocalQaEntry('Hey', DEFAULT_LOCAL_QA)?.id, 'builtin-greeting');
  assert.equal(
    findLocalQaEntry('Mere UPI se paise kat gaye, ab kya karun?', DEFAULT_LOCAL_QA)?.id,
    'builtin-upi-fraud',
  );
  assert.equal(findLocalQaEntry('Can I scan a QR to receive money?', DEFAULT_LOCAL_QA)?.id, 'builtin-qr-scam');
  assert.equal(findLocalQaEntry('Kya OTP kisine manga?', DEFAULT_LOCAL_QA)?.id, 'builtin-otp-pin');
});

test('offline matcher answers seeded demos and explains a one-word UPI query', () => {
  assert.equal(findLocalQaEntry('Block my account', DEFAULT_LOCAL_QA)?.id, 'builtin-demo-bank');
  assert.equal(findLocalQaEntry('What is SurakshaVoice?', DEFAULT_LOCAL_QA)?.id, 'builtin-about');
  assert.equal(findLocalQaEntry('UPI', DEFAULT_LOCAL_QA)?.id, 'builtin-upi-basics');
  assert.equal(findLocalQaEntry('something unrelated', DEFAULT_LOCAL_QA), null);
});

test('custom question and aliases can be matched locally and no-match guidance is provided', () => {
  const custom = {
    id: 'custom-test',
    question: 'Where is the exhibition demo saved?',
    answer: 'It is saved on this device.',
    aliases: ['show demo location', 'exhibition app location'],
  };
  assert.equal(findLocalQaEntry('show demo location', [custom])?.answer, custom.answer);
  assert.match(localNoAnswerReply('hinglish'), /Settings > Offline Q&A/);
  assert.match(localNoAnswerReply('en-IN'), /Settings/);
  assert.match(localNoAnswerReply('hi-IN'), /1930/);
});
