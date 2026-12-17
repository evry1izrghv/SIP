export type VoiceProvider = 'natural' | 'system'
export type VoiceId = 'nova' | 'shimmer' | 'onyx' | 'echo' | 'alloy'

export const VOICE_OPTIONS: Array<{ id: VoiceId; label: string; hint: string }> = [
  { id: 'nova', label: 'Nova', hint: 'Natural · warm female' },
  { id: 'shimmer', label: 'Shimmer', hint: 'Natural · soft female' },
  { id: 'onyx', label: 'Onyx', hint: 'Natural · calm male' },
  { id: 'echo', label: 'Echo', hint: 'Natural · deep male' },
  { id: 'alloy', label: 'Alloy', hint: 'Natural · neutral' },
]

export interface SpeakOptions {
  language: 'hi-IN' | 'en-IN'
  provider: VoiceProvider
  voiceId?: VoiceId
  onStart?: () => void
  onEnd?: () => void
}

let activeAudio: HTMLAudioElement | null = null
let activeUtterance: SpeechSynthesisUtterance | null = null
let session = 0

export function stopSpeaking() {
  session += 1
  if (activeAudio) {
    try { activeAudio.pause(); activeAudio.src = '' } catch { /* noop */ }
    activeAudio = null
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
  activeUtterance = null
}

export function speak(text: string, options: SpeakOptions) {
  stopSpeaking()
  if (options.provider === 'natural') void speakNatural(text, options)
  else speakSystem(text, options)
}

function chunkText(text: string, maxLength = 230): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim()
  if (!cleaned) return []
  const sentences = cleaned.match(/[^.!?।]*[.!?।]?/g)?.map((part) => part.trim()).filter(Boolean) ?? [cleaned]
  const chunks: string[] = []
  let current = ''
  for (const sentence of sentences) {
    if ((current + ' ' + sentence).trim().length <= maxLength) {
      current = (current + ' ' + sentence).trim()
      continue
    }
    if (current) chunks.push(current)
    if (sentence.length <= maxLength) {
      current = sentence
    } else {
      for (let index = 0; index < sentence.length; index += maxLength) {
        chunks.push(sentence.slice(index, index + maxLength))
      }
      current = ''
    }
  }
  if (current) chunks.push(current)
  return chunks
}

// Free neural voices, no key required.
const pollinationsUrl = (chunk: string, voiceId: VoiceId) =>
  `https://audio.pollinations.ai/${encodeURIComponent(chunk)}?voice=${voiceId}&model=tts-1`

const googleTtsUrl = (chunk: string, language: 'hi-IN' | 'en-IN') =>
  `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-in-gtts&tl=${language === 'hi-IN' ? 'hi' : 'en'}&q=${encodeURIComponent(chunk)}`

function playUrl(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const audio = new Audio(url)
    activeAudio = audio
    audio.preload = 'auto'
    audio.onplaying = () => { activeAudio = audio }
    const timer = window.setTimeout(() => { audio.pause(); reject(new Error('Voice playback timed out')) }, 12000)
    audio.onended = () => { clearTimeout(timer); resolve() }
    audio.onerror = () => { clearTimeout(timer); reject(new Error('Voice audio failed to load')) }
    audio.play().catch((error: unknown) => { clearTimeout(timer); reject(error instanceof Error ? error : new Error('Voice playback blocked')) })
  })
}

async function trySequence(urls: string[]): Promise<void> {
  for (const url of urls) await playUrl(url)
}

async function speakNatural(text: string, options: SpeakOptions) {
  const mySession = session
  const chunks = chunkText(text)
  const voice = options.voiceId ?? 'nova'
  const hi = options.language === 'hi-IN'
  // Hindi is served most naturally by Google TTS (Devanagari-aware); English by the neural Pollinations voices.
  // Each chain ends in the other source, then in the device voice.
  const primary = chunks.map((c) => (hi ? googleTtsUrl(c, 'hi-IN') : pollinationsUrl(c, voice)))
  const secondary = chunks.map((c) => (hi ? pollinationsUrl(c, voice) : googleTtsUrl(c, 'en-IN')))
  options.onStart?.()
  try {
    await trySequence(primary)
    if (mySession === session) options.onEnd?.()
    return
  } catch {
    if (mySession !== session) return
  }
  try {
    await trySequence(secondary)
    if (mySession === session) options.onEnd?.()
  } catch {
    if (mySession !== session) return
    speakSystem(text, options)
  }
}

function speakSystem(text: string, options: SpeakOptions) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options.onStart?.()
    options.onEnd?.()
    return
  }
  const synth = window.speechSynthesis
  synth.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  const voices = synth.getVoices()
  const preferred = voices.find((voice) => voice.lang.toLowerCase().startsWith(options.language.toLowerCase().slice(0, 2)))
    ?? voices.find((voice) => /india|indian|heera|ravi|aditi|priya|veena|google हिन्दी/i.test(voice.name))
  if (preferred) utterance.voice = preferred
  utterance.lang = options.language
  utterance.rate = 0.96
  utterance.pitch = 0.98
  utterance.volume = 1
  activeUtterance = utterance
  utterance.onstart = () => options.onStart?.()
  utterance.onend = () => { if (activeUtterance === utterance) activeUtterance = null; options.onEnd?.() }
  utterance.onerror = () => { if (activeUtterance === utterance) activeUtterance = null; options.onEnd?.() }
  synth.speak(utterance)
}
