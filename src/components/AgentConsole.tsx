import { useEffect, useRef, useState } from 'react'
import { AudioLines, Bot, ChevronDown, Mic, MicOff, Send, Square, UserRound, Volume2, Wand2, Zap } from 'lucide-react'
import { quickPrompts } from '../data/mockBank'
import type { ChatMessage, LanguageCode, LatencyPoint, ToolCall, TurnState } from '../types'

interface AgentConsoleProps {
  messages: ChatMessage[]
  toolCalls: ToolCall[]
  turnState: TurnState
  liveTranscript: string
  language: LanguageCode
  voiceSelectValue: string
  onVoiceSelect: (value: string) => void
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
  idle: 'Ready',
  listening: 'Listening',
  processing: 'Thinking',
  speaking: 'Speaking',
  interrupted: 'Interrupted',
}

export default function AgentConsole(props: AgentConsoleProps) {
  const {
    messages, toolCalls, turnState, liveTranscript, language, voiceSelectValue, onVoiceSelect, onTestVoice, speechSupported, micError, isEmbedded, onOpenStandalone, latencyPoints,
    onLanguageChange, onMic, onSend, onJudgeDemo,
  } = props
  const [draft, setDraft] = useState('')
  const chatRef = useRef<HTMLDivElement | null>(null)
  const listening = turnState === 'listening'
  const speaking = turnState === 'speaking'
  const isEmpty = messages.length <= 1
  const latestLatency = latencyPoints[latencyPoints.length - 1]

  useEffect(() => {
    const el = chatRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length, turnState])

  const submit = (text: string) => {
    const clean = text.trim()
    if (!clean) return
    onSend(clean)
    setDraft('')
  }

  return (
    <section className={`console ${isEmpty ? 'is-empty' : ''}`} aria-label="SurakshaVoice conversation">
      <div className="console-topbar">
        <div className={`turn-state ${turnState}`}><span className="pulse-dot" />{stateLabel[turnState]}{latestLatency && turnState === 'idle' ? <em>· {latestLatency.ms}ms</em> : null}</div>
        <div className="console-controls">
          <div className="lang-toggle" role="group" aria-label="Language">
            <button className={language === 'hi-IN' ? 'active' : ''} onClick={() => onLanguageChange('hi-IN')}>हिं</button>
            <button className={language === 'en-IN' ? 'active' : ''} onClick={() => onLanguageChange('en-IN')}>EN</button>
          </div>
          <label className="voice-select-wrap" title="Voice">
            <AudioLines size={14} />
            <select value={voiceSelectValue} onChange={(event) => onVoiceSelect(event.target.value)} aria-label="Voice">
              <option value="nova">Nova · natural</option>
              <option value="shimmer">Shimmer · soft</option>
              <option value="onyx">Onyx · calm male</option>
              <option value="echo">Echo · deep male</option>
              <option value="alloy">Alloy · neutral</option>
              <option value="device">Device voice</option>
            </select>
          </label>
          <button className="icon-btn small" onClick={onTestVoice} title="Preview voice" aria-label="Preview voice"><Volume2 size={15} /></button>
        </div>
      </div>

      {!speechSupported && <div className="mic-note"><MicOff size={13} /> SpeechRecognition nahi mila — typed input + Judge Demo chalega. Chrome Android/desktop best hai.</div>}
      {isEmbedded && (
        <div className="mic-note strong">
          <MicOff size={13} />
          <div><b>Embedded preview me mic block hai.</b><span> Ye iframe rule hai — koi “Allow” button nahi dikhega. App ko seedha Chrome tab me kholo:</span></div>
          <button type="button" className="mini-btn" onClick={onOpenStandalone}>Open SurakshaVoice ↗</button>
        </div>
      )}
      {micError === 'MIC_BLOCKED' && (
        <div className="mic-note danger">
          <MicOff size={13} />
          <div><b>Mic permission denied.</b><span> Address bar ka lock icon → Site settings → Microphone → Allow → reload.</span></div>
          <button type="button" className="mini-btn" onClick={onOpenStandalone}>New tab ↗</button>
        </div>
      )}
      {micError && micError !== 'MIC_BLOCKED' && <div className="mic-note"><MicOff size={13} /> {micError === 'MIC_ERROR:audio-capture' ? 'Mic doosri app me busy hai — release karke try karo.' : micError === 'UNSUPPORTED' ? 'Is browser me SpeechRecognition nahi hai — typed input use karo.' : `Mic error (${micError.replace('MIC_ERROR:', '')}) — typed input kaam karta hai.`}</div>}

      {isEmpty ? (
        <div className="hero">
          <button className={`hero-mic ${listening ? 'listening' : ''}`} onClick={onMic} aria-label={listening ? 'Stop listening' : 'Start voice input'}>
            {listening ? <Square size={30} fill="currentColor" /> : <Mic size={32} />}
            <span className="hero-mic-ring" />
          </button>
          <h1>Bolo. <em>Main sun raha hoon.</em></h1>
          <p>Kuch bhi puchiye — fraud, balance, duniya bhar ke sawaal. Hindi ya English mein jawab; voice quality device aur service par depend karti hai.<br />Fraud emergency mein bas boliye: <b>“anjaan transaction hui, block karo.”</b></p>
          <div className="hero-actions">
            <button className="judge-btn solid" onClick={onJudgeDemo}><Wand2 size={15} /> Judge Demo — 60 sec fraud freeze</button>
          </div>
        </div>
      ) : (
        <div className="chat-window" ref={chatRef} aria-label="Conversation">
          {messages.map((message) => (
            <div key={message.id} className={`bubble-row ${message.role}`}>
              <div className="bubble-avatar" aria-hidden="true">{message.role === 'agent' ? <Bot size={16} /> : <UserRound size={16} />}</div>
              <div className="bubble">
                <p>{message.text}</p>
                <time>{message.at}</time>
              </div>
            </div>
          ))}
          {turnState === 'processing' && (
            <div className="bubble-row agent">
              <div className="bubble-avatar" aria-hidden="true"><Bot size={16} /></div>
              <div className="bubble typing" aria-label="Thinking"><span className="dot" /><span className="dot" /><span className="dot" /></div>
            </div>
          )}
          {liveTranscript && <div className="interim-transcript"><span>Sun raha hoon</span>{liveTranscript}</div>}
        </div>
      )}

      <form className="composer" onSubmit={(event) => { event.preventDefault(); submit(draft) }}>
        <button type="button" className={`composer-mic ${listening ? 'listening' : ''} ${speaking ? 'speaking' : ''}`} onClick={onMic} aria-label={listening ? 'Stop listening' : 'Start voice input'}>
          {listening ? <Square size={20} fill="currentColor" /> : <Mic size={22} />}
        </button>
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={language === 'hi-IN' ? 'Kuch bhi puchiye… ya “fraud ho gaya, block karo”' : 'Ask anything… or “fraud, block my account”'}
          aria-label="Type your message"
        />
        <button type="submit" className="send-button" aria-label="Send"><Send size={18} /></button>
      </form>

      <div className="chip-row" aria-label="Quick prompts">
        {quickPrompts.map((prompt) => <button key={prompt} onClick={() => onSend(prompt)}>{prompt}</button>)}
      </div>

      <details className="tools">
        <summary><Zap size={13} /> Safety checks this turn · {toolCalls.length} tool call{toolCalls.length === 1 ? '' : 's'}<ChevronDown size={14} className="tools-chevron" /></summary>
        <div className="tool-list">
          {toolCalls.length === 0 ? <p className="tool-empty">Har turn ke guardrails — sample ledger → confirmation → simulated freeze → local ticket — yahan dikhte hain.</p> : toolCalls.map((tool) => (
            <div className="tool-call" key={tool.id}>
              <span className={`tool-status ${tool.status}`} />
              <div><b>{tool.label}</b><small>{tool.detail}</small></div>
              <code>{tool.latencyMs}ms</code>
            </div>
          ))}
        </div>
      </details>
    </section>
  )
}
