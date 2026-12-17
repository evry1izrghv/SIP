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
    title: 'RBI Zero Liability & Reporting Window Guide',
    category: 'RBI Guidelines',
    rawText:
      'Under RBI circular on Limiting Liability of Customers in Unauthorised Electronic Banking Transactions, a customer has zero liability when unauthorised transactions occur due to third-party breach where the deficiency lies neither with the bank nor with the customer, provided the customer notifies the bank within three working days of receiving communication from the bank. Reporting within four to seven working days limits liability depending on account type, whereas reporting immediately within the first 60 minutes enables bank fraud desks to place lien holds via NPCI and 1930.',
  },
  {
    id: 'builtin-i4c-1930-ncrp',
    title: 'I4C 1930 Helpline & Golden Hour Freeze Workflow',
    category: '1930 Cybercrime',
    rawText:
      'India operates the 1930 National Cybercrime Helpline and the cybercrime.gov.in NCRP portal under the Indian Cyber Crime Coordination Centre (I4C). During the Golden Hour immediately after unauthorised UPI debit, callers should provide the twelve-digit UTR transaction reference number, victim bank name, debited amount, timestamp, and suspected fraudster VPA or phone number. Once 1930 generates a Citizen Financial Cyber Fraud Reporting acknowledgement ticket, receiving banks trace hop-by-hop beneficiary transfers and place temporary debit lien holds.',
  },
  {
    id: 'builtin-npci-upi-safety',
    title: 'NPCI UPI Fraud Patterns & PIN Safety Rules',
    category: 'UPI Safety',
    rawText:
      'UPI PIN is strictly required only for sending money or approving a debit collect request, never for receiving money or cashback. Common Indian payment scams include collect-request spoofing, QR code scan-to-receive tricks, remote-access apps like AnyDesk or TeamViewer masquerading as KYC updates, fake customer-care numbers scraped from search results, and digital arrest intimidation calls impersonating CBI, TRAI, or police officers. Indian authorities and RBI never conduct arrests over video calls or ask citizens to transfer funds to verification accounts.',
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
      return createSeedRagDocumentsSync();
    }
    return parsed as RagDocument[];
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
