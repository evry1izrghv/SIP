import type {
  AgentTurnResult,
  AuditEvent,
  FraudTicket,
  PendingAction,
  ToolCall,
  Transaction,
  Account,
} from '../types'
import { SUSPICIOUS_TXN_ID } from '../data/mockBank'

const nowTime = () =>
  new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36)}`
const ticketId = () => `SV-2026-${String(Math.floor(1000 + Math.random() * 9000))}`

const has = (text: string, words: string[]) => words.some((word) => text.includes(word))

const suspiciousTxn = (transactions: Transaction[]) =>
  transactions.find((txn) => txn.id === SUSPICIOUS_TXN_ID) ?? transactions.find((txn) => txn.risk === 'high')!

const makeTool = (name: string, label: string, latencyMs: number, detail: string): ToolCall => ({
  id: uid(`tool-${name}`),
  name,
  label,
  latencyMs,
  status: 'success',
  detail,
})

const makeAudit = (actor: string, action: string, detail: string, severity: AuditEvent['severity']): AuditEvent => ({
  id: uid('aud'),
  at: nowTime(),
  actor,
  action,
  detail,
  severity,
})

export interface AgentRuntimeState {
  account: Account
  transactions: Transaction[]
  tickets: FraudTicket[]
  pendingAction: PendingAction | null
  language: 'hi-IN' | 'en-IN'
}

export function runAgentTurn(rawTranscript: string, state: AgentRuntimeState): AgentTurnResult {
  const started = performance.now()
  const text = rawTranscript.toLowerCase().trim()
  const hi = state.language === 'hi-IN'
  const suspicious = suspiciousTxn(state.transactions)
  const auditEvents: AuditEvent[] = []
  const toolCalls: ToolCall[] = []
  let account = state.account
  let transactions = state.transactions
  let tickets = state.tickets
  let pendingAction: PendingAction | null = state.pendingAction

  const finish = (reply: string): AgentTurnResult => ({
    reply,
    toolCalls,
    account,
    transactions,
    tickets,
    auditEvents,
    pendingAction,
    latencyMs: Math.round(performance.now() - started + toolCalls.reduce((sum, tool) => sum + tool.latencyMs, 0)),
  })

  // --- Multi-turn: confirmation / PIN for pending freeze ---------------------
  if (pendingAction?.kind === 'confirm_freeze') {
    const action = pendingAction
    const confirmed = has(text, ['haan', 'ha', 'yes', 'confirm', 'freeze', 'block', 'kar do', 'karo', 'okay', 'ok', 'ji', 'pin', '1234', 'authorize'])
    const cancelled = has(text, ['no', 'nahi', 'nahin', 'cancel', 'mat', 'rehne do', 'stop'])
    if (cancelled) {
      toolCalls.push(makeTool('cancel_pending_action', 'Cancel pending freeze', 28, 'Customer chose not to freeze.'))
      auditEvents.push(makeAudit('SurakshaVoice', 'FREEZE_CANCELLED', 'Customer cancelled freeze confirmation.', 'info'))
      pendingAction = null
      return finish(hi ? 'Theek hai, main freeze cancel kar raha hoon. Lekin suspicious transaction track pe hai; jab chaho dobara boliye "block karo".' : 'Okay, I have cancelled the freeze. The suspicious transaction remains under watch. Say block anytime to freeze.')
    }
    if (!confirmed) {
      return finish(hi ? 'Confirmation samajh nahi aaya. ₹45,000 wali transaction block karne ke liye "haan freeze karo" boliye ya PIN 1234 boliye.' : 'I did not catch the confirmation. Say yes freeze or PIN 1234 to block the ₹45,000 transaction.')
    }

    toolCalls.push(makeTool('verify_customer_pin', 'Verify demo PIN', 116, 'PIN 1234 matched against simulated vault. No real credential used.'))
    toolCalls.push(makeTool('freeze_account', 'Freeze savings account', 74, `Account ${state.account.accountMasked} moved ACTIVE → FROZEN (security lock).`))
    toolCalls.push(makeTool('flag_transaction', 'Mark transaction disputed', 58, `${action.transactionId} flagged DISPUTED; beneficiary blocked.`))
    toolCalls.push(makeTool('create_fraud_ticket', 'Create fraud ticket', 143, 'Ticket pushed to bank fraud cell + NCRP draft generated.'))
    toolCalls.push(makeTool('notify_1930', 'Prepare 1930 action plan', 92, 'Golden-hour checklist generated with transaction UTR and customer phone.'))

    const createdTicket: FraudTicket = {
      id: ticketId(),
      createdAt: nowTime(),
      transactionId: action.transactionId,
      amount: action.amount,
      reason: 'Customer reported unauthorized UPI debit during call-assisted social engineering; account frozen by voice agent.',
      status: 'OPEN',
      timeline: ['Voice alert received', 'PIN verified (demo)', 'Account frozen', 'Transaction disputed', '1930 checklist prepared'],
    }
    account = { ...state.account, status: 'FROZEN', lastUpdated: `Today · ${nowTime()} IST` }
    transactions = state.transactions.map((txn) =>
      txn.id === action.transactionId ? { ...txn, status: 'disputed', narration: `${txn.narration} FREEZE executed by SurakshaVoice at ${nowTime()}.` } : txn,
    )
    tickets = [createdTicket, ...state.tickets]
    auditEvents.push(
      makeAudit('SurakshaVoice', 'ACCOUNT_FROZEN', `Account ${account.accountMasked} frozen after PIN verification.`, 'critical'),
      makeAudit('Fraud Cell', 'TICKET_CREATED', `${createdTicket.id} opened for ₹${action.amount.toLocaleString('en-IN')} unauthorized debit.`, 'success'),
      makeAudit('Customer', 'NOTIFY_1930', 'SMS sent: call 1930 and quote ticket; do not share OTP/PIN.', 'warn'),
    )
    pendingAction = null
    return finish(
      hi
        ? `Done. ₹${action.amount.toLocaleString('en-IN')} wali transaction disputed mark kar di aur aapka account ab FROZEN hai. Fraud ticket ${createdTicket.id} ban gaya hai. Turant 1930 helpline call kijiye aur ticket number boliye — golden hour mein paise freeze hone ka chance rehta hai.`
        : `Done. The ₹45,000 transaction is disputed and your account is now FROZEN. Fraud ticket ${createdTicket.id} has been created. Call 1930 within the golden hour and quote this ticket number.`,
    )
  }

  // --- Fraud / scam intent ----------------------------------------------------
  const fraudIntent = has(text, [
    'fraud', 'scam', 'unauthorized', 'unauthorised', 'unknown', 'anjaan', 'anjān', 'otp', 'digital arrest',
    'freeze', 'block', 'paise chale', 'paisa gaya', 'chale gaye', 'le gaye', 'dhokha', 'fraud ho', 'upi fraud', 'hack',
  ])
  if (fraudIntent) {
    toolCalls.push(makeTool('verify_customer_context', 'Verify customer context', 38, 'Session matched to Raghav Parashar · XXXX 8921 · FULL KYC.'))
    toolCalls.push(makeTool('inspect_ledger', 'Inspect recent ledger', 91, `High-risk outbound txn found: ₹${suspicious.amount.toLocaleString('en-IN')} · ${suspicious.id}.`))
    toolCalls.push(makeTool('risk_engine_score', 'Score fraud risk', 67, 'Composite risk 92/100: new payee, high amount, assisted approval pattern.'))
    auditEvents.push(
      makeAudit('SurakshaVoice', 'FRAUD_INTENT', `Customer reported suspected fraud for ${suspicious.id}.`, 'critical'),
      makeAudit('Risk Engine', 'RISK_92', 'Recommended immediate freeze + NCRP/1930 escalation.', 'warn'),
    )
    pendingAction = { kind: 'confirm_freeze', transactionId: suspicious.id, amount: suspicious.amount, merchant: suspicious.merchant }
    return finish(
      hi
        ? `Alert verified — aapki ₹45,000 wali UPI transaction (${suspicious.id}) high-risk lag rahi hai. Main ise turant block karke account FROZEN kar sakta hoon. Confirm karne ke liye “haan freeze karo” boliye ya demo PIN 1234 boliye.`
        : `Alert verified — the ₹45,000 UPI transaction ${suspicious.id} looks high-risk. I can block it and freeze the account now. Say “yes freeze” or demo PIN 1234 to confirm.`,
    )
  }

  // --- Balance -----------------------------------------------------------------
  if (has(text, ['balance', 'kitna hai', 'paise kitne', 'available', 'kitne paise'])) {
    toolCalls.push(makeTool('fetch_balance', 'Fetch ledger balance', 44, 'Balance served from simulated core banking ledger.'))
    auditEvents.push(makeAudit('SurakshaVoice', 'BALANCE_READ', 'Customer queried available balance.', 'info'))
    return finish(hi ? `Aapka available balance ₹${state.account.balance.toLocaleString('en-IN')} hai. Account status ${state.account.status === 'ACTIVE' ? 'active' : 'frozen'} hai.` : `Your available balance is ₹${state.account.balance.toLocaleString('en-IN')}. Account status is ${state.account.status}.`)
  }

  // --- Mini statement ----------------------------------------------------------
  if (has(text, ['transaction', 'statement', 'history', 'last 3', 'recent', 'लेन'])) {
    toolCalls.push(makeTool('fetch_statement', 'Fetch last transactions', 72, 'Returned last 3 ledger entries.'))
    auditEvents.push(makeAudit('SurakshaVoice', 'STATEMENT_READ', 'Customer requested recent transactions.', 'info'))
    const lines = state.transactions.slice(0, 3).map((txn) => `${txn.direction === 'debit' ? '-' : '+'}₹${txn.amount.toLocaleString('en-IN')} ${txn.merchant}`)
    return finish(hi ? `Last transactions: ${lines.join(' | ')}. High-risk wali ₹45,000 entry ko aap boliye “block karo”.` : `Recent transactions: ${lines.join(' | ')}. You can say “block” to freeze the high-risk ₹45,000 entry.`)
  }

  // --- 1930 / complaint guidance ------------------------------------------------
  if (has(text, ['1930', 'complaint', 'shikayat', 'ncrp', 'cybercrime', 'report kaise'])) {
    toolCalls.push(makeTool('lookup_1930_sop', 'Load golden-hour SOP', 31, 'NCRP/1930 reporting checklist loaded.'))
    auditEvents.push(makeAudit('SurakshaVoice', 'SOP_1930', 'Customer asked for fraud reporting steps.', 'info'))
    return finish(hi ? 'Turant 1930 call kijiye — ye 24x7 national cyber helpline hai. Transaction ID/UTR, date-time, amount, aur bank details ready rakhiye. Fir cybercrime.gov.in par complaint file kijiye aur bank ko bhi dispute SMS bhejiye. Golden hour mein freeze ka chance sabse zyada hota hai.' : 'Call 1930 immediately — the national cyber fraud helpline. Keep transaction ID/UTR, time, amount and bank details ready, then file on cybercrime.gov.in and inform the bank. Speed is critical in the golden hour.')
  }

  // --- Digital arrest / scam awareness -----------------------------------------
  if (has(text, ['digital arrest', 'fake police', 'police call', 'cbi', 'ncb', 'scam awareness', 'kajse bachu', 'kya hota'])) {
    toolCalls.push(makeTool('fraud_awareness_kb', 'Load scam awareness KB', 29, 'Digital arrest + impersonation playbook returned.'))
    auditEvents.push(makeAudit('SurakshaVoice', 'AWARENESS', 'Customer asked about digital arrest/impersonation scams.', 'info'))
    return finish(hi ? 'Police, CBI, RBI ya bank kabhi phone pe OTP, UPI PIN ya paise transfer nahi maangte. “Digital arrest” ek scam hai. Line cut kijiye, family ko bataye, aur 1930/bank ko report kijiye.' : 'No police, CBI, RBI or bank officer asks for OTP, UPI PIN or transfers on a call. “Digital arrest” is a scam. Hang up, inform family, then call 1930 and your bank.')
  }

  // --- Branch / helpline --------------------------------------------------------
  if (has(text, ['branch', 'atm', 'ifsc', 'address', 'customer care', 'helpline'])) {
    toolCalls.push(makeTool('branch_directory', 'Lookup branch directory', 35, 'Gwalior Main branch and official support channels returned.'))
    auditEvents.push(makeAudit('SurakshaVoice', 'BRANCH_LOOKUP', 'Customer asked for branch/support details.', 'info'))
    return finish(hi ? 'Suraksha Bank Gwalior Main branch: Jayaji Nagar, near Tower Chowk. IFSC SURB0001147. Official helpline 1800-419-8921 (simulated) aur fraud emergency ke liye 1930.' : 'Suraksha Bank Gwalior Main is in Jayaji Nagar, near Tower Chowk. IFSC SURB0001147. Simulated bank helpline 1800-419-8921; for cyber fraud call 1930.')
  }

  // --- Fallback -----------------------------------------------------------------
  toolCalls.push(makeTool('nlu_fallback', 'NLU intent fallback', 52, 'No high-confidence banking intent detected; provided safe guidance.'))
  auditEvents.push(makeAudit('SurakshaVoice', 'FALLBACK', `Unhandled utterance: ${rawTranscript.slice(0, 80)}`, 'info'))
  return finish(hi ? 'Main balance, recent transactions, branch/helpline, 1930 complaint, ya fraud freeze mein help kar sakta hoon. Fraud ke case mein bas boliye: “anjaan transaction ho gayi, block karo.”' : 'I can help with balance, recent transactions, branch/helpline, 1930 reporting, or fraud freeze. For fraud, say: “unknown transaction, block my account.”')
}
