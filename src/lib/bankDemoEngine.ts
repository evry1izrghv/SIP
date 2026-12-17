import type {DemoBankId, DemoBankState, DemoTransaction} from '../types';

export interface DemoBankProfile {
  id: DemoBankId;
  bankName: string;
  shortCode: string;
  accountMask: string;
  transactions: DemoTransaction[];
}

export const DEMO_BANK_PROFILES: Record<DemoBankId, DemoBankProfile> = {
  sbi: {
    id: 'sbi',
    bankName: 'State Bank of India',
    shortCode: 'SBI',
    accountMask: 'XXXX 8921',
    transactions: [
      {
        id: 'txn-sbi-1',
        merchantOrVpa: 'helpdesk.verify98@payupi',
        amount: 45000,
        timeLabel: '4 mins ago',
        channel: 'UPI',
        suspicious: true,
        status: 'COMPLETED',
      },
      {
        id: 'txn-sbi-2',
        merchantOrVpa: 'Metro Milk & Grocery',
        amount: 340,
        timeLabel: 'Yesterday',
        channel: 'UPI',
        suspicious: false,
        status: 'COMPLETED',
      },
    ],
  },
  hdfc: {
    id: 'hdfc',
    bankName: 'HDFC Bank',
    shortCode: 'HDFC',
    accountMask: 'XXXX 4109',
    transactions: [
      {
        id: 'txn-hdfc-1',
        merchantOrVpa: 'kyc.refund77@okicici',
        amount: 28500,
        timeLabel: '6 mins ago',
        channel: 'UPI',
        suspicious: true,
        status: 'COMPLETED',
      },
      {
        id: 'txn-hdfc-2',
        merchantOrVpa: 'Indian Oil Fuel Pump',
        amount: 1200,
        timeLabel: 'Yesterday',
        channel: 'UPI',
        suspicious: false,
        status: 'COMPLETED',
      },
    ],
  },
  icici: {
    id: 'icici',
    bankName: 'ICICI Bank',
    shortCode: 'ICICI',
    accountMask: 'XXXX 6732',
    transactions: [
      {
        id: 'txn-icici-1',
        merchantOrVpa: 'parcel.customs19@ybl',
        amount: 19990,
        timeLabel: '9 mins ago',
        channel: 'UPI',
        suspicious: true,
        status: 'COMPLETED',
      },
      {
        id: 'txn-icici-2',
        merchantOrVpa: 'JioMart Digital',
        amount: 650,
        timeLabel: '2 days ago',
        channel: 'UPI',
        suspicious: false,
        status: 'COMPLETED',
      },
    ],
  },
  suraksha: {
    id: 'suraksha',
    bankName: 'Suraksha Voice of UPI',
    shortCode: 'UPI',
    accountMask: 'XXXX 5510',
    transactions: [
      {
        id: 'txn-upi-1',
        merchantOrVpa: 'reward.cashback@payupi',
        amount: 32000,
        timeLabel: '3 mins ago',
        channel: 'UPI',
        suspicious: true,
        status: 'COMPLETED',
      },
      {
        id: 'txn-upi-2',
        merchantOrVpa: 'Sharma Medical Store',
        amount: 480,
        timeLabel: 'Yesterday',
        channel: 'UPI',
        suspicious: false,
        status: 'COMPLETED',
      },
    ],
  },
};

export function createInitialBankDemoState(
  bankId: DemoBankId = 'sbi',
  enabled = true,
): DemoBankState {
  const profile = DEMO_BANK_PROFILES[bankId];
  return {
    enabled,
    bankId: profile.id,
    bankName: profile.bankName,
    shortCode: profile.shortCode,
    accountMask: profile.accountMask,
    accountStatus: 'ACTIVE',
    upiStatus: 'ACTIVE',
    pendingFreeze: false,
    demoReferenceId: null,
    transactions: profile.transactions.map((t) => ({...t})),
    auditLog: [
      {
        id: `log-init-${Date.now()}`,
        label: 'Demo Bank Linked',
        detail: `${profile.shortCode} ${profile.accountMask} ready (Simulated Sandbox)`,
        timeLabel: 'Just now',
        tone: 'neutral',
      },
    ],
  };
}

export function executeDemoFreeze(state: DemoBankState): DemoBankState {
  // The simulated lock is possible only after a pending request and while the sandbox is enabled.
  if (!state.enabled || !state.pendingFreeze || state.accountStatus === 'FROZEN') return state;

  const nowLabel = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  const refId = state.demoReferenceId || `DEMO-SV-${suffix}`;

  return {
    ...state,
    accountStatus: 'FROZEN',
    upiStatus: 'BLOCKED',
    pendingFreeze: false,
    demoReferenceId: refId,
    transactions: state.transactions.map((t) =>
      t.suspicious ? {...t, status: 'DISPUTED'} : t,
    ),
    auditLog: [
      {
        id: `log-freeze-${Date.now()}`,
        label: 'Account Frozen & UPI Blocked (Demo)',
        detail: `${state.shortCode} ${state.accountMask} locked · Ref ${refId}`,
        timeLabel: nowLabel,
        tone: 'critical',
      },
      ...state.auditLog,
    ],
  };
}

export function cancelDemoPendingFreeze(state: DemoBankState): DemoBankState {
  if (!state.pendingFreeze) return state;

  const nowLabel = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return {
    ...state,
    pendingFreeze: false,
    auditLog: [
      {
        id: `log-cancel-${Date.now()}`,
        label: 'Freeze Cancelled',
        detail: `${state.shortCode} ${state.accountMask} kept active`,
        timeLabel: nowLabel,
        tone: 'neutral',
      },
      ...state.auditLog,
    ],
  };
}

function includesAny(text: string, terms: string[]): boolean {
  return terms.some((t) => text.includes(t));
}

export interface BankDemoTurnOutcome {
  nextState: DemoBankState;
  actionTaken: 'pending_confirmation' | 'frozen' | 'cancelled' | 'status_checked' | 'none';
  demoContextNote: string | null;
}

/**
 * Deterministic simulated bank-integration state machine for live voice demos.
 * Strictly guards account freeze behind an explicit two-step voice or button confirmation.
 */
export function processBankDemoTurn(state: DemoBankState, rawText: string): BankDemoTurnOutcome {
  if (!state.enabled) {
    return {nextState: state, actionTaken: 'none', demoContextNote: null};
  }

  const text = rawText
    .toLowerCase()
    .trim()
    .replace(/[.!?,।]+/g, ' ')
    .replace(/\s+/g, ' ');
  const suspiciousTxn = state.transactions.find((t) => t.suspicious) ?? state.transactions[0];
  const nowLabel = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  // Step 2: Handle explicit confirmation or cancellation of a pending simulation.
  if (state.pendingFreeze) {
    const aborted =
      /\b(?:no|nope|nahi|nahin|nah|cancel|stop|abort|wait|don't|do not|mat|ruko|rehne do)\b/u.test(text) ||
      /(?:नहीं|नही|मत|रुक)/u.test(text);
    const confirmed =
      /^(?:(?:yes|yeah|yep|sure|okay|ok|bilkul|haan|han|ha)(?: please| ji)?(?: (?:freeze|block)(?: my account| account| it)?(?: karo| kar do)?)?|(?:confirm|confirmed|proceed|go ahead|do it)|(?:freeze|block)(?: my account| account| it)?(?: please| now| karo| kar do)?)$/u.test(text) ||
      /^(?:हाँ|हां)(?: जी)?(?: (?:फ्रीज|ब्लॉक)(?: करो| कर दो)?)?$|^(?:फ्रीज|ब्लॉक)(?: करो| कर दो)?$/u.test(text);

    if (aborted) {
      const nextState = cancelDemoPendingFreeze(state);
      return {
        nextState,
        actionTaken: 'cancelled',
        demoContextNote: `DEMO SANDBOX: The pending simulated freeze on ${nextState.bankName} (${nextState.accountMask}) was cancelled. The demo account remains ACTIVE. For a real incident, call 1930 and your bank through an official channel.`,
      };
    }

    if (confirmed) {
      const nextState = executeDemoFreeze(state);
      return {
        nextState,
        actionTaken: 'frozen',
        demoContextNote: `DEMO SANDBOX ONLY: The local simulated ${nextState.bankName} (${nextState.accountMask}) status is now FROZEN and its simulated UPI status is BLOCKED. A fictional ₹${suspiciousTxn.amount.toLocaleString('en-IN')} sample transaction is marked DISPUTED with demo reference ${nextState.demoReferenceId}. No real bank or payment action occurred. Remind the user to call 1930 for real incidents.`,
      };
    }

    return {
      nextState: state,
      actionTaken: 'pending_confirmation',
      demoContextNote: `DEMO SANDBOX ONLY: The simulated freeze on ${state.bankName} (${state.accountMask}) is still pending; no action occurred. Ask for an explicit "Haan freeze karo" or "Yes, freeze my demo account" confirmation, or let the user tap Confirm Demo Freeze.`,
    };
  }

  // Step 1: Detect freeze / block / unauthorized debit intent
  const wantsFreezeOrFraudHelp = includesAny(text, [
    'freeze',
    'block',
    'upi fraud',
    'fraud',
    'scam',
    'anjaan',
    'unknown',
    'unauthorized',
    'unauthorised',
    'paise kat',
    'paise cut',
    'paise chale',
    'paise gaye',
    'chale gaye',
    'kat gaye',
    'debit',
    'dispute',
    'hacked',
    'band karo',
    'बंद करो',
    'फ्रीज',
    'ब्लॉक',
    'पैसे',
  ]);

  if (wantsFreezeOrFraudHelp) {
    if (state.accountStatus === 'FROZEN') {
      return {
        nextState: state,
        actionTaken: 'status_checked',
        demoContextNote: `DEMO SANDBOX: Simulated ${state.bankName} (${state.accountMask}) is ALREADY FROZEN and UPI is BLOCKED (Ref ${state.demoReferenceId}). Remind them that in a real fraud case they should call 1930 immediately.`,
      };
    }

    const nextState: DemoBankState = {
      ...state,
      pendingFreeze: true,
      auditLog: [
        {
          id: `log-flagged-${Date.now()}`,
          label: 'Flagged Recent UPI Debit — Confirm Freeze',
          detail: `₹${suspiciousTxn.amount.toLocaleString('en-IN')} to ${suspiciousTxn.merchantOrVpa} awaiting user confirmation`,
          timeLabel: nowLabel,
          tone: 'warning',
        },
        ...state.auditLog,
      ],
    };

    return {
      nextState,
      actionTaken: 'pending_confirmation',
      demoContextNote: `DEMO SANDBOX AWAITING CONFIRMATION: Found a simulated recent ₹${suspiciousTxn.amount.toLocaleString('en-IN')} UPI debit to ${suspiciousTxn.merchantOrVpa} (${suspiciousTxn.timeLabel}) on ${state.bankName} (${state.accountMask}). Ask the user in 1-2 short spoken sentences to confirm freezing the demo account and blocking UPI by saying "Haan freeze karo" or tapping Confirm.`,
    };
  }

  // Optional recent transactions / account status check
  const wantsStatus = includesAny(text, [
    'recent transaction',
    'transactions',
    'account status',
    'statement',
    'last debit',
    'check account',
  ]);

  if (wantsStatus) {
    return {
      nextState: state,
      actionTaken: 'status_checked',
      demoContextNote: `DEMO SANDBOX STATUS: ${state.bankName} (${state.accountMask}) is ${state.accountStatus}, UPI is ${state.upiStatus}. Most recent simulated transaction is ₹${suspiciousTxn.amount.toLocaleString('en-IN')} to ${suspiciousTxn.merchantOrVpa} (${suspiciousTxn.timeLabel}).`,
    };
  }

  return {nextState: state, actionTaken: 'none', demoContextNote: null};
}
