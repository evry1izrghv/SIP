import { AudioLines, Ear, Landmark, MessageSquareText, Mic, ShieldCheck, Volume2, Wrench, X } from 'lucide-react'

const stages = [
  { icon: Mic, title: '01 · Voice In', body: 'Browser SpeechRecognition supports Hindi/English input where available. Typed input remains available. No call recording or bank identity check is performed.', sip: 'Browser API' },
  { icon: Ear, title: '02 · Intent + NLU', body: 'A deterministic local Hindi/English intent engine handles the sample fraud, balance, statement, and safety-guidance flows.', sip: 'Local demo logic' },
  { icon: Wrench, title: '03 · Demo Tools', body: 'Synthetic ledger reads and an illustrative risk score. Any freeze/dispute is only a local screen-state simulation after an explicit spoken confirmation.', sip: 'No live actions' },
  { icon: Landmark, title: '04 · Integration Seam', body: 'Future integration concept only. No core-banking API, UPI/payment network, bank, SMS provider, helpline, or reporting portal is connected.', sip: 'Not implemented' },
  { icon: ShieldCheck, title: '05 · Audit + Guardrails', body: 'Local demo log and confirmation state machine. The app does not collect real PINs, OTPs, passwords, CVVs, or card numbers.', sip: 'Local only' },
  { icon: Volume2, title: '06 · Voice Out', body: 'Natural neural voice remains the default path, with sentence chunking and on-device SpeechSynthesis as a fallback if network TTS is unavailable.', sip: 'Natural first' },
]

export default function ArchitectureModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null
  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div className="architecture-modal" role="dialog" aria-modal="true" aria-label="SurakshaVoice architecture" onClick={(event) => event.stopPropagation()}>
        <div className="modal-head">
          <div><p className="eyebrow"><AudioLines size={13} /> Demo architecture · local-only simulation</p><h2>System <span>Architecture</span></h2></div>
          <button className="btn btn-icon" onClick={onClose} aria-label="Close architecture"><X size={18} /></button>
        </div>
        <p className="modal-intro">Voice-in → voice-out through a browser demo pipeline (ASR → intent → local simulation → TTS). The dashboard uses synthetic sample data only; no real banking, payment, notification, helpline, or reporting service is connected. Hindi बोलिए, Hindi सुनेंगे.</p>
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
          <span><MessageSquareText size={14} /> Future integration concepts are documented in docs/BANK_INTEGRATION.md; none are active in this demo.</span>
          <span>Demo flow: sample alert → explicit confirmation → local-only state change → safety guidance.</span>
        </div>
      </div>
    </div>
  )
}
