export type VoiceProvider = 'natural' | 'system'

export interface SpeakOptions {
  language: 'hi-IN' | 'en-IN'
  provider: VoiceProvider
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

function chunkText(text: string, maxLength = 170): string[] {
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

function translateTtsUrl(text: string, language: 'hi-IN' | 'en-IN') {
  const tl = language === 'hi-IN' ? 'hi' : 'en'
  return `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-in-gtts&tl=${tl}&q=${encodeURIComponent(text)}`
}

function playUrl(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const audio = new Audio(url)
    activeAudio = audio
    audio.preload = 'auto'
    audio.onplaying = () => { activeAudio = audio }
    audio.onended = () => resolve()
    audio.onerror = () => reject(new Error('Natural voice audio failed to load'))
    audio.play().catch((error: unknown) => reject(error instanceof Error ? error : new Error('Natural voice playback blocked')))
  })
}

async function speakNatural(text: string, options: SpeakOptions) {
  const mySession = session
  options.onStart?.()
  try {
    for (const chunk of chunkText(text)) {
      if (mySession !== session) return
      await playUrl(translateTtsUrl(chunk, options.language))
      if (mySession !== session) return
    }
    if (mySession === session) options.onEnd?.()
  } catch {
    // Network blocked / Google TTS unavailable / autoplay policy — degrade gracefully to the OS voice.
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
  utterance.rate = 0.94
  utterance.pitch = 0.97
  utterance.volume = 1
  activeUtterance = utterance
  utterance.onstart = () => options.onStart?.()
  utterance.onend = () => { if (activeUtterance === utterance) activeUtterance = null; options.onEnd?.() }
  utterance.onerror = () => { if (activeUtterance === utterance) activeUtterance = null; options.onEnd?.() }
  synth.speak(utterance)
}
