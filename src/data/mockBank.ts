import type { Account, AuditEvent, ChatMessage, FraudTicket, Transaction } from '../types'

export const SUSPICIOUS_TXN_ID = 'UPI260812084517'
export const DEMO_PIN = '1234'

export const initialAccount: Account = {
  holderName: 'Raghav Parashar',
  accountMasked: 'XXXX XXXX 8921',
  accountType: 'Savings Plus · Individual',
  ifsc: 'SURB0001147',
  branch: 'Suraksha Bank · Gwalior Main, Jayaji Nagar',
  kycStatus: 'FULL KYC · Aadhaar Verified',
  phoneMasked: '+91 98XXX 01104',
  balance: 85000,
  status: 'ACTIVE',
  lastUpdated: '18 Dec 2026 · 16:41 IST',
}

export const seedTransactions: Transaction[] = [
  {
    id: SUSPICIOUS_TXN_ID,
    occurredAt: 'Today · 16:32 IST',
    merchant: 'Unknown beneficiary · QuickTransfer',
    upiId: 'helpdesk.verify98@payupi',
    amount: 45000,
    direction: 'debit',
    risk: 'high',
    status: 'completed',
    narration: 'UPI Collect approved on IVR-guided call; device fingerprint mismatch; location anomaly flagged by NPCI risk engine.',
  },
  {
    id: 'UPI260812083113',
    occurredAt: 'Today · 09:14 IST',
    merchant: 'MITS Canteen UPI',
    upiId: 'mits.canteen@oksbi',
    amount: 86,
    direction: 'debit',
    risk: 'low',
    status: 'completed',
    narration: 'Routine on-campus merchant payment.',
  },
  {
    id: 'NEFT260811074420',
    occurredAt: 'Yesterday · 18:45 IST',
    merchant: 'Scholarship credit · MP State',
    upiId: 'NEFT · NPCI REF 811074420',
    amount: 12000,
    direction: 'credit',
    risk: 'low',
    status: 'completed',
    narration: 'Monthly stipend and scholarship disbursement.',
  },
  {
    id: 'UPI260810062198',
    occurredAt: '07 Dec · 20:02 IST',
    merchant: 'Swiggy',
    upiId: 'swiggy@icici',
    amount: 342,
    direction: 'debit',
    risk: 'low',
    status: 'completed',
    narration: 'Routine food delivery payment.',
  },
]

export const seedTickets: FraudTicket[] = [
  {
    id: 'SV-2025-0091',
    createdAt: '02 Dec 2025',
    transactionId: 'CARD-2214',
    amount: 3000,
    reason: 'Card-not-present alert · customer confirmed safe',
    status: 'ESCALATED',
    timeline: ['Alert raised', 'Customer verified', 'Risk cleared by fraud cell'],
  },
]

export const seedAudit: AuditEvent[] = [
  {
    id: 'aud-seed-1',
    at: '16:41:02',
    actor: 'NPCI Risk Engine',
    action: 'ANOMALY_SCORE',
    detail: 'Txn UPI260812084517 scored 92/100 — unusual amount, new payee, call-assisted approval.',
    severity: 'critical',
  },
  {
    id: 'aud-seed-2',
    at: '16:41:03',
    actor: 'Suraksha Bank Core',
    action: 'WATCHLIST',
    detail: 'Beneficiary helpdesk.verify98@payupi added to 72-hour review watchlist.',
    severity: 'warn',
  },
  {
    id: 'aud-seed-3',
    at: '16:41:05',
    actor: 'Customer Care',
    action: 'PROACTIVE_ALERT',
    detail: 'SMS + IVR alert dispatched to +91 98XXX 01104 for suspicious debit.',
    severity: 'info',
  },
]

export const welcomeMessages: ChatMessage[] = [
  {
    id: 'welcome-agent',
    role: 'agent',
    at: '16:41:00',
    text: 'Namaste Raghav! Fraud ho gaya? Seedha boliye: “₹45,000 gaya, block karo.”',
  },
]

export const quickPrompts = [
  '₹45,000 gaya — block karo',
  'Balance batao',
  'Last 3 transactions',
  '1930 pe complaint',
  'Digital arrest scam',
]
