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
const ticketId = () => `SV-DEMO-2026-${String(Math.floor(1000 + Math.random() * 9000))}`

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

  const finish = (reply: string, matched = true): AgentTurnResult => ({
    reply,
    toolCalls,
    account,
    transactions,
    tickets,
    auditEvents,
    pendingAction,
    latencyMs: Math.round(performance.now() - started + toolCalls.reduce((sum, tool) => sum + tool.latencyMs, 0)),
    matched,
  })

  // --- Multi-turn: explicit confirmation for a local-only demo freeze --------
  if (pendingAction?.kind === 'confirm_demo_freeze') {
    const action = pendingAction
    const confirmed = /^(?:yes|yeah|yep|sure|okay|ok|confirm(?:ed)?|proceed|go ahead|do it|simulate(?: freeze)?|demo freeze|haan|han|ha|ji|kar do|karo|हाँ|हां|जी|ठीक है|कर दो|कर दीजिए)(?:$|[\s,.!?])/i.test(text)
    const cancelled = /^(?:no|nope|nahi|nahin|cancel|stop|mat|rehne do|नहीं|ना|रहने दो)(?:$|[\s,.!?])/i.test(text)
    if (cancelled) {
      toolCalls.push(makeTool('cancel_demo_action', 'Cancel pending demo', 28, 'No demo state changed; no external action was taken.'))
      auditEvents.push(makeAudit('SurakshaVoice Demo', 'DEMO_CANCELLED', 'User cancelled before the local simulation.', 'info'))
      pendingAction = null
      return finish(hi ? 'Theek hai, demo cancel kar diya. Screen ki koi state nahi badli aur kisi bank ya service se contact nahi hua.' : 'Okay, I cancelled the demo. No screen state changed and no bank or service was contacted.')
    }
    if (!confirmed) {
      return finish(hi
        ? 'Yeh sirf local demo hai; abhi kuch nahi badla. Aage badhne ke liye “haan, simulate freeze” boliye, ya cancel ke liye “nahi”. Apna real PIN, OTP ya password kabhi na boliye.'
        : 'This is a local demo; nothing has changed yet. Say “yes, simulate freeze” to continue or “cancel” to stop. Never say a real PIN, OTP, or password.')
    }

    toolCalls.push(makeTool('confirm_demo_action', 'Confirm demo request', 36, 'Explicit confirmation received; simulation only.'))
    toolCalls.push(makeTool('simulate_account_freeze', 'Simulate account freeze', 74, `Local screen state only: sample account ${state.account.accountMasked} marked SIMULATED FROZEN; no bank contacted.`))
    toolCalls.push(makeTool('simulate_transaction_dispute', 'Simulate disputed status', 58, `${action.transactionId} marked DISPUTED in the synthetic ledger only; no payment or beneficiary changed.`))
    toolCalls.push(makeTool('create_demo_ticket', 'Create local demo ticket', 143, 'Ticket is stored in this demo only; nothing was sent to a bank or reporting service.'))
    toolCalls.push(makeTool('show_fraud_guidance', 'Show safety guidance', 92, 'Guidance displayed locally; no call, SMS, notification, or report was sent.'))

    const createdTicket: FraudTicket = {
      id: ticketId(),
      createdAt: nowTime(),
      transactionId: action.transactionId,
      amount: action.amount,
      reason: 'Local demo only. Synthetic sample transaction; no report was submitted.',
      status: 'OPEN',
      timeline: ['Demo request received', 'Explicit confirmation given', 'Sample account marked SIMULATED FROZEN', 'Synthetic transaction marked disputed', 'Safety guidance shown; no external contact or submission'],
    }
    account = { ...state.account, status: 'FROZEN', lastUpdated: `Demo session · ${nowTime()} IST` }
    transactions = state.transactions.map((txn) =>
      txn.id === action.transactionId ? { ...txn, status: 'disputed', narration: `${txn.narration} SIMULATED state change in local demo at ${nowTime()}; no bank contacted.` } : txn,
    )
    tickets = [createdTicket, ...state.tickets]
    auditEvents.push(
      makeAudit('SurakshaVoice Demo', 'SIMULATED_FREEZE', `Local demo state only: ${account.accountMasked} marked SIMULATED FROZEN.`, 'info'),
      makeAudit('SurakshaVoice Demo', 'DEMO_TICKET_CREATED', `${createdTicket.id} saved locally; no case was filed or sent.`, 'info'),
      makeAudit('SurakshaVoice Demo', 'SAFETY_GUIDANCE_SHOWN', '1930 and bank-contact guidance displayed; no call, SMS, or notification was sent.', 'info'),
    )
    pendingAction = null
    return finish(
      hi
        ? `Demo complete. Screen par sample account ko SIMULATED FROZEN aur sample transaction ko DISPUTED mark kiya hai. Yeh local simulation hai—koi real account, payment, bank notification, 1930 call ya report nahi hui. Real fraud ho to apne bank ke verified channel se sampark karein aur 1930 par khud call karein.`
        : `Demo complete. The sample account is marked SIMULATED FROZEN and the sample transaction DISPUTED on this screen only. This is local simulation; no real account, payment, bank notification, 1930 call, or report was changed or sent. For real fraud, contact your bank through a verified channel and call 1930 yourself.`,
    )
  }

  // Explicit advice/info requests should not accidentally trigger the freeze simulation.
  const isReportGuidanceIntent = has(text, ['1930', 'complaint', 'shikayat', 'ncrp', 'cybercrime', 'report', 'file complaint'])
  const isScamAwarenessIntent = has(text, ['digital arrest', 'fake police', 'police call', 'cbi', 'ncb', 'scam awareness', 'kajse bachu', 'kya hota'])
  const isBranchInfoIntent = has(text, ['branch', 'atm', 'ifsc', 'address', 'customer care', 'helpline'])

  // --- Fraud / scam intent ----------------------------------------------------
  const fraudIntent = !isReportGuidanceIntent && !isScamAwarenessIntent && !isBranchInfoIntent && has(text, [
    'fraud', 'scam', 'unauthorized', 'unauthorised', 'unknown', 'anjaan', 'anjān', 'otp', 'digital arrest',
    'freeze', 'block', 'paise chale', 'paisa gaya', 'chale gaye', 'le gaye', 'dhokha', 'fraud ho', 'upi fraud', 'hack',
  ])
  if (fraudIntent) {
    toolCalls.push(makeTool('verify_demo_context', 'Load synthetic demo profile', 38, 'Fictional sample profile only; no identity, KYC, or real account was checked.'))
    toolCalls.push(makeTool('inspect_demo_ledger', 'Inspect synthetic ledger', 91, `Sample transaction shown as high-risk: ₹${suspicious.amount.toLocaleString('en-IN')} · ${suspicious.id}.`))
    toolCalls.push(makeTool('demo_risk_score', 'Show illustrative risk score', 67, 'Illustrative demo score 92/100; no bank or NPCI risk system was queried.'))
    auditEvents.push(
      makeAudit('SurakshaVoice Demo', 'DEMO_FRAUD_FLOW', `Demo scenario opened for synthetic transaction ${suspicious.id}.`, 'info'),
      makeAudit('Demo Risk Engine', 'DEMO_RISK_SCORE', 'Illustrative score only; no external service or bank system was contacted.', 'info'),
    )
    pendingAction = { kind: 'confirm_demo_freeze', transactionId: suspicious.id, amount: suspicious.amount, merchant: suspicious.merchant }
    return finish(
      hi
        ? `Yeh sample ₹45,000 transaction (${suspicious.id}) demo ledger mein high-risk dikhayi gayi hai; koi real account check nahi hua. Main sirf is screen par freeze simulation chala sakta hoon. Confirm ke liye “haan, simulate freeze” boliye; cancel ke liye “nahi”. Real PIN, OTP ya password kabhi share mat kijiye.`
        : `The sample ₹45,000 transaction (${suspicious.id}) is flagged high-risk in this demo ledger; no real account was checked. I can simulate a freeze on this screen only. Say “yes, simulate freeze” to confirm or “cancel” to stop. Never share a real PIN, OTP, or password.`,
    )
  }

  // --- Balance -----------------------------------------------------------------
  if (has(text, ['balance', 'kitna hai', 'paise kitne', 'available', 'kitne paise'])) {
    toolCalls.push(makeTool('fetch_balance', 'Read synthetic demo balance', 44, 'Sample balance from the local demo ledger; no bank system was queried.'))
    auditEvents.push(makeAudit('SurakshaVoice Demo', 'DEMO_BALANCE_READ', 'Sample balance displayed from synthetic local data.', 'info'))
    return finish(hi ? `Demo ledger ka sample balance ₹${state.account.balance.toLocaleString('en-IN')} hai; yeh aapke real account ka data nahi hai. Screen par demo state ${state.account.status === 'ACTIVE' ? 'ACTIVE' : 'SIMULATED FROZEN'} hai.` : `The synthetic demo ledger shows ₹${state.account.balance.toLocaleString('en-IN')}; this is not your real account data. The local demo state is ${state.account.status === 'ACTIVE' ? 'ACTIVE' : 'SIMULATED FROZEN'}.`)
  }

  // --- Mini statement ----------------------------------------------------------
  if (has(text, ['transaction', 'statement', 'history', 'last 3', 'recent', 'लेन'])) {
    toolCalls.push(makeTool('fetch_statement', 'Read sample transactions', 72, 'Synthetic sample entries shown from the local demo ledger.'))
    auditEvents.push(makeAudit('SurakshaVoice Demo', 'DEMO_STATEMENT_READ', 'Synthetic sample transactions displayed; no account history was accessed.', 'info'))
    const lines = state.transactions.slice(0, 3).map((txn) => `${txn.direction === 'debit' ? '-' : '+'}₹${txn.amount.toLocaleString('en-IN')} ${txn.merchant}`)
    return finish(hi ? `Yeh sirf demo ledger ki sample entries hain: ${lines.join(' | ')}. ₹45,000 sample ke liye “simulate freeze” bol sakte hain; koi real transaction access ya change nahi hota.` : `These are synthetic demo-ledger entries: ${lines.join(' | ')}. Say “simulate freeze” to open a confirmation for the sample ₹45,000 entry; no real transaction is accessed or changed.`)
  }

  // --- 1930 / complaint guidance ------------------------------------------------
  if (isReportGuidanceIntent) {
    toolCalls.push(makeTool('show_1930_guidance', 'Show cyber-fraud guidance', 31, 'Safety guidance shown locally; no call, SMS, or complaint was submitted.'))
    auditEvents.push(makeAudit('SurakshaVoice Demo', 'GUIDANCE_REQUESTED', 'User asked how to report cyber fraud; no report or contact was made.', 'info'))
    return finish(hi ? 'Yeh app sirf guidance deta hai; yeh 1930 par call, bank ko contact, SMS ya cybercrime complaint submit nahi kar sakta. Agar real cyber fraud hua hai, abhi khud 1930 par call karein, apne bank ke verified channel se sampark karein, aur cybercrime.gov.in par report karne par vichar karein. Apna OTP, UPI PIN ya password kisi ko na batayein.' : 'This app only provides guidance; it cannot call 1930, contact a bank, send SMS, or submit a cybercrime complaint. If this is real fraud, call 1930 yourself, contact your bank through a verified channel, and consider reporting at cybercrime.gov.in. Never share your OTP, UPI PIN, or password.')
  }

  // --- Digital arrest / scam awareness -----------------------------------------
  if (isScamAwarenessIntent) {
    toolCalls.push(makeTool('fraud_awareness_kb', 'Load scam awareness KB', 29, 'Digital arrest + impersonation playbook returned.'))
    auditEvents.push(makeAudit('SurakshaVoice', 'AWARENESS', 'Customer asked about digital arrest/impersonation scams.', 'info'))
    return finish(hi ? 'Police, CBI, RBI ya bank ke naam par phone karne wala vyakti OTP, UPI PIN ya paise maange to share na karein; “digital arrest” ek common scam pattern hai. Call kaat kar apne bank ke verified channel se sampark karein aur zarurat par 1930 par khud call karein. Yeh demo kisi ko contact ya report nahi karta.' : 'Do not share an OTP, UPI PIN, or money with someone claiming to be police, CBI, RBI, or your bank; “digital arrest” is a common scam pattern. Hang up, contact your bank through a verified channel, and call 1930 yourself if needed. This demo does not contact or report to anyone.')
  }

  // --- Branch / helpline --------------------------------------------------------
  if (isBranchInfoIntent) {
    toolCalls.push(makeTool('branch_directory', 'Show fictional branch example', 35, 'Branch and IFSC values are fictional demo data; no support channel exists for this demo bank.'))
    auditEvents.push(makeAudit('SurakshaVoice Demo', 'DEMO_BRANCH_LOOKUP', 'Fictional branch example displayed; no real support details were provided.', 'info'))
    return finish(hi ? 'Suraksha Bank, yeh branch aur yahan dikhaya gaya IFSC fictional demo data hain; is demo ka koi real branch ya helpline number nahi hai. Real issue ke liye apne bank ke official app ya card par diya verified number use karein. Cyber fraud ho to 1930 par khud call karein.' : 'Suraksha Bank, this branch, and the displayed IFSC are fictional demo data; this demo has no real branch or helpline number. For a real issue, use the verified number on your bank’s official app or card. For cyber fraud, call 1930 yourself.')
  }

  // --- Fallback: no banking intent matched → caller hands over to the general assistant ---
  return {
    reply: '',
    toolCalls: [],
    account,
    transactions,
    tickets,
    auditEvents: [],
    pendingAction: null,
    latencyMs: Math.round(performance.now() - started),
    matched: false,
  }
}
