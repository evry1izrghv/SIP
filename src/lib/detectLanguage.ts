export type DetectedLanguage = 'hi-IN' | 'en-IN'

const DEVANAGARI = /[\u0900-\u097F]/

// Hinglish (Latin-script Hindi) markers — common in UP/MP/Delhi banking conversations
const HIN_MARKERS = ['mera', 'mere', 'meri', 'mujhe', 'main', 'hai', 'hain', 'hoga', 'hua', 'hui', 'ho',
  'kya', 'nahi', 'nahin', 'na', 'karo', 'kar', 'kariye', 'boliye', 'batao', 'bataye', 'suniye',
  'turant', 'abhi', 'jaldi', 'paise', 'paisa', 'chale', 'gaye', 'gaya', 'anjaan', 'anjaani',
  'haan', 'ji', 'theek', 'kripya', 'shukriya', 'galti', 'galat', 'pakad', 'roke', 'rok', 'rok do',
]

const ENG_MARKERS = ['the', 'my', 'your', 'i', 'me', 'is', 'are', 'please', 'you', 'your', 'was', 'were',
  'have', 'has', 'had', 'this', 'that', 'it', 'do', 'does', 'did', 'can', 'could', 'will',
  'call', 'help', 'urgent', 'immediately', 'unknown', 'unauthorized', 'unauthorised',
  'complaint', 'statement', 'balance']

export function detectLanguage(rawText: string): DetectedLanguage {
  const text = rawText.toLowerCase()
  if (DEVANAGARI.test(text)) return 'hi-IN'
  const words = text.match(/[a-zA-Z]+/g) ?? []
  if (words.length === 0) return 'hi-IN'
  const hi = words.filter((w) => HIN_MARKERS.includes(w)).length
  const en = words.filter((w) => ENG_MARKERS.includes(w)).length
  return hi >= en ? 'hi-IN' : 'en-IN'
}
