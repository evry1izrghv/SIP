import { FileText, ScrollText, Siren, ShieldCheck } from 'lucide-react'
import type { AuditEvent, FraudTicket } from '../types'

const iconFor = (severity: AuditEvent['severity']) => {
  if (severity === 'critical') return <Siren size={14} />
  if (severity === 'warn') return <FileText size={14} />
  if (severity === 'success') return <ShieldCheck size={14} />
  return <ScrollText size={14} />
}

export default function AuditPanel({ audit, tickets }: { audit: AuditEvent[]; tickets: FraudTicket[] }) {
  return (
    <section className="audit-grid">
      <div className="panel audit-panel">
        <div className="panel-heading compact">
          <div><p className="eyebrow">03 — The case file</p><h2>Evidence &amp; <span>trail</span></h2></div>
          <span className="sim-chip">On device</span>
        </div>
        <ol className="audit-list">
          {audit.slice(0, 7).map((event) => (
            <li key={event.id} className={`audit-item ${event.severity}`}>
              <span className="audit-icon">{iconFor(event.severity)}</span>
              <div><b>{event.action}</b><p>{event.detail}</p></div>
              <time>{event.at}</time>
            </li>
          ))}
        </ol>
      </div>

      <div className="panel ticket-panel">
        <div className="panel-heading compact">
          <div><p className="eyebrow">04 — Resolution desk</p><h2>Tickets & <span>1930</span></h2></div>
        </div>
        <div className="ticket-list">
          {tickets.map((ticket) => (
            <article key={ticket.id} className="ticket-card">
              <div className="ticket-card-head"><b>{ticket.id}</b><span>{ticket.status}</span></div>
              <p>₹{ticket.amount.toLocaleString('en-IN')} · {ticket.transactionId}</p>
              <ol>{ticket.timeline.slice(0, 4).map((step) => <li key={step}>{step}</li>)}</ol>
            </article>
          ))}
        </div>
        <div className="sop-card">
          <b>Golden hour playbook</b>
          <p>1) 1930 helpline → 2) freeze done by agent → 3) cybercrime.gov.in complaint → 4) bank dispute SMS with ticket ID.</p>
        </div>
      </div>
    </section>
  )
}
