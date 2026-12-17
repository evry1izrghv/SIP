import type {RagCitation, RagChunk, RagDocument} from '../types';

const RAG_DOCS_KEY = 'surakshavoice.rag.docs.v1';
const LOCAL_VECTOR_DIM = 96;

export const DEFAULT_RAG_GUIDES: Array<{
  id: string;
  title: string;
  category: string;
  rawText: string;
}> = [
  {
    id: 'builtin-rbi-zero-liability',
    title: 'RBI Customer Liability & Bank Complaint Guide',
    category: 'RBI Guidelines',
    rawText:
      'RBI customer-liability guidance depends on the circumstances, including whether a bank deficiency, third-party breach, or customer negligence was involved and when the bank was notified. Report an unauthorised electronic transaction to the bank immediately using its official channel and keep the complaint acknowledgement. Do not promise zero liability, a refund, or a fixed resolution time: the bank must assess the facts under the current applicable RBI directions and its policy. If the bank does not resolve a service complaint or its reply is unsatisfactory, check the current RBI Integrated Ombudsman Scheme and file through the official CMS portal only when eligible. Sources: RBI customer-protection circular https://www.rbi.org.in/commonman/english/scripts/Notification.aspx?Id=2336 and RBI Integrated Ombudsman Scheme FAQs https://www.rbi.org.in/commonperson/english/scripts/FAQs.aspx?Id=3407.',
  },
  {
    id: 'builtin-i4c-1930-ncrp',
    title: 'I4C 1930 Helpline & Cyber-Fraud Reporting',
    category: '1930 Cybercrime',
    rawText:
      'For suspected financial cyber fraud in India, call the National Cyber Crime Helpline 1930 promptly and use the official National Cyber Crime Reporting Portal at https://cybercrime.gov.in. Contact the bank or payment provider separately through its official app, card, passbook, branch, or verified website. Keep the bank or wallet name, transaction ID or UTR, date and time, amount, and evidence ready for those official channels; never provide an OTP, UPI PIN, ATM PIN, CVV, or password to this assistant. A complaint acknowledgement does not guarantee that a transaction will be frozen or money recovered; police and financial institutions determine next steps. Sources: https://cybercrime.gov.in and https://cybercrime.gov.in/Webform/Crime_AuthoLogin.aspx.',
  },
  {
    id: 'builtin-npci-upi-safety',
    title: 'NPCI UPI Payments, Disputes & PIN Safety',
    category: 'UPI Safety',
    rawText:
      'A UPI PIN is secret and authorises a payment or debit in the UPI app; never tell it to a caller, bank agent, or AI assistant. Receiving money does not require entering a UPI PIN or scanning a QR code. Treat a collect request as a request to pay: approve only if you initiated it and verified the recipient and amount. For a pending, failed, or disputed payment, check the transaction in the UPI app and use its official Help or complaint option; contact the linked bank for a suspected fraud. Do not promise a fixed reversal time or that a successful transfer can be reversed. Sources: NPCI complaint status https://www.npci.org.in/complaint-status and BHIM FAQs https://upi.npci.org.in/static/faq/en_US.',
  },
  {
    id: 'builtin-indian-banking-faq',
    title: 'Common Indian Banking & UPI FAQs',
    category: 'Banking FAQ',
    rawText: `CHECK BALANCE, MINI STATEMENT, OR ACCOUNT STATUS: This assistant cannot access your real bank account. Check only in your bank's official app, net banking, ATM, passbook, or verified channel. Do not send account numbers, card numbers, OTPs, or PINs here.

MY PHONE IS LOST, MERA PHONE KHO GAYA, OR MOBILE CHORI HO GAYA: From another trusted device, use the phone maker's official find/lock/wipe service and ask your mobile carrier to suspend the SIM. Contact your bank and UPI apps through official support to secure access and block affected payment instruments. Change passwords from a trusted device. If you see an unauthorised debit, contact the bank and call 1930 promptly.

UPI PAYMENT IS PENDING, FAILED, OR MONEY WAS DEBITED BUT THE OTHER PERSON DID NOT RECEIVE IT: Check the transaction status in the UPI app's transaction history and use its official Help or complaint option. Avoid paying again until the first transaction's status is clear. If it remains unresolved, contact the linked bank with the transaction ID or UTR. Reversal timelines depend on the transaction and provider; do not promise a specific date.

I SENT MONEY TO THE WRONG UPI ID, OR I SEE A DUPLICATE DEBIT: Contact the sending bank and UPI app immediately through official support, give them the transaction ID or UTR, and raise a formal dispute. Do not trust recovery agents who ask for a fee, OTP, UPI PIN, or screen sharing. A completed payment is not guaranteed to be reversible.

I SEE AN UNKNOWN UPI OR CARD DEBIT, OR I WAS SCAMMED: Contact your bank immediately through its official app or verified number and ask how to secure the affected channel. Call 1930 and report on https://cybercrime.gov.in. Keep transaction details ready for the bank or official portal, not this assistant. No assistant can promise a freeze, refund, or recovery.

QR CODE, COLLECT REQUEST, CASHBACK, OR REFUND: Do not scan a QR code or enter a UPI PIN to receive money. A collect request asks you to authorise a payment; approve only a request you initiated after checking the recipient and amount. Never share OTPs or PINs.

I FORGOT MY UPI PIN OR NEED TO RESET IT: Use the reset flow inside your official UPI app or contact your bank using its verified channel. Do not tell the old or new PIN to anyone. Never paste an OTP or card data into this assistant.

MY DEBIT OR CREDIT CARD IS LOST: Use the bank's official app or the verified number printed on the card or passbook to block or hotlist it immediately and request the bank's replacement process. Review transactions and report unauthorised activity to the bank; call 1930 if it is cyber fraud.

MY BANK ACCOUNT IS BLOCKED, FROZEN, OR LOCKED: Only the bank can confirm the reason or restore access. Contact the bank using its official app, verified phone number, or branch and ask what documents or steps are required. This assistant cannot unlock or freeze a real account.

I RECEIVED A KYC UPDATE LINK OR CALL: Do not open an unverified link, install an app, share OTP/PIN/CVV/password, or grant screen sharing. Start KYC only from the bank's official app, website typed by you, or branch. If credentials were exposed or money moved, contact the bank and 1930 immediately.

I CHANGED MY PHONE NUMBER OR GOT A NEW PHONE: Follow the bank's official re-registration process and secure the old SIM and device first. Do not share OTPs with anyone. Contact the bank directly if the old number is unavailable or the account is locked.

WHAT IS MY BANK'S CUSTOMER-CARE NUMBER? Do not rely on search ads, social-media posts, or numbers sent by callers. Use the number inside the official banking app, on the card or passbook, or on the bank's official website. Bank contact details can change; verify them before calling.

HOW DO I COMPLAIN ABOUT BANK SERVICE? First lodge a complaint with the bank and save its acknowledgement. If the bank's reply is unsatisfactory or no reply arrives within the applicable RBI/NPCI timeline, check eligibility and the current RBI Integrated Ombudsman Scheme at https://cms.rbi.org.in. Filing directly with RBI before approaching the bank may be rejected.

LOAN, EMI, INTEREST, FEES, CASH/WITHDRAWAL LIMIT, CHEQUE, OR ACCOUNT-SPECIFIC QUESTION: Rules vary by bank, account, product, and current policy. Check your bank's official schedule or contact the bank; this assistant must not guess account-specific balances, fees, status, limits, or eligibility.

Official references: NPCI complaint status https://www.npci.org.in/complaint-status; BHIM FAQ https://upi.npci.org.in/static/faq/en_US; RBI customer protection https://www.rbi.org.in/commonman/english/scripts/Notification.aspx?Id=2336; RBI Ombudsman FAQs https://www.rbi.org.in/commonperson/english/scripts/FAQs.aspx?Id=3407; I4C https://cybercrime.gov.in.`,
  },
];

export function extractPlainText(rawText: string, fileName?: string): string {
  const name = (fileName || '').toLowerCase();
  if (name.endsWith('.json')) {
    try {
      const parsed = JSON.parse(rawText);
      const flatten = (val: unknown): string[] => {
        if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
          return [String(val)];
        }
        if (Array.isArray(val)) return val.flatMap(flatten);
        if (val && typeof val === 'object') {
          return Object.entries(val).flatMap(([k, v]) => [`${k}:`, ...flatten(v)]);
        }
        return [];
      };
      return flatten(parsed).join(' ').replace(/\s+/g, ' ').trim();
    } catch {
      // Fallback to raw text if malformed JSON
    }
  }
  return rawText
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function chunkDocumentText(text: string, chunkSize = 360, overlap = 60): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const safeSize = Math.max(80, Math.min(2000, chunkSize));
  const safeOverlap = Math.max(0, Math.min(Math.floor(safeSize / 2), overlap));

  if (clean.length <= safeSize) return [clean];

  const chunks: string[] = [];
  let start = 0;
  while (start < clean.length) {
    let end = Math.min(clean.length, start + safeSize);
    if (end < clean.length) {
      const lastPeriod = clean.lastIndexOf('.', end);
      const lastSpace = clean.lastIndexOf(' ', end);
      if (lastPeriod > start + safeSize * 0.6) {
        end = lastPeriod + 1;
      } else if (lastSpace > start + safeSize * 0.5) {
        end = lastSpace;
      }
    }
    const piece = clean.slice(start, end).trim();
    if (piece) chunks.push(piece);
    if (end >= clean.length) break;
    start = Math.max(start + 1, end - safeOverlap);
  }
  return chunks;
}

export function computeLocalEmbedding(text: string, dim = LOCAL_VECTOR_DIM): number[] {
  const vec = new Array<number>(dim).fill(0);
  const clean = text.toLowerCase().replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ').trim();
  const tokens = clean.split(/\s+/).filter(Boolean);

  for (const tok of tokens) {
    let h = 2166136261;
    for (let i = 0; i < tok.length; i++) {
      h ^= tok.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const idx = Math.abs(h) % dim;
    vec[idx] += 1.0;

    // Add character trigram features for partial Hinglish / morphological robustness
    for (let i = 0; i <= tok.length - 3; i++) {
      const tri = tok.slice(i, i + 3);
      let th = 5381;
      for (let j = 0; j < tri.length; j++) {
        th = (th * 33) ^ tri.charCodeAt(j);
      }
      vec[Math.abs(th) % dim] += 0.45;
    }
  }

  let norm = 0;
  for (const v of vec) norm += v * v;
  norm = Math.sqrt(norm);
  if (norm === 0) return vec;
  return vec.map((v) => v / norm);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

export async function embedTextsHybrid(
  texts: string[],
): Promise<{vectors: number[][]; source: 'gemini' | 'local'}> {
  if (texts.length === 0) return {vectors: [], source: 'local'};
  try {
    if (typeof fetch !== 'undefined' && typeof window !== 'undefined') {
      const res = await fetch('/api/embeddings', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({texts}),
      });
      if (res.ok) {
        const data = (await res.json()) as {embeddings?: number[][]};
        if (Array.isArray(data.embeddings) && data.embeddings.length === texts.length) {
          return {vectors: data.embeddings, source: 'gemini'};
        }
      }
    }
  } catch {
    // Graceful offline local embedding fallback
  }
  return {
    vectors: texts.map((t) => computeLocalEmbedding(t)),
    source: 'local',
  };
}

export async function buildRagDocument(params: {
  id?: string;
  title: string;
  rawText: string;
  sourceType: 'builtin' | 'upload' | 'paste';
  category: string;
  chunkSize?: number;
  overlap?: number;
}): Promise<RagDocument> {
  const id = params.id || `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const extracted = extractPlainText(params.rawText, params.title);
  const chunkSize = params.chunkSize ?? 360;
  const overlap = params.overlap ?? 60;
  const textChunks = chunkDocumentText(extracted, chunkSize, overlap);
  const {vectors, source} = await embedTextsHybrid(textChunks);

  const chunks: RagChunk[] = textChunks.map((text, idx) => ({
    id: `${id}-c${idx}`,
    docId: id,
    docTitle: params.title,
    chunkIndex: idx,
    text,
    embedding: vectors[idx] ?? computeLocalEmbedding(text),
    embeddingSource: source,
  }));

  return {
    id,
    title: params.title,
    sourceType: params.sourceType,
    category: params.category,
    rawText: extracted,
    chunkSize,
    overlap,
    updatedAt: Date.now(),
    chunks,
  };
}

export function createSeedRagDocumentsSync(): RagDocument[] {
  return DEFAULT_RAG_GUIDES.map((guide) => {
    const pieces = chunkDocumentText(guide.rawText, 360, 60);
    return {
      id: guide.id,
      title: guide.title,
      sourceType: 'builtin',
      category: guide.category,
      rawText: guide.rawText,
      chunkSize: 360,
      overlap: 60,
      updatedAt: Date.now(),
      chunks: pieces.map((text, idx) => ({
        id: `${guide.id}-c${idx}`,
        docId: guide.id,
        docTitle: guide.title,
        chunkIndex: idx,
        text,
        embedding: computeLocalEmbedding(text),
        embeddingSource: 'local',
      })),
    };
  });
}

export function mergeDefaultRagDocuments(storedDocs: RagDocument[]): RagDocument[] {
  const defaults = createSeedRagDocumentsSync();
  const defaultsById = new Map(defaults.map((doc) => [doc.id, doc]));
  const seen = new Set<string>();
  const merged = storedDocs.map((stored) => {
    const current = defaultsById.get(stored.id);
    if (!current) return stored;
    seen.add(stored.id);
    return stored.sourceType === 'builtin' && stored.rawText !== current.rawText
      ? current
      : stored;
  });

  for (const current of defaults) {
    if (!seen.has(current.id)) merged.push(current);
  }
  return merged;
}

export function loadRagDocuments(): RagDocument[] {
  if (typeof window === 'undefined') return createSeedRagDocumentsSync();
  try {
    const raw = window.localStorage.getItem(RAG_DOCS_KEY);
    if (!raw) {
      const seeded = createSeedRagDocumentsSync();
      window.localStorage.setItem(RAG_DOCS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seeded = createSeedRagDocumentsSync();
      window.localStorage.setItem(RAG_DOCS_KEY, JSON.stringify(seeded));
      return seeded;
    }

    const stored = parsed as RagDocument[];
    const merged = mergeDefaultRagDocuments(stored);
    if (merged.length !== stored.length || merged.some((doc, index) => doc !== stored[index])) {
      window.localStorage.setItem(RAG_DOCS_KEY, JSON.stringify(merged));
    }
    return merged;
  } catch {
    return createSeedRagDocumentsSync();
  }
}

export function saveRagDocuments(docs: RagDocument[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RAG_DOCS_KEY, JSON.stringify(docs));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export interface RagSearchHit {
  chunk: RagChunk;
  vectorScore: number;
  lexicalScore: number;
  combinedScore: number;
}

function lexicalOverlapScore(query: string, docText: string): number {
  const qWords = Array.from(
    new Set(
      query
        .toLowerCase()
        .replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 2),
    ),
  );
  if (qWords.length === 0) return 0;
  const hay = docText.toLowerCase();
  let hits = 0;
  for (const w of qWords) {
    if (hay.includes(w)) hits++;
  }
  return hits / qWords.length;
}

export async function searchAndRerankRag(
  query: string,
  docs: RagDocument[],
  topK = 3,
  minThreshold = 0.14,
): Promise<RagSearchHit[]> {
  const allChunks = docs.flatMap((d) => d.chunks);
  if (!query.trim() || allChunks.length === 0) return [];

  const geminiChunks = allChunks.some((c) => c.embeddingSource === 'gemini');
  let queryVec: number[];
  if (geminiChunks) {
    const emb = await embedTextsHybrid([query]);
    queryVec = emb.vectors[0] ?? computeLocalEmbedding(query);
  } else {
    queryVec = computeLocalEmbedding(query);
  }

  const hits: RagSearchHit[] = allChunks.map((chunk) => {
    const useVec =
      chunk.embedding.length === queryVec.length
        ? chunk.embedding
        : computeLocalEmbedding(chunk.text);
    const qUse = chunk.embedding.length === queryVec.length ? queryVec : computeLocalEmbedding(query);
    const vectorScore = Math.max(0, cosineSimilarity(qUse, useVec));
    const lexicalScore = lexicalOverlapScore(query, `${chunk.docTitle} ${chunk.text}`);
    const combinedScore = 0.65 * vectorScore + 0.35 * lexicalScore;
    return {
      chunk,
      vectorScore,
      lexicalScore,
      combinedScore,
    };
  });

  return hits
    .filter((h) => h.combinedScore >= minThreshold)
    .sort((a, b) => b.combinedScore - a.combinedScore)
    .slice(0, topK);
}

export function toRagCitations(hits: RagSearchHit[]): RagCitation[] {
  return hits.map((h) => ({
    docId: h.chunk.docId,
    docTitle: h.chunk.docTitle,
    chunkIndex: h.chunk.chunkIndex,
    score: Number(h.combinedScore.toFixed(3)),
    snippet: h.chunk.text.slice(0, 180),
  }));
}

export function buildRagPromptContext(hits: RagSearchHit[]): string {
  if (hits.length === 0) return '';
  return hits
    .map(
      (h, i) =>
        `[Source ${i + 1}: ${h.chunk.docTitle} #${h.chunk.chunkIndex + 1} (score ${h.combinedScore.toFixed(2)})] ${h.chunk.text}`,
    )
    .join('\n');
}
