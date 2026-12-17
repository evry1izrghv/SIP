import type {LanguageMode} from '../types';

export interface LocalQaEntry {
  id: string;
  question: string;
  answer: string;
  aliases?: string[];
}

/**
 * Curated answers are stored in the client bundle and never need a model/API key.
 * They are intentionally short and conservative for a live banking-safety demo.
 */
export const DEFAULT_LOCAL_QA: LocalQaEntry[] = [
  {
    id: 'builtin-greeting',
    question: 'Namaste / Hello',
    answer:
      'Hey! Main SurakshaVoice hoon. Aap UPI fraud, OTP safety, QR scams, ya 1930 ke baare mein pooch sakte hain. Main saved answers se kaam karta hoon.',
    aliases: ['hello', 'hi', 'hey', 'namaste', 'namaskar', 'good morning', 'good evening'],
  },
  {
    id: 'builtin-upi-basics',
    question: 'UPI kya hai?',
    answer:
      'UPI, ya Unified Payments Interface, ek tareeka hai jisse bank accounts ke beech mobile se turant payment hota hai. UPI PIN sirf payment approve karne ke liye hota hai—paise receive karne ke liye PIN ya QR scan nahi chahiye.',
    aliases: ['what is UPI', 'Unified Payments Interface', 'UPI ka matlab', 'explain UPI'],
  },
  {
    id: 'builtin-upi-fraud',
    question: 'Mere UPI se paise kat gaye, ab kya karun?',
    answer:
      'Agar bina ijazat paise kate hain, abhi 1930 par call karein aur cybercrime.gov.in par report karein. Apne bank ko sirf official app ya card ke number se batayein. UTR aur screenshots sambhal kar rakhein. OTP ya PIN kisi ko na batayein.',
    aliases: [
      'UPI fraud',
      'unauthorized UPI debit',
      'unknown UPI transaction',
      'UPI se paise kat gaye',
      'paisa kat gaya UPI',
      'money debited from UPI',
      'report online fraud',
      'I lost money in a scam',
      'Mere account se anjaan UPI debit hua',
    ],
  },
  {
    id: 'builtin-otp-pin',
    question: 'Kya OTP ya UPI PIN kisi ko batana chahiye?',
    answer:
      'Nahi. OTP, UPI PIN, CVV, password, ya screen-sharing access kisi ko na dein. Bank, RBI, ya police phone par yeh secrets nahi maangte. Paise receive karne ke liye UPI PIN dalne ki zaroorat nahi hoti.',
    aliases: [
      'OTP share karu',
      'OTP kisine manga',
      'should I share OTP',
      'UPI PIN safe hai',
      'bank asked for my OTP',
      'CVV password PIN',
      'kya bank OTP maangta hai',
    ],
  },
  {
    id: 'builtin-shared-secret',
    question: 'Maine OTP ya PIN bata diya, ab kya karun?',
    answer:
      'Abhi apne bank ko sirf official app ya card ke number se call karke account, UPI, ya card block karne ko kahiyen. Paise ka nuksan hua ho to 1930 par turant call karein aur cybercrime.gov.in par report karein. Koi aur OTP ya PIN share na karein.',
    aliases: [
      'I shared my OTP',
      'I told someone my UPI PIN',
      'OTP leak ho gaya',
      'PIN kisi ko bata diya',
      'someone has my password',
    ],
  },
  {
    id: 'builtin-qr-scam',
    question: 'QR scan karke paise receive kar sakta hoon?',
    answer:
      'Paise receive karne ke liye QR scan karna ya UPI PIN dalna nahi hota. Unknown collect request reject karein. QR code ya payment request par bharosa karne se pehle bhejne wale ko alag se verify karein.',
    aliases: [
      'fake QR code',
      'QR scan to receive money',
      'QR se paise milenge',
      'scan QR and enter PIN',
      'collect request scam',
      'QR code fraud',
    ],
  },
  {
    id: 'builtin-1930',
    question: '1930 par kab aur kaise call karna hai?',
    answer:
      'Agar online financial fraud hua hai, turant 1930 par call karein aur cybercrime.gov.in par report karein. Transaction ka UTR, time, amount, aur screenshots paas rakhein. Apne bank ko bhi official channel se inform karein.',
    aliases: [
      'call 1930',
      '1930 helpline',
      'cybercrime report kaise karein',
      'report financial cyber fraud',
      'online fraud complaint',
    ],
  },
  {
    id: 'builtin-digital-arrest',
    question: 'Digital arrest scam kya hota hai?',
    answer:
      'Digital arrest ek scam hai: caller police ya court ban kar video call par dhamki deta hai aur paise maangta hai. Paise transfer na karein, remote-access app install na karein, call band karke official 1930 ya local police se sampark karein.',
    aliases: [
      'digital arrest',
      'police video call money',
      'online arrest scam',
      'police asking money on video call',
      'digital arrest fraud',
    ],
  },
  {
    id: 'builtin-demo-bank',
    question: 'Kya aap mera real bank account freeze kar sakte ho?',
    answer:
      'Nahi. Yeh sirf demo hai; SurakshaVoice aapke asli bank account ko dekh, freeze, ya paise transfer nahi kar sakta. Asli madad ke liye apne bank ke official app ya card par diye number ka use karein.',
    aliases: [
      'freeze my account',
      'block my account',
      'real bank connected',
      'is this connected to my bank',
      'actual account freeze',
      'real bank account',
    ],
  },
  {
    id: 'builtin-about',
    question: 'SurakshaVoice kya hai?',
    answer:
      'SurakshaVoice ek voice-first financial-safety assistant ka demo hai. Yeh RBI, NPCI, police, ya kisi bank se affiliated nahi hai aur koi official complaint file nahi karta.',
    aliases: [
      'what is SurakshaVoice',
      'about SurakshaVoice',
      'who are you',
      'are you a real bank',
      'is this an official bank app',
    ],
  },
  {
    id: 'builtin-add-answers',
    question: 'Main apne sawal-jawab kaise add karun?',
    answer:
      'Settings kholo, Offline Q&A section mein apna sawal aur jawab likho, phir Save dabao. Naye jawab isi device ke browser mein save hote hain aur internet ya API key nahi chahiye.',
    aliases: [
      'add my own question',
      'add question and answer',
      'how to add FAQ',
      'custom Q and A',
      'add saved answer',
    ],
  },
];

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'can', 'do', 'does', 'for', 'from', 'how', 'i',
  'in', 'is', 'it', 'me', 'my', 'of', 'on', 'or', 'please', 'should', 'the', 'to', 'what',
  'when', 'where', 'who', 'why', 'with', 'you', 'your', 'kya', 'kaise', 'ka', 'ki', 'ke',
  'ko', 'hai', 'hain', 'ho', 'karu', 'karo', 'karna', 'karein', 'batao', 'mujhe', 'mera',
  'meri', 'mere', 'ab', 'kya', 'aur', 'se', 'par', 'ya', 'ek', 'koi', 'kisi', 'kise',
]);

function tokenize(value: string): string[] {
  return value
    .normalize('NFKC')
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter((token) => token && !STOP_WORDS.has(token));
}

function scorePhrase(queryTokens: string[], phrase: string): number {
  const phraseTokens = tokenize(phrase);
  if (queryTokens.length === 0 || phraseTokens.length === 0) return 0;

  const querySet = new Set(queryTokens);
  const phraseSet = new Set(phraseTokens);
  const exactSetMatch =
    querySet.size === phraseSet.size && [...querySet].every((token) => phraseSet.has(token));
  if (exactSetMatch) return 1;

  if (phraseSet.size === 1) {
    const [token] = phraseSet;
    return querySet.has(token) && querySet.size <= 4 ? 0.68 : 0;
  }
  if (querySet.size === 1) return 0;

  const overlap = [...phraseSet].filter((token) => querySet.has(token)).length;
  const minimumOverlap = phraseSet.size > 2 ? 2 : 1;
  if (overlap < minimumOverlap) return 0;

  const phraseCoverage = overlap / phraseSet.size;
  const queryCoverage = overlap / querySet.size;
  return 0.72 * phraseCoverage + 0.28 * queryCoverage;
}

/** Return the best saved answer when enough meaningful words match. */
export function findLocalQaEntry(input: string, entries: LocalQaEntry[]): LocalQaEntry | null {
  const queryTokens = tokenize(input);
  if (queryTokens.length === 0) return null;

  let bestEntry: LocalQaEntry | null = null;
  let bestScore = 0.48;
  for (const entry of entries) {
    const phrases = [entry.question, ...(entry.aliases ?? [])];
    const score = Math.max(...phrases.map((phrase) => scorePhrase(queryTokens, phrase)));
    if (score > bestScore) {
      bestEntry = entry;
      bestScore = score;
    }
  }
  return bestEntry;
}

export function localNoAnswerReply(language: LanguageMode): string {
  if (language === 'en-IN') {
    return 'I do not have a saved answer for that yet. Open Settings, add the question and answer under Offline Q&A, and ask again. If money was taken without permission, call 1930 now.';
  }
  if (language === 'hi-IN') {
    return 'Is sawaal ka saved jawab abhi nahi hai. Settings ke Offline Q&A mein sawaal aur jawab jod dein. Agar bina ijazat paise kate hain, abhi 1930 par call karein.';
  }
  return 'Iska saved jawab abhi nahi hai. Settings > Offline Q&A mein sawal aur jawab add kar do, phir main jawab de dunga. Agar bina ijazat paise kate hain, abhi 1930 par call karo.';
}
