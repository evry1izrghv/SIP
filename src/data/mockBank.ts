import type { Account, AuditEvent, ChatMessage, FraudTicket, Transaction } from '../types'

export const SUSPICIOUS_TXN_ID = 'DEMO-UPI-084517'

export const initialAccount: Account = {
  holderName: 'Raghav Parashar',
  accountMasked: 'DEMO ···· 0000',
  accountType: 'Demo savings profile',
  ifsc: 'DEMO0000001',
  branch: 'Fictional demo branch · Gwalior',
  kycStatus: 'SYNTHETIC · NOT VERIFIED',
  phoneMasked: 'DEMO ONLY · NO PHONE',
  balance: 85000,
  status: 'ACTIVE',
  lastUpdated: 'Local demo · sample data',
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
    narration: 'Synthetic sample only; no UPI transfer, device check, location check, or NPCI risk-system query occurred.',
  },
  {
    id: 'DEMO-UPI-083113',
    occurredAt: 'Today · 09:14 IST',
    merchant: 'MITS Canteen UPI',
    upiId: 'mits.canteen@oksbi',
    amount: 86,
    direction: 'debit',
    risk: 'low',
    status: 'completed',
    narration: 'Synthetic sample transaction for interface demonstration only.',
  },
  {
    id: 'DEMO-NEFT-074420',
    occurredAt: 'Yesterday · 18:45 IST',
    merchant: 'Scholarship credit · MP State',
    upiId: 'DEMO TRANSFER · SAMPLE',
    amount: 12000,
    direction: 'credit',
    risk: 'low',
    status: 'completed',
    narration: 'Synthetic sample credit for interface demonstration only.',
  },
  {
    id: 'DEMO-UPI-062198',
    occurredAt: '07 Dec · 20:02 IST',
    merchant: 'Swiggy',
    upiId: 'swiggy@icici',
    amount: 342,
    direction: 'debit',
    risk: 'low',
    status: 'completed',
    narration: 'Synthetic sample debit for interface demonstration only.',
  },
]

export const seedTickets: FraudTicket[] = [
  {
    id: 'SV-DEMO-2026-0091',
    createdAt: 'Demo seed',
    transactionId: 'DEMO-CARD-2214',
    amount: 3000,
    reason: 'Local-only demo entry; no report or bank case was created.',
    status: 'OPEN',
    timeline: ['Synthetic demo alert', 'No identity check performed', 'No external case created'],
  },
]

export const seedAudit: AuditEvent[] = [
  {
    id: 'aud-seed-1',
    at: '16:41:02',
    actor: 'Demo Risk Engine',
    action: 'DEMO_RISK_SCORE',
    detail: 'Synthetic sample scored 92/100 for illustration; no NPCI or bank risk system was queried.',
    severity: 'info',
  },
  {
    id: 'aud-seed-2',
    at: '16:41:03',
    actor: 'Local Demo Ledger',
    action: 'DEMO_WATCHLIST',
    detail: 'Sample beneficiary appears in this UI only; no bank watchlist was updated.',
    severity: 'info',
  },
  {
    id: 'aud-seed-3',
    at: '16:41:05',
    actor: 'SurakshaVoice Demo',
    action: 'DEMO_ALERT',
    detail: 'A sample alert is shown in this UI only; no SMS, IVR, or notification was sent.',
    severity: 'info',
  },
]

export const welcomeMessages: ChatMessage[] = [
  {
    id: 'welcome-agent',
    role: 'agent',
    at: '16:41:00',
    text: 'Namaste Raghav! Yeh sirf demo hai. Sample ₹45,000 scenario ke liye boliye: “fraud demo, simulate freeze.”',
  },
]

export const quickPrompts = [
  'Demo: ₹45,000 sample — simulate freeze',
  'Balance batao',
  'Last 3 transactions',
  '1930 pe complaint',
  'Digital arrest scam',
]
