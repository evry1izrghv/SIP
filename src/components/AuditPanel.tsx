import { ChevronDown, ScrollText, ShieldCheck, Ticket } from 'lucide-react'
import type { AuditEvent, FraudTicket } from '../types'

interface AuditPanelProps {
  audit: AuditEvent[]
  tickets: FraudTicket[]
}

export default function AuditPanel({ audit, tickets }: AuditPanelProps) {
  return (
    <details className="guardian">
      <summary>
        <ScrollText size={14} />
        <span><b>Guardian log</b> — audit trail, fraud tickets &amp; 1930 SOP</span>
        <em>{audit.length} events · {tickets.length} ticket{tickets.length === 1 ? '' : 's'}</em>
        <ChevronDown size={16} className="guardian-chevron" />
      </summary>
      <div className="guardian-body">
        <div className="guardian-col">
          <div className="guardian-head"><ScrollText size={13} /> Audit trail</div>
          <ul className="audit-list">
            {audit.slice(0, 14).map((event) => (
              <li key={event.id} className={`audit-item ${event.severity}`}>
                <div><b>{event.action}</b><p>{event.detail}</p></div>
                <time>{event.at}</time>
              </li>
            ))}
          </ul>
        </div>
        <div className="guardian-col">
          <div className="guardian-head"><Ticket size={13} /> Fraud tickets</div>
          <div className="ticket-list">
            {tickets.map((ticket) => (
              <div key={ticket.id} className="ticket-card">
                <div className="ticket-card-head"><b>{ticket.id}</b><span>{ticket.status}</span></div>
                <p>₹{ticket.amount.toLocaleString('en-IN')} · {ticket.transactionId}</p>
                <ol>{ticket.timeline.map((step) => <li key={step}>{step}</li>)}</ol>
              </div>
            ))}
          </div>
          <div className="sop-card"><ShieldCheck size={13} /><b>Golden hour SOP</b><p>1930 call karo → ticket number bolo → bank app se freeze → cybercrime.gov.in par complaint.</p></div>
        </div>
      </div>
    </details>
  )
}
