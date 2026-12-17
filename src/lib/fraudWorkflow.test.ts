import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assessFraudIntent,
  buildIncidentBrief,
  getDeterministicGuidance,
  INDIAN_BANKS_AND_APPS,
} from './fraudWorkflow';

test('assessFraudIntent detects Hindi, Hinglish, and English fraud scenarios accurately', () => {
  assert.deepEqual(
    assessFraudIntent('Mere account se paise chale gaye UPI se, block karo').category,
    'unauthorized_upi',
  );
  assert.equal(
    assessFraudIntent('Mere account se anjaan UPI debit ho gaya, kya karoon?').category,
    'unauthorized_upi',
  );
  assert.equal(
    assessFraudIntent('Someone asked me to install AnyDesk for KYC').category,
    'remote_access_scam',
  );
  assert.equal(
    assessFraudIntent('CBI officer on video call saying digital arrest').category,
    'digital_arrest',
  );
  assert.equal(
    assessFraudIntent('He sent a QR code to receive money on OLX').category,
    'qr_collect_scam',
  );
  assert.equal(assessFraudIntent('What is the weather in Jaipur today?').isFraud, false);
});

test('getDeterministicGuidance includes 1930, cybercrime.gov.in, and honest capability disclosure', () => {
  const guidance = getDeterministicGuidance('unauthorized_upi', 'en-IN');
  assert.ok(guidance.immediateSteps.some((s) => s.includes('1930')));
  assert.ok(guidance.officialChannels.some((c) => c.value === '1930'));
  assert.ok(guidance.officialChannels.some((c) => c.value === 'cybercrime.gov.in'));
  assert.ok(guidance.whatWeCannotDo.includes('cannot freeze'));
});

test('buildIncidentBrief never invents fake ticket IDs or balances', () => {
  const brief = buildIncidentBrief({
    category: 'unauthorized_upi',
    institutionName: 'SBI',
    approximateAmount: '₹12,000',
    incidentTime: '10 minutes ago',
    utrOrRef: '',
    screenShareUsed: false,
    sharedCredential: false,
  });
  assert.ok(brief.includes('SBI'));
  assert.ok(brief.includes('₹12,000'));
  assert.ok(brief.includes('1930'));
  assert.ok(!/SV-\d{4}-\d+/i.test(brief));
});

test('INDIAN_BANKS_AND_APPS contains verified real Indian banks and UPI entry', () => {
  assert.ok(INDIAN_BANKS_AND_APPS.some((b) => b.id === 'sbi' && b.tollFree.includes('1800')));
  assert.ok(INDIAN_BANKS_AND_APPS.some((b) => b.id === 'hdfc'));
  assert.ok(INDIAN_BANKS_AND_APPS.some((b) => b.id === 'upi_apps'));
});
