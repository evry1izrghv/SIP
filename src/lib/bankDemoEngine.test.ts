import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cancelDemoPendingFreeze,
  createInitialBankDemoState,
  executeDemoFreeze,
  processBankDemoTurn,
  requestSimulatedFreeze,
} from './bankDemoEngine';

test('processBankDemoTurn enforces two-step confirmation before changing the local simulation', () => {
  const initial = createInitialBankDemoState('sbi', true);
  assert.equal(initial.accountStatus, 'ACTIVE');
  assert.equal(initial.pendingFreeze, false);

  // Step 1: User reports fraud / asks to block account
  const step1 = processBankDemoTurn(initial, 'Mere account se paise chale gaye, block my account');
  assert.equal(step1.actionTaken, 'pending_confirmation');
  assert.equal(step1.nextState.pendingFreeze, true);
  assert.equal(step1.nextState.accountStatus, 'ACTIVE');

  // Step 2: User confirms freeze
  const step2 = processBankDemoTurn(step1.nextState, 'Haan freeze karo');
  assert.equal(step2.actionTaken, 'frozen');
  assert.equal(step2.nextState.accountStatus, 'FROZEN');
  assert.equal(step2.nextState.upiStatus, 'BLOCKED');
  assert.equal(step2.nextState.pendingFreeze, false);
  assert.ok(step2.nextState.demoReferenceId?.startsWith('SIM-SV-'));
  assert.equal(step2.nextState.transactions[0].status, 'DISPUTED');
});

test('fraud guidance alone does not request a simulated account freeze', () => {
  const initial = createInitialBankDemoState('sbi', true);
  const outcome = processBankDemoTurn(initial, 'Someone sent me a fake QR scam link');

  assert.equal(outcome.actionTaken, 'none');
  assert.equal(outcome.nextState.pendingFreeze, false);
  assert.equal(outcome.nextState.accountStatus, 'ACTIVE');
});

test('requestSimulatedFreeze opens a confirmation step without changing the account status', () => {
  const initial = createInitialBankDemoState('hdfc', true);
  const pending = requestSimulatedFreeze(initial);

  assert.equal(pending.pendingFreeze, true);
  assert.equal(pending.accountStatus, 'ACTIVE');
  assert.equal(pending.upiStatus, 'ACTIVE');
  assert.equal(requestSimulatedFreeze(pending), pending);
});

test('processBankDemoTurn safely aborts pending freeze when user says cancel or nahi', () => {
  const initial = createInitialBankDemoState('hdfc', true);
  const step1 = processBankDemoTurn(initial, 'Freeze recent transactions');
  assert.equal(step1.nextState.pendingFreeze, true);

  const step2 = processBankDemoTurn(step1.nextState, 'Nahi cancel karo');
  assert.equal(step2.actionTaken, 'cancelled');
  assert.equal(step2.nextState.pendingFreeze, false);
  assert.equal(step2.nextState.accountStatus, 'ACTIVE');
  assert.equal(step2.nextState.upiStatus, 'ACTIVE');
});

test('processBankDemoTurn stays inactive when demo sandbox is turned off', () => {
  const disabled = createInitialBankDemoState('icici', false);
  const res = processBankDemoTurn(disabled, 'Block my account immediately');
  assert.equal(res.actionTaken, 'none');
  assert.equal(res.nextState.accountStatus, 'ACTIVE');
});

test('ambiguous wording cannot confirm a pending demo freeze', () => {
  const initial = createInitialBankDemoState('sbi', true);
  const pending = processBankDemoTurn(initial, 'Freeze recent transactions');

  for (const reply of ['Can you explain the word freeze?', 'Yes, call 1930 instead', 'I have a question']) {
    const outcome = processBankDemoTurn(pending.nextState, reply);
    assert.equal(outcome.actionTaken, 'pending_confirmation', reply);
    assert.equal(outcome.nextState.accountStatus, 'ACTIVE');
    assert.equal(outcome.nextState.pendingFreeze, true);
  }
});

test('simulated freeze/cancel helpers require a pending request and an enabled sandbox', () => {
  const initial = createInitialBankDemoState('hdfc', true);
  assert.equal(executeDemoFreeze(initial), initial);
  assert.equal(cancelDemoPendingFreeze(initial), initial);

  const pending = processBankDemoTurn(initial, 'Freeze recent transactions').nextState;
  const disabledPending = {...pending, enabled: false};
  assert.equal(executeDemoFreeze(disabledPending), disabledPending);
});
