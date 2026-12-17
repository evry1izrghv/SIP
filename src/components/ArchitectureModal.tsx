import { AudioLines, Ear, Landmark, MessageSquareText, Mic, ShieldCheck, Volume2, Wrench, X } from 'lucide-react'

const stages = [
  { icon: Mic, title: '01 · Voice In', body: 'Browser Web Speech ASR, hi-IN/en-IN auto-detected per utterance. Hindi in → Hindi out, English in → English out. Barge-in cancels TTS.', sip: 'SIP S1' },
  { icon: Ear, title: '02 · Intent + NLU', body: 'Deterministic Hindi/English keyword engine in src/agent/engine.ts — no black-box guessing. Low confidence → safe fallback, never a wrong freeze.', sip: 'SIP S4' },
  { icon: Wrench, title: '03 · Bank Tools (15)', body: 'Ledger read, risk score 92/100, PIN step-up, freeze, dispute flag, fraud ticket, 1930 golden-hour checklist. Every write needs explicit confirm.', sip: 'SIP S1 tools' },
  { icon: Landmark, title: '04 · Core Banking Seam', body: 'Two seams only: read = LedgerAdapter (mockRaghav ledger today → CBS read API), write = idempotency-keyed tool API. No agent changes at swap time.', sip: 'Day 1 cascade' },
  { icon: ShieldCheck, title: '05 · Audit + Guardrails', body: 'Append-only audit trail (WORM in prod), confirmation state machine, explicit demo confirmation, prompt-injection patterns, 1930 hand-off. Nothing moves on interpretation alone.', sip: 'Day 7 machine' },
  { icon: Volume2, title: '06 · Voice Out', body: 'Natural Indian neural voice (Google endpoint) with sentence chunking; falls back to on-device SpeechSynthesis offline. Voice quality and availability depend on the provider and device.', sip: 'SIP S3' },
]

export default function ArchitectureModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null
  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div className="architecture-modal" role="dialog" aria-modal="true" aria-label="SurakshaVoice architecture" onClick={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div><p className="eyebrow"><AudioLines size={13} /> Enterprise / bank-grade integration — SIP S1→S4, Day 1→Day 7</p><h2>System <span>Architecture</span></h2></div>
          <button className="btn btn-icon" onClick={onClose} aria-label="Close architecture"><X size={18} /></button>
        </div>
        <p className="modal-intro">Voice-in → voice-out, bank-grade. Cascaded pipeline (ASR → NLU → Tools → TTS) with a four-state turn machine: <b>Idle → Listening → Processing → Speaking</b>, plus <b>Interrupted</b> on barge-in. Language mirrors automatically — Hindi बोलिए, Hindi सुनेंगे.</p>
        <div className="architecture-flow">
          {stages.map((stage, index) => (
            <div className="arch-stage" key={stage.title}>
              <span className="arch-index">0{index + 1}</span>
              <stage.icon size={22} />
              <b>{stage.title}</b>
              <p>{stage.body}</p>
              <em className="arch-sip">{stage.sip}</em>
            </div>
          ))}
        </div>
        <div className="modal-foot">
          <span><MessageSquareText size={14} /> Integration seams: LedgerAdapter (read) + Tool API (write, idempotency-keyed) + WORM audit — see docs/BANK_INTEGRATION.md.</span>
          <span>Exhibition: Judge Demo → show latency strip → architecture modal → Q&amp;A. 18 Dec 2026.</span>
        </div>
      </div>
    </div>
  )
}
