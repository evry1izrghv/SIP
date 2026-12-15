import { useEffect, useMemo, useRef, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import Header from './components/Header'
import AccountPanel from './components/AccountPanel'
import AgentConsole from './components/AgentConsole'
import AuditPanel from './components/AuditPanel'
import ArchitectureModal from './components/ArchitectureModal'
import { initialAccount, seedAudit, seedTickets, seedTransactions, welcomeMessages } from './data/mockBank'
import { runAgentTurn } from './agent/engine'
import { speak, stopSpeaking, type VoiceProvider } from './lib/tts'
import { detectLanguage } from './lib/detectLanguage'
import type { Account, AuditEvent, ChatMessage, FraudTicket, LanguageCode, LatencyPoint, PendingAction, ToolCall, Transaction, TurnState } from './types'

const STORAGE_KEY = 'surakshavoice-demo-v1'
const DEMO_FRAUD_UTTERANCE_HI = 'Mere account se anjaan ₹45,000 ka UPI transaction hua hai, fraud ho gaya, turant block karo'
const DEMO_FRAUD_UTTERANCE_EN = 'An unknown ₹45,000 UPI transaction happened from my account. This is fraud. Block it now.'

interface PersistedDemo {
  account: Account
  transactions: Transaction[]
  tickets: FraudTicket[]
  audit: AuditEvent[]
  messages: ChatMessage[]
  latencyPoints: LatencyPoint[]
  language: LanguageCode
  pendingAction: PendingAction | null
}

const nowTime = () => new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
const id = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`
const seedLatency: LatencyPoint[] = [{ label: 'T00', ms: 210 }, { label: 'T01', ms: 268 }, { label: 'T02', ms: 342 }]

function readPersisted(): PersistedDemo | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as PersistedDemo) : null
  } catch {
    return null
  }
}

export default function App() {
  const persisted = useMemo(() => (typeof window === 'undefined' ? null : readPersisted()), [])
  const [account, setAccount] = useState<Account>(() => persisted?.account ?? initialAccount)
  const [transactions, setTransactions] = useState<Transaction[]>(() => persisted?.transactions ?? seedTransactions)
  const [tickets, setTickets] = useState<FraudTicket[]>(() => persisted?.tickets ?? seedTickets)
  const [audit, setAudit] = useState<AuditEvent[]>(() => persisted?.audit ?? seedAudit)
  const [messages, setMessages] = useState<ChatMessage[]>(() => persisted?.messages?.length ? persisted.messages : welcomeMessages)
  const [latencyPoints, setLatencyPoints] = useState<LatencyPoint[]>(() => persisted?.latencyPoints?.length ? persisted.latencyPoints : seedLatency)
  const [language, setLanguage] = useState<LanguageCode>(() => persisted?.language ?? 'hi-IN')
  const [voiceProvider, setVoiceProvider] = useState<VoiceProvider>(() => {
    try { return (localStorage.getItem('surakshavoice-voice-provider') as VoiceProvider | null) ?? 'natural' } catch { return 'natural' }
  })
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(() => persisted?.pendingAction ?? null)
  const [toolCalls, setToolCalls] = useState<ToolCall[]>([])
  const [turnState, setTurnState] = useState<TurnState>('idle')
  const [liveTranscript, setLiveTranscript] = useState('')
  const [micError, setMicError] = useState<string | null>(null)
  const [architectureOpen, setArchitectureOpen] = useState(false)
  const recognitionRef = useRef<any>(null)

  const speechSupported = useMemo(
    () => typeof window !== 'undefined' && Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition),
    [],
  )
  const isEmbedded = useMemo(() => {
    try { return window.self !== window.top } catch { return true }
  }, [])
  const openStandalone = () => {
    try { window.open(window.location.href, '_blank', 'noopener,noreferrer') } catch { /* noop */ }
  }

  const stateRef = useRef({ account, transactions, tickets, pendingAction, language, latencyPoints })
  stateRef.current = { account, transactions, tickets, pendingAction, language, latencyPoints }

  useEffect(() => {
    const snapshot: PersistedDemo = { account, transactions, tickets, audit, messages, latencyPoints, language, pendingAction }
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot)) } catch { /* storage full: demo continues in memory */ }
  }, [account, transactions, tickets, audit, messages, latencyPoints, language, pendingAction])

  useEffect(() => () => {
    try { recognitionRef.current?.stop?.() } catch { /* noop */ }
    if (typeof window !== 'undefined') window.speechSynthesis?.cancel()
    stopSpeaking()
  }, [])

  useEffect(() => {
    try { localStorage.setItem('surakshavoice-voice-provider', voiceProvider) } catch { /* noop */ }
  }, [voiceProvider])

  const speakReply = (text: string, lang?: 'hi-IN' | 'en-IN') => {
    speak(text, {
      language: lang ?? stateRef.current.language,
      provider: voiceProvider,
      onStart: () => setTurnState('speaking'),
      onEnd: () => setTurnState((prev) => (prev === 'speaking' ? 'idle' : prev)),
    })
  }

  const handleUserUtterance = (rawText: string) => {
    const transcript = rawText.trim()
    if (!transcript) return
    const detected = detectLanguage(transcript)   // Hindi in -> Hindi out · English in -> English out
    if (detected !== stateRef.current.language) setLanguage(detected)
    const at = nowTime()
    setMessages((prev) => [...prev, { id: id('user'), role: 'user', text: transcript, at }])
    setTurnState('processing')
    setLiveTranscript('')

    const runtime = stateRef.current
    const result = runAgentTurn(transcript, {
      account: runtime.account,
      transactions: runtime.transactions,
      tickets: runtime.tickets,
      pendingAction: runtime.pendingAction,
      language: detected,
    })

    if (result.account) setAccount(result.account)
    if (result.transactions) setTransactions(result.transactions)
    if (result.tickets) setTickets(result.tickets)
    if (result.auditEvents.length) setAudit((prev) => [...result.auditEvents.slice().reverse(), ...prev])
    setPendingAction(result.pendingAction)
    setToolCalls(result.toolCalls)
    setMessages((prev) => [...prev, { id: id('agent'), role: 'agent', text: result.reply, at: nowTime() }])
    setLatencyPoints((prev) => [...prev.slice(-9), { label: `T${String(prev.length + 1).padStart(2, '0')}`, ms: result.latencyMs }])
    speakReply(result.reply, detected)
  }

  const startListening = async () => {
    if (!speechSupported) {
      setMicError('UNSUPPORTED')
      return
    }
    setMicError(null)
    if (turnState === 'speaking') {
      stopSpeaking()
      setTurnState('interrupted')
    }
    try { recognitionRef.current?.abort?.() } catch { /* noop */ }

    // Explicit permission pre-flight: triggers the real browser mic prompt.
    // Embedded iframes (previews) block getUserMedia silently — detect and guide instead.
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        stream.getTracks().forEach((track) => track.stop())
      } else {
        throw new DOMException('mediaDevices unavailable', 'NotSupportedError')
      }
    } catch (err: unknown) {
      const name = (err as DOMException | undefined)?.name ?? 'unknown'
      setMicError(name === 'NotAllowedError' || name === 'SecurityError' ? 'MIC_BLOCKED' : `MIC_ERROR:${name}`)
      setTurnState('idle')
      return
    }

    const Ctor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    const recognition = new Ctor()
    recognition.lang = stateRef.current.language
    recognition.continuous = false
    recognition.interimResults = true
    recognition.maxAlternatives = 1

    recognition.onstart = () => setTurnState('listening')
    recognition.onresult = (event: any) => {
      let interim = ''
      let final = ''
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const chunk = event.results[index][0]?.transcript ?? ''
        if (event.results[index].isFinal) final += chunk
        else interim += chunk
      }
      setLiveTranscript(final || interim)
      if (final.trim()) {
        recognition.stop()
        handleUserUtterance(final)
      }
    }
    recognition.onerror = (event: any) => {
      const code = event?.error ?? 'unknown'
      setMicError(code === 'not-allowed' || code === 'service-not-allowed' ? 'MIC_BLOCKED' : `MIC_ERROR:${code}`)
      setTurnState('idle')
    }
    recognition.onend = () => {
      setLiveTranscript('')
      setTurnState((prev) => (prev === 'listening' ? 'idle' : prev))
    }

    recognitionRef.current = recognition
    recognition.start()
  }

  const handleMic = () => {
    if (turnState === 'listening') {
      try { recognitionRef.current?.stop?.() } catch { /* noop */ }
      setTurnState('idle')
      return
    }
    startListening()
  }

  const resetDemo = () => {
    if (typeof window !== 'undefined') window.speechSynthesis?.cancel()
    stopSpeaking()
    try { recognitionRef.current?.abort?.() } catch { /* noop */ }
    localStorage.removeItem(STORAGE_KEY)
    setAccount(initialAccount)
    setTransactions(seedTransactions)
    setTickets(seedTickets)
    setAudit(seedAudit)
    setMessages(welcomeMessages)
    setLatencyPoints(seedLatency)
    setPendingAction(null)
    setToolCalls([])
    setLiveTranscript('')
    setMicError(null)
    setTurnState('idle')
  }

  const judgeDemo = () => {
    resetDemo()
    window.setTimeout(() => handleUserUtterance(stateRef.current.language === 'hi-IN' ? DEMO_FRAUD_UTTERANCE_HI : DEMO_FRAUD_UTTERANCE_EN), 420)
  }

  const reportFraud = () => handleUserUtterance(DEMO_FRAUD_UTTERANCE_HI)
  const testVoice = () => speakReply(stateRef.current.language === 'hi-IN'
    ? 'Namaste Raghav. Main SurakshaVoice hoon. Aapki voice assistant ready hai.'
    : 'Hello Raghav. I am SurakshaVoice. Your secure voice assistant is ready.')

  return (
    <div className="app-shell">
      <Header onOpenArchitecture={() => setArchitectureOpen(true)} onJudgeDemo={judgeDemo} onReset={resetDemo} />

      <div className="sim-ribbon" role="note">
        <ShieldCheckIcon /> <b>Educational SIP demo.</b> Fictional bank, synthetic ledger, demo PIN 1234. No real money, real KYC, OTP, UPI or account freeze is used.
      </div>

      <section className="masthead" aria-label="Project thesis">
        <div className="masthead-rule"><span>Case № 045 — Gwalior · 16:32 IST</span><span>Voice prototype, not a licensed bank</span></div>
        <h1>The <em>₹45,000</em> minute.</h1>
        <p>In under a minute, panic becomes a frozen account, a dispute ticket and a 1930 call plan — spoken, not typed.</p>
      </section>

      <main className="main-grid">
        <AccountPanel account={account} transactions={transactions} onReportFraud={reportFraud} />
        <AgentConsole
          messages={messages}
          toolCalls={toolCalls}
          turnState={turnState}
          liveTranscript={liveTranscript}
          language={language}
          voiceProvider={voiceProvider}
          onVoiceProviderChange={setVoiceProvider}
          onTestVoice={testVoice}
          speechSupported={speechSupported}
          micError={micError}
          isEmbedded={isEmbedded}
          onOpenStandalone={openStandalone}
          latencyPoints={latencyPoints}
          onLanguageChange={setLanguage}
          onMic={handleMic}
          onSend={handleUserUtterance}
          onJudgeDemo={judgeDemo}
        />
      </main>

      <AuditPanel audit={audit} tickets={tickets} />

      <footer className="app-footer">
        <span><b>SurakshaVoice</b> · MITS Gwalior SIP 2026 · IoT Department · Banking & Finance Domain</span>
        <span>Faculty: Dr. Aftab Ahmed Ansari · Student Mentors: Piyush Paliya, Sneha Narwaria, Tamanna Sharma</span>
        <span>Team: Raghav Parashar · BTAI25O1104</span>
      </footer>

      <ArchitectureModal open={architectureOpen} onClose={() => setArchitectureOpen(false)} />
    </div>
  )
}

function ShieldCheckIcon() {
  return <span className="ribbon-icon" aria-hidden="true"><ShieldCheck size={18} /></span>
}
