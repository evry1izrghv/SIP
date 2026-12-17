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
        <span><b>Guardian log</b> — local demo audit &amp; safety guidance</span>
        <em>{audit.length} events · {tickets.length} demo ticket{tickets.length === 1 ? '' : 's'}</em>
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
          <div className="guardian-head"><Ticket size={13} /> Local demo tickets</div>
          <div className="ticket-list">
            {tickets.map((ticket) => (
              <div key={ticket.id} className="ticket-card">
                <div className="ticket-card-head"><b>{ticket.id}</b><span>DEMO ONLY · {ticket.status}</span></div>
                <p>₹{ticket.amount.toLocaleString('en-IN')} · {ticket.transactionId}</p>
                <ol>{ticket.timeline.map((step) => <li key={step}>{step}</li>)}</ol>
              </div>
            ))}
          </div>
          <div className="sop-card"><ShieldCheck size={13} /><b>For a real incident</b><p>Contact your bank using a verified channel and call 1930 yourself. This app cannot call, freeze an account, send notifications, or submit a report.</p></div>
        </div>
      </div>
    </details>
  )
}
