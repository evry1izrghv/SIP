import { useEffect, useMemo, useRef, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import Header from './components/Header'
import AccountPanel from './components/AccountPanel'
import AgentConsole from './components/AgentConsole'
import AuditPanel from './components/AuditPanel'
import ArchitectureModal from './components/ArchitectureModal'
import { initialAccount, seedAudit, seedTickets, seedTransactions, welcomeMessages } from './data/mockBank'
import { runAgentTurn } from './agent/engine'
import { speak, stopSpeaking, type VoiceId, type VoiceProvider } from './lib/tts'
import { detectLanguage } from './lib/detectLanguage'
import { askGeneralLLM, type LlmChatTurn } from './lib/llm'
import type { Account, AuditEvent, ChatMessage, FraudTicket, LanguageCode, LatencyPoint, PendingAction, ToolCall, Transaction, TurnState } from './types'

const STORAGE_KEY = 'surakshavoice-demo-v2'
const DEMO_FRAUD_UTTERANCE_HI = 'Demo mein ek sample ₹45,000 UPI transaction hai. Fraud response simulation dikhao.'
const DEMO_FRAUD_UTTERANCE_EN = 'Show the fraud-response simulation for the sample ₹45,000 UPI transaction in this demo.'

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
const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36)}`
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
  const [voiceId, setVoiceId] = useState<VoiceId>(() => {
    try { return (localStorage.getItem('surakshavoice-voice-id') as VoiceId | null) ?? 'nova' } catch { return 'nova' }
  })
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(() => persisted?.pendingAction ?? null)
  const [toolCalls, setToolCalls] = useState<ToolCall[]>([])
  const [turnState, setTurnState] = useState<TurnState>('idle')
  const [liveTranscript, setLiveTranscript] = useState('')
  const [micError, setMicError] = useState<string | null>(null)
  const [architectureOpen, setArchitectureOpen] = useState(false)
  const recognitionRef = useRef<any>(null)
  const historyRef = useRef<LlmChatTurn[]>([])

  const speechSupported = useMemo(
    () => typeof window !== 'undefined' && Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition),
    [],
  )
  const isEmbedded = useMemo(() => {
    try { return window.self !== window.top } catch { return true }
  }, [])
  const isDesktop = () => typeof window !== 'undefined' && window.innerWidth >= 1024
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
    try {
      localStorage.setItem('surakshavoice-voice-provider', voiceProvider)
      localStorage.setItem('surakshavoice-voice-id', voiceId)
    } catch { /* noop */ }
  }, [voiceProvider, voiceId])

  const speakReply = (text: string, lang?: 'hi-IN' | 'en-IN') => {
    speak(text, {
      language: lang ?? stateRef.current.language,
      provider: voiceProvider,
      voiceId,
      onStart: () => setTurnState('speaking'),
      onEnd: () => setTurnState((prev) => (prev === 'speaking' ? 'idle' : prev)),
    })
  }

  const handleUserUtterance = async (rawText: string) => {
    const transcript = rawText.trim()
    if (!transcript) return
    const detected = detectLanguage(transcript)   // Hindi in → Hindi out · English in → English out
    if (detected !== stateRef.current.language) setLanguage(detected)
    const at = nowTime()
    setMessages((prev) => [...prev, { id: id('user'), role: 'user', text: transcript, at }])
    historyRef.current = [...historyRef.current, { role: 'user' as const, text: transcript }].slice(-12)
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

    const replyAt = nowTime()
    const finishLocal = (reply: string, calls: ToolCall[], events: AuditEvent[], latencyMs: number) => {
      setMessages((prev) => [...prev, { id: id('agent'), role: 'agent', text: reply, at: replyAt }])
      historyRef.current = [...historyRef.current, { role: 'agent' as const, text: reply }].slice(-12)
      setToolCalls(calls)
      if (events.length) setAudit((prev) => [...events.slice().reverse(), ...prev])
      setLatencyPoints((prev) => [...prev.slice(-9), { label: `T${String(prev.length + 1).padStart(2, '0')}`, ms: latencyMs }])
      speakReply(reply, detected)
    }

    if (result.matched) {
      if (result.account) setAccount(result.account)
      if (result.transactions) setTransactions(result.transactions)
      if (result.tickets) setTickets(result.tickets)
      setPendingAction(result.pendingAction)
      finishLocal(result.reply, result.toolCalls, result.auditEvents, result.latencyMs)
      return
    }

    // No banking intent matched → general assistant (free hosted LLM), like ChatGPT.
    const llmStart = performance.now()
    try {
      const reply = await askGeneralLLM(transcript, detected, historyRef.current.slice(0, -1))
      const llmMs = Math.round(performance.now() - llmStart)
      const llmTool: ToolCall = {
        id: uid('tool-general-assistant'),
        name: 'general_assistant',
        label: 'General assistant (hosted LLM)',
        latencyMs: llmMs,
        status: 'success',
        detail: 'Answered by a free hosted general-purpose model. Banking actions stay on the local guardrail engine.',
      }
      const llmAudit: AuditEvent = {
        id: uid('aud'),
        at: replyAt,
        actor: 'SurakshaVoice',
        action: 'GENERAL_ASSIST',
        detail: `General query answered via hosted LLM: ${transcript.slice(0, 80)}`,
        severity: 'info',
      }
      setPendingAction(null)
      finishLocal(reply, [llmTool], [llmAudit], llmMs)
    } catch {
      // LLM unreachable (offline / endpoint blocked) → honest degradation to local knowledge.
      const offlineNote = detected === 'hi-IN'
        ? 'General assistant abhi unreachable hai (network/endpoint) — sirf banking intents available hain. Fraud, balance, statement, 1930 ya branch poochiye.'
        : 'The general assistant is unreachable right now (network/endpoint) — only banking intents are available offline. Ask about fraud, balance, statement, 1930 or the branch.'
      setPendingAction(null)
      finishLocal(offlineNote, [{
        id: uid('tool-offline-fallback'),
        name: 'offline_fallback',
        label: 'Offline fallback',
        latencyMs: Math.round(performance.now() - llmStart),
        status: 'failed',
        detail: 'Hosted LLM could not be reached; degraded to safe local guidance instead of inventing an answer.',
      }], [{
        id: uid('aud'),
        at: replyAt,
        actor: 'SurakshaVoice',
        action: 'LLM_UNREACHABLE',
        detail: 'Hosted LLM request failed; served safe offline fallback.',
        severity: 'warn',
      }], Math.round(performance.now() - llmStart))
    }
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
        void handleUserUtterance(final)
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
    void startListening()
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
    historyRef.current = []
    setLatencyPoints(seedLatency)
    setPendingAction(null)
    setToolCalls([])
    setLiveTranscript('')
    setMicError(null)
    setTurnState('idle')
  }

  const judgeDemo = () => {
    resetDemo()
    window.setTimeout(() => { void handleUserUtterance(stateRef.current.language === 'hi-IN' ? DEMO_FRAUD_UTTERANCE_HI : DEMO_FRAUD_UTTERANCE_EN) }, 420)
  }

  const simulateFraudResponse = () => { void handleUserUtterance(DEMO_FRAUD_UTTERANCE_HI) }
  const testVoice = () => speakReply(stateRef.current.language === 'hi-IN'
    ? 'Namaste Raghav. Main SurakshaVoice hoon. Boliye, main sun raha hoon.'
    : 'Hello Raghav. I am SurakshaVoice. Speak, and I am listening.')
  const handleVoiceSelect = (value: string) => {
    if (value === 'device') {
      setVoiceProvider('system')
      return
    }
    setVoiceProvider('natural')
    setVoiceId(value as VoiceId)
  }
  const voiceSelectValue = voiceProvider === 'system' ? 'device' : voiceId

  return (
    <div className="app-shell">
      <Header onOpenArchitecture={() => setArchitectureOpen(true)} onJudgeDemo={judgeDemo} onReset={resetDemo} />

      <div className="sim-ribbon" role="note" aria-label="Simulation and safety notice">
        <ShieldCheck size={16} />
        <span><b>Demo only.</b> Fictional bank and synthetic data. Freeze, dispute, tickets, and notifications are local screen simulations—nothing is sent to a bank, payment network, 1930, or reporting service. <b>Never enter a real account number, PIN, OTP, password, CVV, or card number.</b> General AI answers and natural TTS may use hosted services; avoid sensitive personal details.</span>
      </div>

      <main className="stage">
        <AccountPanel account={account} transactions={transactions} onSimulateFraud={simulateFraudResponse} defaultOpen={isDesktop()} />
        <AgentConsole
          messages={messages}
          toolCalls={toolCalls}
          turnState={turnState}
          liveTranscript={liveTranscript}
          language={language}
          voiceSelectValue={voiceSelectValue}
          onVoiceSelect={handleVoiceSelect}
          onTestVoice={testVoice}
          speechSupported={speechSupported}
          micError={micError}
          isEmbedded={isEmbedded}
          onOpenStandalone={openStandalone}
          latencyPoints={latencyPoints}
          onLanguageChange={setLanguage}
          onMic={handleMic}
          onSend={(text: string) => { void handleUserUtterance(text) }}
          onJudgeDemo={judgeDemo}
        />
      </main>

      <AuditPanel audit={audit} tickets={tickets} />

      <footer className="app-footer">
        <span><b>SurakshaVoice</b> · MITS Gwalior SIP 2026 · IoT Dept · Banking & Finance</span>
        <span>Faculty: Dr. Aftab Ahmed Ansari · Mentors: Piyush P., Sneha N., Tamanna S.</span>
        <span>Raghav Parashar · BTAI25O1104</span>
      </footer>

      <ArchitectureModal open={architectureOpen} onClose={() => setArchitectureOpen(false)} />
    </div>
  )
}
