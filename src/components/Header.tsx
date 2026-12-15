import { Landmark, Play, RotateCcw, Building2 } from 'lucide-react'

interface HeaderProps {
  onOpenArchitecture: () => void
  onJudgeDemo: () => void
  onReset: () => void
}

export default function Header({ onOpenArchitecture, onJudgeDemo, onReset }: HeaderProps) {
  return (
    <header className="topbar">
      <div className="brand-lockup">
        <div className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 48 48" role="img" aria-label="SurakshaVoice vault and voice mark">
            <rect x="2.5" y="2.5" width="43" height="43" fill="#08251d" stroke="#d7c388" strokeWidth="2" />
            <circle cx="24" cy="24" r="12.2" fill="none" stroke="#d7c388" strokeWidth="1.7" />
            <path d="M19 20.5v7M24 15.5v17M29 20.5v7" fill="none" stroke="#f6f1e5" strokeWidth="2.15" strokeLinecap="square" />
          </svg>
        </div>
        <div>
          <div className="brand-name">SurakshaVoice <span>AI</span></div>
          <div className="brand-tagline">The 60-Second UPI Fraud Shield · SIP 2026</div>
        </div>
      </div>

      <div className="top-badges" aria-label="Project context">
        <span className="badge badge-violet"><Landmark size={13} /> Banking & Finance</span>
        <span className="badge badge-blue">SIP 2026 · MITS</span>
        <span className="badge badge-green">Simulated Demo</span>
      </div>

      <div className="top-actions">
        <button className="btn btn-ghost" onClick={onOpenArchitecture}><Building2 size={16} /> Architecture</button>
        <button className="btn btn-primary" onClick={onJudgeDemo}><Play size={16} fill="currentColor" /> Judge Demo</button>
        <button className="btn btn-icon" onClick={onReset} title="Reset demo state" aria-label="Reset demo state"><RotateCcw size={17} /></button>
      </div>
    </header>
  )
}
