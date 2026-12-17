import {Database, FileUp, Plus, RotateCcw, Search, Trash2} from 'lucide-react';
import {useState} from 'react';
import {
  buildRagDocument,
  createSeedRagDocumentsSync,
  extractPlainText,
  searchAndRerankRag,
  type RagSearchHit,
} from '../../lib/ragEngine';
import type {RagDocument} from '../../types';

interface RagPanelProps {
  documents: RagDocument[];
  onUpdateDocuments: (docs: RagDocument[]) => void;
}

export function RagPanel({documents, onUpdateDocuments}: RagPanelProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Custom Guide');
  const [rawText, setRawText] = useState('');
  const [chunkSize, setChunkSize] = useState(420);
  const [overlap, setOverlap] = useState(80);
  const [busy, setBusy] = useState(false);

  const [query, setQuery] = useState('How fast must I report unauthorized UPI fraud for zero liability?');
  const [hits, setHits] = useState<RagSearchHit[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>(documents[0]?.id ?? '');

  const activeDoc = documents.find((d) => d.id === selectedDocId) ?? documents[0];

  const handleIngest = async (sourceType: 'paste' | 'upload', docTitle: string, docCategory: string, content: string) => {
    const clean = extractPlainText(content);
    if (!clean) return;
    setBusy(true);
    try {
      const built = await buildRagDocument({
        title: docTitle || 'Untitled Knowledge Document',
        category: docCategory || 'Custom Guide',
        rawText: clean,
        sourceType,
        chunkSize,
        overlap,
      });
      const next = [built, ...documents];
      onUpdateDocuments(next);
      setSelectedDocId(built.id);
      setTitle('');
      setRawText('');
    } finally {
      setBusy(false);
    }
  };

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    await handleIngest('upload', file.name.replace(/\.[^.]+$/, ''), 'Uploaded File', text);
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    setBusy(true);
    try {
      const res = await searchAndRerankRag(query.trim(), documents, 4);
      setHits(res);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Step 1-5: Ingest & Chunking */}
        <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                10-Step RAG Pipeline · Ingest &amp; Embed
              </h2>
              <p className="text-xs text-slate-600">
                Upload or paste guides, configure chunk size &amp; overlap, and compute embeddings via Gemini or local L2 vectors.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const seeded = createSeedRagDocumentsSync();
                onUpdateDocuments(seeded);
                setSelectedDocId(seeded[0]?.id ?? '');
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Built-ins</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="rag-chunk-size" className="flex justify-between text-xs font-medium text-slate-700">
                <span>Chunk Size (chars)</span>
                <span className="font-mono tabular-nums">{chunkSize}</span>
              </label>
              <input
                id="rag-chunk-size"
                type="range"
                min="200"
                max="800"
                step="40"
                value={chunkSize}
                onChange={(e) => setChunkSize(Number(e.target.value))}
                className="mt-1.5 w-full accent-blue-700"
              />
            </div>
            <div>
              <label htmlFor="rag-overlap" className="flex justify-between text-xs font-medium text-slate-700">
                <span>Overlap (chars)</span>
                <span className="font-mono tabular-nums">{overlap}</span>
              </label>
              <input
                id="rag-overlap"
                type="range"
                min="0"
                max="200"
                step="20"
                value={overlap}
                onChange={(e) => setOverlap(Number(e.target.value))}
                className="mt-1.5 w-full accent-blue-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Document title…"
              aria-label="Document title"
              className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category…"
              aria-label="Document category"
              className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <textarea
            rows={4}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste bank circular, safety SOP, or reference markdown/text to chunk and index…"
            aria-label="Document content"
            className="w-full rounded-2xl border border-slate-200 bg-white p-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy || !rawText.trim()}
              onClick={() => void handleIngest('paste', title, category, rawText)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-45"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{busy ? 'Embedding…' : 'Chunk & Index Text'}</span>
            </button>

            <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-800 hover:bg-slate-100">
              <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Upload .txt / .md / .json / .csv</span>
              <input
                type="file"
                accept=".txt,.md,.json,.csv"
                onChange={(e) => void handleFileUpload(e.target.files?.[0])}
                className="sr-only"
              />
            </label>
          </div>
        </section>

        {/* Step 6-10: Semantic Search + Hybrid Re-ranking */}
        <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Semantic Retrieval &amp; Hybrid Re-Ranking
            </h2>
            <p className="text-xs text-slate-600">
              Scores chunks with cosine similarity (65%) + keyword overlap (35%) and formats grounded citations.
            </p>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask a query to test retrieval…"
              aria-label="RAG test query"
              className="flex-1 min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSearch()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-blue-700 px-4 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-45"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retrieve</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {hits.length === 0 ? (
              <p className="text-xs text-slate-500">
                Click Retrieve to inspect cosine + lexical scores and grounded citations across {documents.length} documents.
              </p>
            ) : (
              hits.map((h) => (
                <div
                  key={h.chunk.id}
                  className="rounded-2xl border border-slate-200 bg-white/90 p-3 text-xs space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      {h.chunk.docTitle} · Chunk #{h.chunk.chunkIndex + 1}
                    </span>
                    <span className="font-mono text-[11px] text-blue-700 tabular-nums">
                      score {(h.combinedScore * 100).toFixed(0)}% (vec {(h.vectorScore * 100).toFixed(0)}% · kw {(h.lexicalScore * 100).toFixed(0)}%)
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">{h.chunk.text}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Indexed Vector Store Browser */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-blue-700" aria-hidden="true" />
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Indexed Vector Store ({documents.length} docs · {documents.reduce((acc, d) => acc + d.chunks.length, 0)} chunks)
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-2">
            {documents.map((doc) => {
              const selected = activeDoc?.id === doc.id;
              return (
                <div
                  key={doc.id}
                  className={`flex items-center justify-between gap-2 rounded-2xl border p-3 text-xs transition-colors ${
                    selected
                      ? 'border-blue-600 bg-blue-50/70'
                      : 'border-slate-200 bg-white/80 hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedDocId(doc.id)}
                    className="flex-1 text-left min-w-0"
                  >
                    <div className="font-semibold text-slate-900 truncate">{doc.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {doc.category} · {doc.chunks.length} chunks · {doc.chunks[0]?.embeddingSource || 'local'} vec
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = documents.filter((d) => d.id !== doc.id);
                      onUpdateDocuments(next);
                      if (selectedDocId === doc.id) {
                        setSelectedDocId(next[0]?.id ?? '');
                      }
                    }}
                    aria-label={`Delete document ${doc.title}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white/85 p-4 space-y-2 max-h-[340px] overflow-y-auto">
            {activeDoc ? (
              <>
                <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-200/80">
                  <span className="font-semibold text-slate-900">{activeDoc.title}</span>
                  <span className="font-mono">
                    chunkSize={activeDoc.chunkSize} · overlap={activeDoc.overlap}
                  </span>
                </div>
                {activeDoc.chunks.map((c) => (
                  <div key={c.id} className="rounded-xl border border-slate-100 bg-slate-50/80 p-2.5 text-xs">
                    <div className="font-mono text-[10px] text-slate-500">
                      Chunk #{c.chunkIndex + 1} · {c.embedding.length}d {c.embeddingSource} vector
                    </div>
                    <p className="mt-1 text-slate-700 leading-relaxed">{c.text}</p>
                  </div>
                ))}
              </>
            ) : (
              <p className="text-xs text-slate-500">Select or add a document to inspect its chunks.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
