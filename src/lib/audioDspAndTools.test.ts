import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analyzePcmAudio,
  generateSyntheticSpeechSample,
  resamplePcm,
} from './audioDsp';
import {evaluateSafeMathExpression, executeServerTool} from '../../server/toolRegistry';
import {describeVoiceState, transitionVoiceState} from './voiceStateMachine';

test('Audio DSP produces 80-band Mel spectrogram and detects speech/silence VAD segments', () => {
  const raw = generateSyntheticSpeechSample(2.4, 24000);
  const resampled = resamplePcm(raw, 24000, 16000);
  assert.ok(Math.abs(resampled.length - 38400) < 10);

  const analysis = analyzePcmAudio(raw, 24000, {
    targetRate: 16000,
    nFft: 1024,
    hopLength: 256,
    nMels: 80,
  });

  assert.equal(analysis.nMels, 80);
  assert.equal(analysis.melSpectrogramDb.length, 80);
  assert.ok(analysis.nFrames > 100);
  assert.ok(analysis.speechSegments.some((s) => s.isSpeech));
  assert.ok(analysis.speechSegments.some((s) => !s.isSpeech));
});

test('8-state voice machine handles cascade and barge-in transitions deterministically', () => {
  let state = transitionVoiceState('idle', 'START_LISTENING');
  assert.equal(state, 'listening');
  state = transitionVoiceState(state, 'TRANSCRIPT_READY');
  assert.equal(state, 'thinking');
  state = transitionVoiceState(state, 'FIRST_AUDIO_BYTE');
  assert.equal(state, 'speaking');
  state = transitionVoiceState(state, 'BARGE_IN');
  assert.equal(state, 'interrupted');
  assert.equal(describeVoiceState(state).isBusy, true);
  state = transitionVoiceState(state, 'START_LISTENING');
  assert.equal(state, 'listening');
});

test('Safe math evaluator & server tool registry validate inputs without eval()', async () => {
  assert.equal(evaluateSafeMathExpression('(45000 - 12500) / 2'), 16250);
  assert.throws(() => evaluateSafeMathExpression('process.exit(1)'));

  const calcTrace = await executeServerTool('calculator', {expression: '1930 + 70'});
  assert.equal(calcTrace.status, 'ok');
  assert.ok(calcTrace.result.includes('2000'));

  const missingArg = await executeServerTool('get_weather', {city: ''});
  assert.equal(missingArg.status, 'error');

  const upiTrace = await executeServerTool('lookup_upi_safety_protocol', {
    category: 'digital_arrest',
  });
  assert.equal(upiTrace.status, 'ok');
  assert.ok(upiTrace.result.includes('1930'));

  const lostPhone = await executeServerTool('lookup_upi_safety_protocol', {
    category: 'lost_phone',
  });
  assert.equal(lostPhone.status, 'ok');
  assert.ok(lostPhone.result.includes('suspend the SIM'));

  const pendingUpi = await executeServerTool('lookup_upi_safety_protocol', {
    category: 'pending_upi',
  });
  assert.equal(pendingUpi.status, 'ok');
  assert.ok(pendingUpi.result.includes('Avoid paying again'));

  const fraudGuidance = await executeServerTool('lookup_upi_safety_protocol', {
    category: 'unauthorized_upi',
  });
  assert.equal(fraudGuidance.status, 'ok');
  assert.ok(fraudGuidance.result.includes('Call 1930 promptly'));
  assert.ok(!fraudGuidance.result.includes('first 60 minutes'));
});
