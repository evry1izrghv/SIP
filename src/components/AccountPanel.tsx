import { AlertTriangle, BadgeCheck, CircleUserRound, LockKeyhole, ShieldAlert, TriangleAlert } from 'lucide-react'
import type { Account, Transaction } from '../types'

const formatINR = (value: number) => `₹${value.toLocaleString('en-IN')}`

interface AccountPanelProps {
  account: Account
  transactions: Transaction[]
  onReportFraud: () => void
}

export default function AccountPanel({ account, transactions, onReportFraud }: AccountPanelProps) {
  const frozen = account.status === 'FROZEN'
  const suspicious = transactions.find((txn) => txn.risk === 'high') ?? transactions[0]

  return (
    <section className="panel account-panel" aria-label="Suraksha Bank customer dashboard">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">01 — Customer dossier</p>
          <h2>Raghav <span>Parashar</span></h2>
        </div>
        <span className="sim-chip">Synthetic</span>
      </div>

      <div className={`customer-card ${frozen ? 'is-frozen' : ''}`}>
        <div className="customer-topline">
          <div className="avatar">RP</div>
          <div>
            <h3>{account.holderName}</h3>
            <p>{account.accountType}</p>
          </div>
          <div className={`status-orb ${frozen ? 'frozen' : 'active'}`}>
            {frozen ? <LockKeyhole size={22} /> : <BadgeCheck size={22} />}
            <div>
              <strong>{account.status}</strong>
              <span>{frozen ? 'Security lock' : 'All systems safe'}</span>
            </div>
          </div>
        </div>

        <div className="account-grid">
          <div className="account-metric balance">
            <span>Available balance</span>
            <strong>{formatINR(account.balance)}</strong>
            <small>{account.accountMasked} · {account.ifsc}</small>
          </div>
          <div className="account-metric"><span>Branch</span><strong className="compact">{account.branch}</strong></div>
          <div className="account-metric"><span>KYC</span><strong className="compact ok">{account.kycStatus}</strong></div>
          <div className="account-metric"><span>Registered mobile</span><strong className="compact">{account.phoneMasked}</strong></div>
        </div>

        {frozen && (
          <div className="freeze-banner" role="alert">
            <ShieldAlert size={22} />
            <div><b>Account temporarily locked.</b><span>Outbound UPI/IMPS/NEFT debits disabled. Customer must visit branch or call 1930 to dispute ₹45,000.</span></div>
          </div>
        )}
      </div>

      <div className="txn-alert">
        <div className="txn-alert-icon"><TriangleAlert size={24} /></div>
        <div className="txn-alert-body">
          <div className="txn-alert-head">
            <span><AlertTriangle size={13} /> Suspicious debit detected</span>
            <b>Risk 92/100</b>
          </div>
          <div className="txn-alert-main">
            <strong>{formatINR(suspicious.amount)}</strong>
            <div>
              <p>{suspicious.merchant}</p>
              <code>{suspicious.upiId}</code>
            </div>
          </div>
          <p className="txn-narration">{suspicious.narration}</p>
          <button className="btn danger-wide" onClick={onReportFraud}>
            <CircleUserRound size={17} /> Speak: report this debit
          </button>
        </div>
      </div>

      <div className="ledger">
        <div className="ledger-head">
          <h3>Recent movements</h3>
          <span>Last updated {account.lastUpdated}</span>
        </div>
        <div className="ledger-table" role="table" aria-label="Recent transactions">
          <div className="ledger-row ledger-cols header" role="row"><span>Transaction</span><span>Payee / Ref</span><span>Amount</span><span>Status</span></div>
          {transactions.map((txn) => (
            <div className={`ledger-row ledger-cols ${txn.risk === 'high' ? 'high-risk' : ''}`} role="row" key={txn.id}>
              <span><b>{txn.occurredAt}</b><small>{txn.narration.slice(0, 64)}{txn.narration.length > 64 ? '…' : ''}</small></span>
              <span><b>{txn.merchant}</b><small>{txn.upiId}</small></span>
              <span className={txn.direction === 'credit' ? 'credit' : 'debit'}>{txn.direction === 'credit' ? '+' : '−'}{formatINR(txn.amount)}</span>
              <span className={`txn-status ${txn.status}`}>{txn.status.toUpperCase()}{txn.risk === 'high' ? ' · RISK 92' : ''}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
