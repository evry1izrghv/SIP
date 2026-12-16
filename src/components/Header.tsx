import { Play, RotateCcw, Waypoints } from 'lucide-react'

interface HeaderProps {
  onOpenArchitecture: () => void
  onJudgeDemo: () => void
  onReset: () => void
}

export default function Header({ onOpenArchitecture, onJudgeDemo, onReset }: HeaderProps) {
  return (
    <header className="topbar">
      <div className="brand-lockup">
        <img className="brand-mark" src="/icons/icon-192.jpg" alt="SurakshaVoice logo" width={40} height={40} />
        <div>
          <div className="brand-name">Suraksha<em>Voice</em></div>
          <div className="brand-tagline">UPI Fraud Shield · Voice-first</div>
        </div>
      </div>

      <div className="top-actions">
        <button className="icon-btn" onClick={onOpenArchitecture} title="Architecture" aria-label="Architecture"><Waypoints size={17} /></button>
        <button className="judge-btn" onClick={onJudgeDemo}><Play size={14} fill="currentColor" /> Judge Demo</button>
        <button className="icon-btn" onClick={onReset} title="Reset demo" aria-label="Reset demo"><RotateCcw size={16} /></button>
      </div>
    </header>
  )
}
