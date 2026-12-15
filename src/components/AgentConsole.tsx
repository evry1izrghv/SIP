import { useState } from 'react'
import { AudioLines, Bot, ChevronRight, Cpu, Laptop, Mic, MicOff, Send, Square, UserRound, Volume2, Wand2, Waves } from 'lucide-react'
import { quickPrompts } from '../data/mockBank'
import type { VoiceProvider } from '../lib/tts'
import type { ChatMessage, LanguageCode, LatencyPoint, ToolCall, TurnState } from '../types'

interface AgentConsoleProps {
  messages: ChatMessage[]
  toolCalls: ToolCall[]
  turnState: TurnState
  liveTranscript: string
  language: LanguageCode
  voiceProvider: VoiceProvider
  onVoiceProviderChange: (provider: VoiceProvider) => void
  onTestVoice: () => void
  speechSupported: boolean
  micError: string | null
  isEmbedded: boolean
  onOpenStandalone: () => void
  latencyPoints: LatencyPoint[]
  onLanguageChange: (language: LanguageCode) => void
  onMic: () => void
  onSend: (text: string) => void
  onJudgeDemo: () => void
}

const stateLabel: Record<TurnState, string> = {
  idle: 'IDLE',
  listening: 'LISTENING',
  processing: 'THINKING',
  speaking: 'SPEAKING',
  interrupted: 'INTERRUPTED',
}

export default function AgentConsole(props: AgentConsoleProps) {
  const {
    messages, toolCalls, turnState, liveTranscript, language, voiceProvider, onVoiceProviderChange, onTestVoice, speechSupported, micError, isEmbedded, onOpenStandalone, latencyPoints,
    onLanguageChange, onMic, onSend, onJudgeDemo,
  } = props
  const [draft, setDraft] = useState('')
  const listening = turnState === 'listening'
  const speaking = turnState === 'speaking'

  const submit = (text: string) => {
    const clean = text.trim()
    if (!clean) return
    onSend(clean)
    setDraft('')
  }

  const latestLatency = latencyPoints[latencyPoints.length - 1]

  return (
    <section className="panel agent-console" aria-label="SurakshaVoice voice agent console">
      <div className="panel-heading agent-heading">
        <div>
          <p className="eyebrow">02 — The front desk</p>
          <h2>SurakshaVoice <span>at the counter</span></h2>
        </div>
        <div className={`turn-state ${turnState}`}><span className="pulse-dot" />{stateLabel[turnState]}</div>
      </div>

      <div className="agent-statusbar">
        <div className="provider-pill"><Cpu size={14} /><span>Safety</span><b>PIN step-up on</b></div>
        <div className="latency-pill"><Waves size={14} /><span>Last reply</span><b>{latestLatency ? `${latestLatency.ms} ms` : '—'}</b></div>
        <div className="voice-provider" role="group" aria-label="Voice output">
          <span className="voice-label">Voice</span>
          <button className={voiceProvider === 'natural' ? 'active' : ''} onClick={() => onVoiceProviderChange('natural')} title="Natural Indian voice via neural TTS, falls back to device voice offline"><AudioLines size={13} />Natural</button>
          <button className={voiceProvider === 'system' ? 'active' : ''} onClick={() => onVoiceProviderChange('system')} title="Use the operating system speech voice"><Laptop size={13} />Device</button>
          <button className="voice-preview" onClick={onTestVoice} title="Preview voice"><Volume2 size={13} />Preview</button>
        </div>
        <div className="lang-toggle" role="group" aria-label="Voice language">
          {(['hi-IN', 'en-IN'] as LanguageCode[]).map((code) => (
            <button key={code} className={language === code ? 'active' : ''} onClick={() => onLanguageChange(code)}>{code === 'hi-IN' ? 'हिन्दी' : 'EN'}<small>{code === 'hi-IN' ? 'India' : 'India'}</small></button>
          ))}
        </div>
      </div>

      <div className={`mic-stage ${listening ? 'listening' : ''} ${speaking ? 'speaking' : ''}`}>
        <div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit orbit-three" />
        <button className="mic-button" onClick={onMic} aria-label={listening ? 'Stop listening' : 'Start voice input'}>
          {listening ? <Square size={34} fill="currentColor" /> : <Mic size={38} />}
        </button>
        <div className="voice-caption">
          {listening ? 'Sun raha hoon… boliye' : speaking ? 'SurakshaVoice bol raha hai…' : 'Mic dabaiye ya seedha type kijiye'}
        </div>
        <div className="waveform" aria-hidden="true">{Array.from({ length: 34 }).map((_, i) => <i key={i} style={{ animationDelay: `${i * 55}ms` }} />)}</div>
        {!speechSupported && <div className="mic-warning"><MicOff size={14} /> Browser speech API missing — use Judge Demo or typed input.</div>}
        {isEmbedded && (
          <div className="mic-help">
            <b><MicOff size={13} /> Mic is blocked inside this embedded preview.</b>
            <span>Preview iframes don’t get microphone permission — that’s why no “Allow mic” button appears. Open the app directly in Chrome:</span>
            <button type="button" className="mini-btn" onClick={onOpenStandalone}>Open SurakshaVoice in a new tab ↗</button>
          </div>
        )}
        {micError === 'MIC_BLOCKED' && (
          <div className="mic-help mic-help--blocked">
            <b><MicOff size={13} /> Mic permission denied.</b>
            <span>Chrome mein: address bar ka <b>lock icon</b> → <b>Site settings</b> → <b>Microphone</b> → <b>Allow</b> → page reload. Phir mic dabaiye.</span>
            <span>Ya Judge Demo / typed input se chalayein — voice bina mic ke bhi test ho sakti hai.</span>
            <button type="button" className="mini-btn" onClick={onOpenStandalone}>Open in a new tab ↗</button>
          </div>
        )}
        {micError && micError !== 'MIC_BLOCKED' && <div className="mic-warning"><MicOff size={14} /> {micError === 'MIC_ERROR:audio-capture' ? 'Mic kisi aur app me use ho raha hai — release karke dubara try karo.' : micError === 'UNSUPPORTED' ? 'This browser has no SpeechRecognition — use Chrome Android/desktop.' : `Mic error (${micError.replace('MIC_ERROR:', '')}) — typed input still works.`}</div>}
        {liveTranscript && <div className="interim-transcript"><span>Listening…</span>{liveTranscript}</div>}
      </div>

      <div className="chat-window" aria-label="Conversation transcript">
        {messages.map((message) => (
          <div key={message.id} className={`chat-bubble ${message.role}`}>
            <div className="chat-meta">{message.role === 'agent' ? <Bot size={14} /> : <UserRound size={14} />}<span>{message.role === 'agent' ? 'SurakshaVoice' : 'Raghav'}</span><time>{message.at}</time></div>
            <p>{message.text}</p>
          </div>
        ))}
      </div>

      <form className="command-row" onSubmit={(event) => { event.preventDefault(); submit(draft) }}>
        <ChevronRight className="command-caret" size={18} />
        <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Say it or type it — ₹45,000 gaya, block karo…" aria-label="Type a banking command" />
        <button type="submit" className="send-button" aria-label="Send command"><Send size={18} /></button>
      </form>

      <div className="quick-prompts" aria-label="Judge quick prompts">
        {quickPrompts.map((prompt) => <button key={prompt} onClick={() => onSend(prompt)}><Wand2 size={12} />{prompt}</button>)}
        <button className="judge-chip" onClick={onJudgeDemo}>Judge Demo Script</button>
      </div>

      <div className="tool-panel">
        <div className="tool-panel-head"><span><Cpu size={13} /> Tool calls & guardrails</span><b>{toolCalls.length} calls</b></div>
        <div className="tool-list">
          {toolCalls.length === 0 ? <p className="tool-empty">Every safeguard — verification, ledger scan, PIN, freeze, ticket — appears here live.</p> : toolCalls.map((tool) => (
            <div className="tool-call" key={tool.id}>
              <span className="tool-status" />
              <div><b>{tool.label}</b><small>{tool.detail}</small></div>
              <code>{tool.latencyMs}ms</code>
            </div>
          ))}
        </div>
      </div>

      <div className="latency-strip" aria-label="Latency history">
        <div className="latency-strip-head"><span>Latency budget</span><em>target &lt; 800ms after ASR</em></div>
        <svg viewBox="0 0 260 54" role="img" aria-label="Turn latency sparkline">
          <polyline className="sparkline" points={latencyPoints.map((p, i) => `${(i / Math.max(1, latencyPoints.length - 1)) * 248 + 6},${50 - Math.min(46, p.ms / 18)}`).join(' ')} />
        </svg>
        <div className="latency-labels">{latencyPoints.slice(-4).map((p) => <span key={`${p.label}-${p.ms}`}>{p.label}<b>{p.ms}ms</b></span>)}</div>
      </div>
    </section>
  )
}
