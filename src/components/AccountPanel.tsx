import { useMemo, useState } from 'react'
import { ShieldAlert, ShieldCheck, Snowflake, ChevronDown } from 'lucide-react'
import type { Account, Transaction } from '../types'

interface AccountPanelProps {
  account: Account
  transactions: Transaction[]
  onReportFraud: () => void
  defaultOpen?: boolean
}

export default function AccountPanel({ account, transactions, onReportFraud, defaultOpen = true }: AccountPanelProps) {
  const [open, setOpen] = useState(defaultOpen)
  const frozen = account.status === 'FROZEN'
  const suspicious = useMemo(() => transactions.find((txn) => txn.risk === 'high') ?? transactions[0], [transactions])

  return (
    <section className={`dossier ${frozen ? 'is-frozen' : ''}`} aria-label="Account snapshot">
      <button className="dossier-summary" onClick={() => setOpen((value) => !value)} aria-expanded={open}>
        <span className="dossier-avatar">RP</span>
        <span className="dossier-id">
          <b>{account.holderName.split(' ')[0]} · Suraksha Bank</b>
          <small>{account.accountMasked} · {frozen ? 'FROZEN' : 'ACTIVE'} · KYC {account.kycStatus}</small>
        </span>
        <span className="dossier-balance">
          <b>₹{account.balance.toLocaleString('en-IN')}</b>
          <small>available</small>
        </span>
        <ChevronDown className={`dossier-chevron ${open ? 'open' : ''}`} size={18} />
      </button>

      {open && (
        <div className="dossier-body">
          <div className="txn-alert">
            <div className="txn-alert-icon"><ShieldAlert size={20} /></div>
            <div className="txn-alert-text">
              <div className="txn-alert-head"><span>Unverified activity</span><b>HIGH RISK</b></div>
              <div className="txn-alert-main">
                <strong>₹{suspicious.amount.toLocaleString('en-IN')}</strong>
                <div><p>{suspicious.merchant}</p><code>{suspicious.id}</code></div>
              </div>
              <button className="danger-wide" onClick={onReportFraud}><Snowflake size={15} /> Fraud hai — block karo</button>
            </div>
          </div>

          <div className="account-grid">
            <div className="account-metric"><span>Branch</span><strong className="compact">{account.branch}</strong></div>
            <div className="account-metric"><span>IFSC</span><strong>{account.ifsc}</strong></div>
            <div className="account-metric"><span>Account</span><strong>{account.accountType}</strong></div>
          </div>

          <div className="ledger">
            <div className="ledger-head"><h3>Recent ledger</h3><span>synthetic</span></div>
            {transactions.slice(0, 4).map((txn) => (
              <div key={txn.id} className={`ledger-row ${txn.risk === 'high' ? 'high-risk' : ''}`}>
                <div><b>{txn.merchant}</b><small>{txn.occurredAt}</small></div>
                <div className={txn.direction === 'debit' ? 'debit' : 'credit'}>{txn.direction === 'debit' ? '−' : '+'}₹{txn.amount.toLocaleString('en-IN')}</div>
                <span className={`txn-status ${txn.status}`}>{txn.status.toUpperCase()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {frozen && <div className="freeze-strip"><ShieldCheck size={14} /> Account FROZEN — SurakshaVoice ne lock kiya. 1930 pe ticket quote kijiye.</div>}
    </section>
  )
}
