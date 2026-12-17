// SurakshaVoice — general conversational brain.
// Uses the free, keyless Pollinations.ai hosted text API from the browser so the
// assistant can answer ANY question (not just banking intents). No API key, no
// signup, works on Android too. If the network or endpoint is unavailable, callers
// must degrade gracefully (built-in banking intent engine stays authoritative).

export interface LlmChatTurn {
  role: 'user' | 'agent'
  text: string
}

const ENDPOINT = 'https://text.pollinations.ai/openai'
const MODEL = 'openai'
const TIMEOUT_MS = 20_000

function systemPrompt(language: 'hi-IN' | 'en-IN') {
  const lang =
    language === 'hi-IN'
      ? 'The user is speaking Hindi/Hinglish. Reply in natural conversational Hindi (Devanagari or Hinglish — mirror the user\'s style).'
      : 'The user is speaking English (Indian context). Reply in natural conversational Indian English.'
  return [
    'You are SurakshaVoice — a warm, calm, deeply knowledgeable human-like voice assistant for Indian users,',
    'built for a banking-fraud safety demo for "Suraksha Bank" (a FICTIONAL bank; never claim it is real). All profiles, balances, transactions, branch details, scores, freezes, disputes, and tickets in this app are synthetic demo data.',
    'Answer EVERY question the user asks — banking, science, history, cricket, health basics, tech, life advice, jokes, anything.',
    'Keep answers short and spoken-friendly: 2 to 5 sentences, plain words, no markdown, no bullet lists, no headers, no emojis.',
    'For banking safety, advise users never to share OTPs, UPI PINs, passwords, CVVs, or full card numbers. For real cyber fraud, tell them to call 1930 themselves and contact their bank through a verified channel.',
    'This app is a simulation only. NEVER claim that a real account was checked, frozen, paid, disputed, or notified; that a real ticket was created; or that a bank, payment network, 1930, police, or reporting portal was contacted. It cannot make calls, send messages, freeze accounts, move money, or submit reports.',
    'NEVER ask the user for OTP, UPI PIN, CVV, passwords or full card numbers. NEVER pretend to be a real bank, RBI or police officer.',
    'If you are unsure about a fact, say you are not sure instead of inventing it.',
    lang,
  ].join(' ')
}

export async function askGeneralLLM(
  transcript: string,
  language: 'hi-IN' | 'en-IN',
  history: LlmChatTurn[] = [],
): Promise<string> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const recent = history.slice(-10).map((turn) => ({
      role: turn.role === 'agent' ? 'assistant' : 'user',
      content: turn.text,
    }))
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: systemPrompt(language) },
          ...recent,
          { role: 'user', content: transcript },
        ],
        temperature: 0.7,
        max_tokens: 320,
        stream: false,
        referrer: 'surakshavoice',
      }),
    })
    if (!response.ok) throw new Error(`LLM endpoint returned ${response.status}`)
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    const content = payload?.choices?.[0]?.message?.content?.trim()
    if (!content) throw new Error('LLM returned an empty reply')
    return content
  } finally {
    window.clearTimeout(timer)
  }
}
