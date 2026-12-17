import assert from 'node:assert/strict';
import test from 'node:test';
import {
  _abbr,
  _acro,
  _date,
  _money,
  _time,
  int_to_words,
  normalise,
  ordinal_word,
  text_to_phonemes,
  year_to_words,
} from './textNormaliser';
import {voice_analysis} from './voiceUtils';

test('Session 3 canonical normalise() and G2P output match course test case', () => {
  const raw = 'Order #42 cost $9.99 on 12/3/2025. Dr. Smith from NASA called at 5pm.';
  const norm = normalise(raw);
  assert.equal(
    norm,
    'Order number forty two cost nine dollars and ninety nine cents on December third twenty twenty five. Doctor Smith from NASA called at five P-M.',
  );

  const g2p = text_to_phonemes(norm);
  const nasa = g2p.find((row) => row.word === 'NASA');
  assert.ok(nasa, 'Expected NASA token in G2P table');
  assert.equal(nasa.source, 'heuristic');
  assert.equal(nasa.phonemes, 'N AE S AE');

  const dictHit = g2p.find((row) => row.word === 'Order');
  assert.equal(dictHit?.source, 'dict');
  assert.equal(dictHit?.phonemes, 'AO R D ER');
});

test('Indian currency & helpline normaliser helpers work cleanly', () => {
  assert.equal(int_to_words(45000), 'forty five thousand');
  assert.equal(year_to_words(2026), 'twenty twenty six');
  assert.equal(ordinal_word(21), 'twenty first');
  assert.equal(_date('12/3/2025', '12', '3', '2025'), 'December third twenty twenty five');
  assert.equal(_money('₹45,000', '₹', '45,000'), 'forty five thousand rupees');
  assert.equal(_time('5:00pm', '5', '00', 'p'), "five o'clock PM");
  assert.equal(_abbr('Dr.'), 'Doctor');
  assert.equal(_acro('UPI'), 'U-P-I');
  assert.equal(_acro('NASA'), 'NASA');
});

test('Session 4 voice_analysis() flags markdown, lists, parentheses, and excess length', () => {
  const clean = voice_analysis('Call 1930 right away and keep your transaction number handy.');
  assert.equal(clean.voiceFriendly, true);
  assert.equal(clean.issues.length, 0);

  const noisy = voice_analysis(
    '1. **Check** your bank\n2. Call (1930) ' + 'word '.repeat(60),
  );
  assert.equal(noisy.voiceFriendly, false);
  assert.equal(noisy.hasMarkdown, true);
  assert.equal(noisy.hasLists, true);
  assert.equal(noisy.hasParentheses, true);
  assert.ok(noisy.issues.length >= 3);
});
