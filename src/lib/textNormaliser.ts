export const DEFAULT_TTS_SAMPLE =
  'Order #42 cost $9.99 on 12/3/2025. Dr. Smith from NASA called at 5pm.';

const ONES = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];

const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const ORDINALS: Record<number, string> = {
  1: 'first',
  2: 'second',
  3: 'third',
  4: 'fourth',
  5: 'fifth',
  6: 'sixth',
  7: 'seventh',
  8: 'eighth',
  9: 'ninth',
  10: 'tenth',
  11: 'eleventh',
  12: 'twelfth',
  13: 'thirteenth',
  14: 'fourteenth',
  15: 'fifteenth',
  16: 'sixteenth',
  17: 'seventeenth',
  18: 'eighteenth',
  19: 'nineteenth',
  20: 'twentieth',
  21: 'twenty first',
  22: 'twenty second',
  23: 'twenty third',
  30: 'thirtieth',
  31: 'thirty first',
};

export const ABBREVIATIONS: Record<string, string> = {
  'dr.': 'Doctor',
  dr: 'Doctor',
  'mr.': 'Mister',
  mr: 'Mister',
  'mrs.': 'Misses',
  mrs: 'Misses',
  'ms.': 'Miss',
  ms: 'Miss',
  'prof.': 'Professor',
  prof: 'Professor',
  'st.': 'Saint',
  'ave.': 'Avenue',
  ave: 'Avenue',
  'blvd.': 'Boulevard',
  blvd: 'Boulevard',
  'approx.': 'approximately',
  'etc.': 'et cetera',
  'vs.': 'versus',
  vs: 'versus',
  'e.g.': 'for example',
  'i.e.': 'that is',
  txn: 'transaction',
  acct: 'account',
};

export const SPOKEN_ACRONYMS = new Set(['NASA', 'NATO', 'UNESCO', 'SCUBA', 'RADAR', 'LASER', 'SONAR', 'IFSC']);

export const PHONEME_DICT: Record<string, string> = {
  a: 'AH',
  an: 'AE N',
  the: 'DH AH',
  i: 'AY',
  you: 'Y UW',
  he: 'HH IY',
  she: 'SH IY',
  it: 'IH T',
  we: 'W IY',
  they: 'DH EY',
  and: 'AE N D',
  or: 'AO R',
  of: 'AH V',
  in: 'IH N',
  on: 'AA N',
  at: 'AE T',
  to: 'T UW',
  from: 'F R AH M',
  with: 'W IH DH',
  for: 'F AO R',
  is: 'IH Z',
  are: 'AA R',
  was: 'W AA Z',
  were: 'W ER',
  be: 'B IY',
  have: 'HH AE V',
  has: 'HH AE Z',
  had: 'HH AE D',
  do: 'D UW',
  hello: 'HH AH L OW',
  hi: 'HH AY',
  thanks: 'TH AE NG K S',
  please: 'P L IY Z',
  world: 'W ER L D',
  time: 'T AY M',
  day: 'D EY',
  year: 'Y IH R',
  voice: 'V OY S',
  agent: 'EY JH AH N T',
  speech: 'S P IY CH',
  sound: 'S AW N D',
  model: 'M AA D AH L',
  machine: 'M AH SH IY N',
  learning: 'L ER N IH NG',
  deep: 'D IY P',
  neural: 'N UH R AH L',
  network: 'N EH T W ER K',
  doctor: 'D AA K T ER',
  mister: 'M IH S T ER',
  miss: 'M IH S',
  misses: 'M IH S IH Z',
  professor: 'P R AH F EH S ER',
  dollar: 'D AA L ER',
  dollars: 'D AA L ER Z',
  cent: 'S EH N T',
  cents: 'S EH N T S',
  rupee: 'R UW P IY',
  rupees: 'R UW P IY Z',
  paise: 'P AY S EY',
  percent: 'P ER S EH N T',
  number: 'N AH M B ER',
  smith: 'S M IH TH',
  called: 'K AO L D',
  call: 'K AO L',
  cost: 'K AO S T',
  order: 'AO R D ER',
  forty: 'F AO R T IY',
  two: 'T UW',
  nine: 'N AY N',
  five: 'F AY V',
  ninety: 'N AY N T IY',
  december: 'D IH S EH M B ER',
  third: 'TH ER D',
  twenty: 'T W EH N T IY',
  thousand: 'TH AW Z AH N D',
  hundred: 'HH AH N D R AH D',
  am: 'AE M',
  pm: 'P IY EH M',
  'p-m': 'P IY EH M',
  'a-m': 'AE M',
  block: 'B L AA K',
  account: 'AH K AW N T',
  freeze: 'F R IY Z',
  fraud: 'F R AO D',
  helpline: 'HH EH L P L AY N',
  security: 'S IH K Y UH R AH T IY',
  bank: 'B AE NG K',
  point: 'P OY N T',
};

export function int_to_words(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  if (n < 0) return `minus ${int_to_words(Math.abs(n))}`;
  const whole = Math.floor(n);
  if (whole < 20) return ONES[whole];
  if (whole < 100) {
    const t = Math.floor(whole / 10);
    const o = whole % 10;
    return o === 0 ? TENS[t] : `${TENS[t]} ${ONES[o]}`;
  }
  if (whole < 1000) {
    const h = Math.floor(whole / 100);
    const r = whole % 100;
    return r === 0 ? `${ONES[h]} hundred` : `${ONES[h]} hundred ${int_to_words(r)}`;
  }
  if (whole < 1_000_000) {
    const th = Math.floor(whole / 1000);
    const r = whole % 1000;
    return r === 0 ? `${int_to_words(th)} thousand` : `${int_to_words(th)} thousand ${int_to_words(r)}`;
  }
  if (whole < 1_000_000_000) {
    const m = Math.floor(whole / 1_000_000);
    const r = whole % 1_000_000;
    return r === 0 ? `${int_to_words(m)} million` : `${int_to_words(m)} million ${int_to_words(r)}`;
  }
  return String(whole);
}

export function year_to_words(n: number): string {
  if (n >= 1100 && n < 2000) {
    const a = Math.floor(n / 100);
    const b = n % 100;
    if (b === 0) return `${int_to_words(a)} hundred`;
    if (b < 10) return `${int_to_words(a)} oh ${ONES[b]}`;
    return `${int_to_words(a)} ${int_to_words(b)}`;
  }
  if (n >= 2000 && n < 2100) {
    const b = n % 100;
    if (b === 0) return 'two thousand';
    if (b < 10) return `two thousand ${ONES[b]}`;
    return `twenty ${int_to_words(b)}`;
  }
  return int_to_words(n);
}

export function ordinal_word(n: number): string {
  if (ORDINALS[n]) return ORDINALS[n];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const o = n % 10;
    if (o === 0) return TENS[t].replace(/y$/, 'ieth');
    return `${TENS[t]} ${ORDINALS[o] ?? `${int_to_words(o)}th`}`;
  }
  return `${int_to_words(n)}th`;
}

export function _date(fullMatch: string, moStr: string, dStr: string, yStr: string): string {
  const mo = Number(moStr);
  const d = Number(dStr);
  const y = Number(yStr);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return fullMatch;
  return `${MONTHS[mo - 1]} ${ordinal_word(d)} ${year_to_words(y)}`;
}

export function _money(
  _fullMatch: string,
  symbol: string,
  wholeRaw: string,
  fracRaw?: string,
): string {
  const cleanWhole = Number(wholeRaw.replace(/,/g, ''));
  const isRupee = symbol.includes('₹') || symbol.toLowerCase().includes('rs');
  const majorUnit = isRupee ? (cleanWhole === 1 ? 'rupee' : 'rupees') : cleanWhole === 1 ? 'dollar' : 'dollars';
  const minorUnit = isRupee ? 'paise' : 'cent';

  let result = `${int_to_words(cleanWhole)} ${majorUnit}`;
  if (fracRaw) {
    const minorVal = Number(fracRaw.padEnd(2, '0'));
    if (minorVal > 0) {
      if (isRupee) {
        result += ` and ${int_to_words(minorVal)} ${minorUnit}`;
      } else {
        result += ` and ${int_to_words(minorVal)} ${minorVal === 1 ? 'cent' : 'cents'}`;
      }
    }
  }
  return result;
}

export function _time(_fullMatch: string, hStr: string, mmStr: string | undefined, apStr: string): string {
  const h = Number(hStr);
  const ap = apStr.toLowerCase();
  let result = int_to_words(h);
  if (mmStr !== undefined && mmStr !== '') {
    const mv = Number(mmStr);
    result += mv === 0 ? " o'clock" : ` ${int_to_words(mv)}`;
  }
  return `${result} ${ap === 'a' ? 'AM' : 'PM'}`;
}

export function _abbr(word: string): string {
  const key = word.toLowerCase();
  return ABBREVIATIONS[key] ?? word;
}

export function _acro(word: string): string {
  if (SPOKEN_ACRONYMS.has(word)) return word;
  return word.split('').join('-');
}

export function normalise(raw: string): string {
  if (!raw) return '';
  let out = raw;

  out = out.replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g, (m, mo, d, y) => _date(m, mo, d, y));

  out = out.replace(
    /(\$|₹|\bRs\.?)\s*([\d,]+)(?:\.(\d{1,2}))?/gi,
    (m, sym, whole, frac) => _money(m, sym, whole, frac),
  );

  out = out.replace(/#(\d+)/g, (_, num) => `number ${int_to_words(Number(num))}`);

  out = out.replace(/\b(\d{1,3})(?:st|nd|rd|th)\b/gi, (_, num) => ordinal_word(Number(num)));

  out = out.replace(/\b(\d+)(?:\.(\d+))?%/g, (_, whole, dec) => {
    if (!dec) return `${int_to_words(Number(whole))} percent`;
    const decWords = dec
      .split('')
      .map((d: string) => ONES[Number(d)] ?? d)
      .join(' ');
    return `${int_to_words(Number(whole))} point ${decWords} percent`;
  });

  out = out.replace(/\b(\d{1,2})(?::(\d{2}))?\s*([ap])m\b/gi, (m, h, mm, ap) => _time(m, h, mm, ap));

  out = out.replace(/\b(?:19|20)\d{2}\b/g, (y) => year_to_words(Number(y)));

  out = out.replace(/\b(\d+)\.(\d+)\b/g, (_, whole, dec) => {
    const decWords = dec
      .split('')
      .map((d: string) => ONES[Number(d)] ?? d)
      .join(' ');
    return `${int_to_words(Number(whole))} point ${decWords}`;
  });

  out = out.replace(/\b[A-Za-z]+\.?/g, (word) => _abbr(word));

  out = out.replace(/\b[A-Z]{2,5}\b/g, (word) => _acro(word));

  out = out
    .replace(/\s*&\s*/g, ' and ')
    .replace(/\s*\+\s*/g, ' plus ')
    .replace(/(\w)@(\w)/g, '$1 at $2');

  out = out.replace(/\b\d{1,6}\b/g, (num) => int_to_words(Number(num)));

  return out.replace(/\s+/g, ' ').trim();
}

export function heuristic_g2p(word: string): string {
  const w = word.toLowerCase();
  const out: string[] = [];
  const digraphs: Record<string, string> = {
    th: 'TH',
    sh: 'SH',
    ch: 'CH',
    ng: 'NG',
    ph: 'F',
    ck: 'K',
    qu: 'K W',
    wh: 'W',
    oo: 'UW',
    ee: 'IY',
    ea: 'IY',
    ai: 'EY',
    ay: 'EY',
    ou: 'AW',
    ow: 'OW',
    oi: 'OY',
    oy: 'OY',
  };

  let i = 0;
  while (i < w.length) {
    const three = w.slice(i, i + 3);
    const two = w.slice(i, i + 2);
    if (three === 'tch') {
      out.push('CH');
      i += 3;
      continue;
    }
    if (three === 'ing') {
      out.push('IH NG');
      i += 3;
      continue;
    }
    if (digraphs[two]) {
      out.push(digraphs[two]);
      i += 2;
      continue;
    }
    const c = w[i];
    const isLast = i === w.length - 1;
    const singleMap: Record<string, string> = {
      a: 'AE',
      e: 'EH',
      i: 'IH',
      o: 'AA',
      u: 'AH',
      y: isLast ? 'IY' : 'Y',
      b: 'B',
      c: 'K',
      d: 'D',
      f: 'F',
      g: 'G',
      h: 'HH',
      j: 'JH',
      k: 'K',
      l: 'L',
      m: 'M',
      n: 'N',
      p: 'P',
      r: 'R',
      s: 'S',
      t: 'T',
      v: 'V',
      w: 'W',
      x: 'K S',
      z: 'Z',
    };
    if (singleMap[c]) out.push(singleMap[c]);
    i += 1;
  }

  if (w.endsWith('e') && w.length > 2 && out.length > 1 && out[out.length - 1] === 'EH') {
    out.pop();
  }
  return out.join(' ');
}

export interface PhonemeEntry {
  word: string;
  phonemes: string;
  source: 'dict' | 'heuristic';
}

export function text_to_phonemes(text: string): PhonemeEntry[] {
  const rows: PhonemeEntry[] = [];
  const tokens = text.split(/(\s+|[.,!?;:()'"])/);
  for (const tok of tokens) {
    if (!tok || /^(\s+|[.,!?;:()'"]+)$/.test(tok)) continue;
    const dictKey = tok.toLowerCase().replace(/[^a-z'-]/g, '');
    const strippedKey = tok.toLowerCase().replace(/[^a-z']/g, '');
    if (!strippedKey && !dictKey) continue;

    if (PHONEME_DICT[dictKey]) {
      rows.push({word: tok, phonemes: PHONEME_DICT[dictKey], source: 'dict'});
    } else if (PHONEME_DICT[strippedKey]) {
      rows.push({word: tok, phonemes: PHONEME_DICT[strippedKey], source: 'dict'});
    } else {
      rows.push({word: tok, phonemes: heuristic_g2p(strippedKey || dictKey), source: 'heuristic'});
    }
  }
  return rows;
}
