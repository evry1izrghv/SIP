export type AccountStatus = 'ACTIVE' | 'FROZEN'
export type RiskLevel = 'low' | 'medium' | 'high'
export type TransactionStatus = 'completed' | 'disputed' | 'blocked'
export type LanguageCode = 'hi-IN' | 'en-IN'
export type TurnState = 'idle' | 'listening' | 'processing' | 'speaking' | 'interrupted'

export interface Account {
  holderName: string
  accountMasked: string
  accountType: string
  ifsc: string
  branch: string
  kycStatus: string
  phoneMasked: string
  balance: number
  status: AccountStatus
  lastUpdated: string
}

export interface Transaction {
  id: string
  occurredAt: string
  merchant: string
  upiId: string
  amount: number
  direction: 'debit' | 'credit'
  risk: RiskLevel
  status: TransactionStatus
  narration: string
}

export interface FraudTicket {
  id: string
  createdAt: string
  transactionId: string
  amount: number
  reason: string
  status: 'OPEN' | 'ESCALATED'
  timeline: string[]
}

export type AuditSeverity = 'info' | 'warn' | 'critical' | 'success'
export interface AuditEvent {
  id: string
  at: string
  actor: string
  action: string
  detail: string
  severity: AuditSeverity
}

export interface ToolCall {
  id: string
  name: string
  label: string
  latencyMs: number
  status: 'success' | 'failed'
  detail: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'agent'
  text: string
  at: string
}

export interface PendingAction {
  kind: 'confirm_demo_freeze'
  transactionId: string
  amount: number
  merchant: string
}

export interface AgentTurnResult {
  reply: string
  toolCalls: ToolCall[]
  account?: Account
  transactions?: Transaction[]
  tickets?: FraudTicket[]
  auditEvents: AuditEvent[]
  pendingAction: PendingAction | null
  latencyMs: number
  /** false ⇒ no banking intent matched; caller should ask the general assistant (LLM). */
  matched: boolean
}

export interface LatencyPoint {
  label: string
  ms: number
}
