"""
Stage 1 & 2 TTS Pipeline: Text Normalisation + Grapheme-to-Phoneme (G2P)
Implements:
  normalise(raw), int_to_words(), year_to_words(), ordinal_word(),
  _date(), _money(), _time(), _abbr(), _acro(),
  text_to_phonemes(), heuristic_g2p()
"""

import re
from typing import List, Tuple

ONES = [
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
    "seventeen", "eighteen", "nineteen",
]
TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]
MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
]
ORDINALS = {
    1: "first", 2: "second", 3: "third", 4: "fourth", 5: "fifth", 6: "sixth",
    7: "seventh", 8: "eighth", 9: "ninth", 10: "tenth", 11: "eleventh",
    12: "twelfth", 13: "thirteenth", 14: "fourteenth", 15: "fifteenth",
    16: "sixteenth", 17: "seventeenth", 18: "eighteenth", 19: "nineteenth",
    20: "twentieth", 21: "twenty first", 22: "twenty second", 23: "twenty third",
    30: "thirtieth", 31: "thirty first",
}
ABBREVIATIONS = {
    "dr.": "Doctor", "dr": "Doctor", "mr.": "Mister", "mr": "Mister",
    "mrs.": "Misses", "mrs": "Misses", "ms.": "Miss", "ms": "Miss",
    "prof.": "Professor", "prof": "Professor", "st.": "Saint",
    "ave.": "Avenue", "ave": "Avenue", "blvd.": "Boulevard", "blvd": "Boulevard",
    "approx.": "approximately", "etc.": "et cetera", "vs.": "versus", "vs": "versus",
    "e.g.": "for example", "i.e.": "that is",
}
SPOKEN_ACRONYMS = {"NASA", "NATO", "UNESCO", "SCUBA", "RADAR", "LASER", "SONAR"}

PHONEME_DICT = {
    "a": "AH", "an": "AE N", "the": "DH AH", "i": "AY", "you": "Y UW",
    "he": "HH IY", "she": "SH IY", "it": "IH T", "we": "W IY", "they": "DH EY",
    "and": "AE N D", "or": "AO R", "of": "AH V", "in": "IH N", "on": "AA N",
    "at": "AE T", "to": "T UW", "from": "F R AH M", "with": "W IH DH", "for": "F AO R",
    "is": "IH Z", "are": "AA R", "was": "W AA Z", "were": "W ER", "be": "B IY",
    "have": "HH AE V", "has": "HH AE Z", "had": "HH AE D", "do": "D UW",
    "hello": "HH AH L OW", "hi": "HH AY", "thanks": "TH AE NG K S", "please": "P L IY Z",
    "world": "W ER L D", "time": "T AY M", "day": "D EY", "year": "Y IH R",
    "voice": "V OY S", "agent": "EY JH AH N T", "speech": "S P IY CH", "sound": "S AW N D",
    "model": "M AA D AH L", "machine": "M AH SH IY N", "learning": "L ER N IH NG",
    "deep": "D IY P", "neural": "N UH R AH L", "network": "N EH T W ER K",
    "doctor": "D AA K T ER", "mister": "M IH S T ER", "miss": "M IH S",
    "misses": "M IH S IH Z", "professor": "P R AH F EH S ER",
    "dollar": "D AA L ER", "dollars": "D AA L ER Z", "cent": "S EH N T",
    "cents": "S EH N T S", "number": "N AH M B ER", "percent": "P ER S EH N T",
    "smith": "S M IH TH", "called": "K AO L D", "call": "K AO L", "cost": "K AO S T",
    "order": "AO R D ER", "forty": "F AO R T IY", "two": "T UW", "nine": "N AY N",
    "five": "F AY V", "ninety": "N AY N T IY", "december": "D IH S EH M B ER",
    "third": "TH ER D", "twenty": "T W EH N T IY", "thousand": "TH AW Z AH N D",
    "am": "AE M", "pm": "P IY EH M", "p-m": "P IY EH M",
}


def int_to_words(n: int) -> str:
    if n < 0:
        return f"minus {int_to_words(abs(n))}"
    if n < 20:
        return ONES[n]
    if n < 100:
        t, o = divmod(n, 10)
        return TENS[t] if o == 0 else f"{TENS[t]} {ONES[o]}"
    if n < 1000:
        h, r = divmod(n, 100)
        return f"{ONES[h]} hundred" if r == 0 else f"{ONES[h]} hundred {int_to_words(r)}"
    if n < 1_000_000:
        th, r = divmod(n, 1000)
        return f"{int_to_words(th)} thousand" if r == 0 else f"{int_to_words(th)} thousand {int_to_words(r)}"
    return str(n)


def year_to_words(n: int) -> str:
    if 1100 <= n < 2000:
        a, b = divmod(n, 100)
        if b == 0:
            return f"{int_to_words(a)} hundred"
        if b < 10:
            return f"{int_to_words(a)} oh {ONES[b]}"
        return f"{int_to_words(a)} {int_to_words(b)}"
    if 2000 <= n < 2100:
        b = n % 100
        if b == 0:
            return "two thousand"
        if b < 10:
            return f"two thousand {ONES[b]}"
        return f"twenty {int_to_words(b)}"
    return int_to_words(n)


def ordinal_word(n: int) -> str:
    if n in ORDINALS:
        return ORDINALS[n]
    if n < 100:
        t, o = divmod(n, 10)
        if o == 0:
            return TENS[t].replace("y", "ieth")
        return f"{TENS[t]} {ORDINALS.get(o, f'{int_to_words(o)}th')}"
    return f"{int_to_words(n)}th"


def _date(m: re.Match) -> str:
    mo, d, y = int(m.group(1)), int(m.group(2)), int(m.group(3))
    if not (1 <= mo <= 12 and 1 <= d <= 31):
        return m.group(0)
    return f"{MONTHS[mo - 1]} {ordinal_word(d)} {year_to_words(y)}"


def _money(m: re.Match) -> str:
    d = int(m.group(1))
    cents = m.group(2)
    r = f"{int_to_words(d)} dollar" + ("" if d == 1 else "s")
    if cents:
        c = int(cents.ljust(2, "0"))
        if c > 0:
            r += f" and {int_to_words(c)} cent" + ("" if c == 1 else "s")
    return r


def _time(m: re.Match) -> str:
    h = int(m.group(1))
    mm = m.group(2)
    ap = m.group(3).lower()
    r = int_to_words(h)
    if mm:
        mv = int(mm)
        r += " o'clock" if mv == 0 else f" {int_to_words(mv)}"
    return r + (" AM" if ap == "a" else " PM")


def _abbr(m: re.Match) -> str:
    w = m.group(0)
    return ABBREVIATIONS.get(w.lower(), w)


def _acro(m: re.Match) -> str:
    w = m.group(0)
    if w in SPOKEN_ACRONYMS:
        return w
    return "-".join(w)


def normalise(raw: str) -> str:
    out = raw
    out = re.sub(r"\b(\d{1,2})/(\d{1,2})/(\d{4})\b", _date, out)
    out = re.sub(r"\$(\d+)(?:\.(\d{1,2}))?", _money, out)
    out = re.sub(r"#(\d+)", lambda m: f"number {int_to_words(int(m.group(1)))}", out)
    out = re.sub(r"\b(\d{1,2})(?::(\d{2}))?\s*([ap])m\b", _time, out, flags=re.IGNORECASE)
    out = re.sub(r"\b(?:19|20)\d{2}\b", lambda m: year_to_words(int(m.group(0))), out)
    out = re.sub(r"\b[A-Za-z]+\.?", _abbr, out)
    out = re.sub(r"\b[A-Z]{2,5}\b", _acro, out)
    out = re.sub(r"\b\d{1,4}\b", lambda m: int_to_words(int(m.group(0))), out)
    return re.sub(r"\s+", " ", out).strip()


def heuristic_g2p(word: str) -> str:
    w = word.lower()
    out: List[str] = []
    i = 0
    digraphs = {
        "th": "TH", "sh": "SH", "ch": "CH", "ng": "NG", "ph": "F", "ck": "K",
        "qu": "K W", "wh": "W", "oo": "UW", "ee": "IY", "ea": "IY", "ai": "EY",
        "ay": "EY", "ou": "AW", "ow": "OW", "oi": "OY", "oy": "OY",
    }
    while i < len(w):
        three = w[i:i + 3]
        two = w[i:i + 2]
        if three == "tch":
            out.append("CH")
            i += 3
            continue
        if three == "ing":
            out.append("IH NG")
            i += 3
            continue
        if two in digraphs:
            out.append(digraphs[two])
            i += 2
            continue
        c = w[i]
        last = i == len(w) - 1
        m = {
            "a": "AE", "e": "EH", "i": "IH", "o": "AA", "u": "AH",
            "y": "IY" if last else "Y", "b": "B", "c": "K", "d": "D", "f": "F",
            "g": "G", "h": "HH", "j": "JH", "k": "K", "l": "L", "m": "M",
            "n": "N", "p": "P", "r": "R", "s": "S", "t": "T", "v": "V",
            "w": "W", "x": "K S", "z": "Z",
        }
        if c in m:
            out.append(m[c])
        i += 1
    if w.endswith("e") and len(w) > 2 and len(out) > 1 and out[-1] == "EH":
        out.pop()
    return " ".join(out)


def text_to_phonemes(text: str) -> List[Tuple[str, str, str]]:
    rows: List[Tuple[str, str, str]] = []
    for tok in re.split(r"(\s+|[.,!?;:()'\"])", text):
        if not tok or re.fullmatch(r"\s+|[.,!?;:()'\"]+", tok or ""):
            continue
        dict_key = re.sub(r"[^a-z'-]", "", tok.lower())
        key = re.sub(r"[^a-z']", "", tok.lower())
        if not key and not dict_key:
            continue
        if dict_key in PHONEME_DICT:
            rows.append((tok, PHONEME_DICT[dict_key], "dict"))
        elif key in PHONEME_DICT:
            rows.append((tok, PHONEME_DICT[key], "dict"))
        else:
            rows.append((tok, heuristic_g2p(key or dict_key), "heuristic"))
    return rows
