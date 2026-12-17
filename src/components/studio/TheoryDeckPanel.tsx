import {Cpu, GitCompare, Layers, Mic2, Sliders} from 'lucide-react';
import {useMemo, useState} from 'react';

type DeckTopic = 'asr' | 'cascade' | 'dl' | 'transformer';

const TOPICS: Array<{id: DeckTopic; label: string}> = [
  {id: 'asr', label: 'ASR, Whisper & wav2vec2'},
  {id: 'cascade', label: 'Cascade vs End-to-End'},
  {id: 'dl', label: 'Deep Learning Progression'},
  {id: 'transformer', label: 'Transformers & LLM Decoding'},
];

const DL_STAGES = [
  {
    name: 'Perceptron & ANN',
    era: 'Foundations',
    summary: 'Weighted linear sum + activation function (ReLU/Sigmoid) learns decision boundaries via gradient descent and backpropagation.',
    voiceRole: 'Early phoneme classifiers and simple VAD thresholds.',
  },
  {
    name: 'CNN (Convolutional NN)',
    era: '2D Spectrograms',
    summary: 'Translation-invariant filters slide across time-frequency Mel spectrograms to extract formants, harmonics, and consonant bursts.',
    voiceRole: 'Front-end acoustic feature extractors inside Whisper and wav2vec2.',
  },
  {
    name: 'RNN, LSTM & GRU',
    era: 'Sequence Modeling',
    summary: 'Gated recurrent memory cells carry hidden state step-by-step across audio frames, addressing vanishing gradients.',
    voiceRole: 'Legacy streaming acoustic encoders and lightweight wake-word detectors.',
  },
  {
    name: 'Transformer & Self-Attention',
    era: 'Modern Foundation',
    summary: 'Scaled dot-product attention relates every audio frame or text token to every other token in parallel with positional encoding.',
    voiceRole: 'Powers Whisper encoder-decoder, wav2vec2, Gemini, GPT-4o, and XTTS/VITS vocoders.',
  },
];

export function TheoryDeckPanel() {
  const [topic, setTopic] = useState<DeckTopic>('asr');
  const [samplePrompt, setSamplePrompt] = useState(
    'My UPI payment of ₹45,000 failed twice, help me report it to 1930 safely.',
  );
  const [simTemp, setSimTemp] = useState(0.3);
  const [simTopP, setSimTopP] = useState(0.9);
  const [promptTokens, setPromptTokens] = useState(320);

  const tokenStats = useMemo(() => {
    const words = samplePrompt.trim() ? samplePrompt.trim().split(/\s+/).length : 0;
    const estTokens = Math.max(1, Math.ceil(words * 1.35));
    const estAudioFrames = words * 18;
    const estTtftMs = Math.round(140 + promptTokens * 0.45);
    return {words, estTokens, estAudioFrames, estTtftMs};
  }, [promptTokens, samplePrompt]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {TOPICS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTopic(t.id)}
            className={`min-h-[40px] rounded-xl px-4 text-xs font-medium transition-colors ${
              topic === t.id
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white/85 text-slate-700 hover:bg-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {topic === 'asr' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Mic2 className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                ASR &amp; Whisper Encoder-Decoder Architecture
              </h2>
            </div>
            <ul className="space-y-2.5 text-xs leading-relaxed text-slate-700">
              <li>
                <strong>1. Resampling &amp; Framing:</strong> Raw mic audio (44.1/48 kHz) is converted to 16 kHz mono PCM and sliced into overlapping 25 ms Hann windows every 10 ms hop.
              </li>
              <li>
                <strong>2. Log-Mel Spectrogram:</strong> FFT extracts magnitudes mapped onto 80 triangular Mel filters, converting Hz pitch sensitivity into human logarithmic perception.
              </li>
              <li>
                <strong>3. Whisper Encoder-Decoder:</strong> Conv1D stem + Transformer Encoder maps 30s audio windows into 20ms acoustic tokens; Cross-Attention Decoder predicts text autoregressively.
              </li>
              <li>
                <strong>4. Beam Search &amp; VAD:</strong> <code className="font-mono">beam_size=5</code> explores top 5 hypotheses, while <code className="font-mono">vad_filter=True</code> strips silence to prevent empty-room repetition hallucinations.
              </li>
            </ul>
          </section>

          <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Self-Supervised wav2vec 2.0 Pre-training &amp; CTC Fine-tuning
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-slate-700">
              Unlike Whisper (680k hrs weak supervision), <strong>wav2vec 2.0</strong> learns speech representations from unlabeled audio:
            </p>
            <ol className="space-y-2 text-xs text-slate-700 list-decimal pl-4">
              <li>CNN feature encoder turns 16 kHz raw waveform directly into latent frames <code className="font-mono">Z</code>.</li>
              <li>~49% of spans are masked and quantized into discrete codebook targets <code className="font-mono">Q</code>.</li>
              <li>Contrastive loss trains the Transformer context network to identify the true quantized frame among distractors.</li>
              <li>Fine-tune with CTC loss on just 10 minutes to 1 hour of labeled Hinglish banking audio for domain adaptation.</li>
            </ol>
          </section>
        </div>
      )}

      {topic === 'cascade' && (
        <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
          <div className="flex items-center gap-2">
            <GitCompare className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Cascaded Pipeline vs End-to-End Speech Models
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
            <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 space-y-2">
              <div className="font-display text-sm font-semibold text-slate-900">
                Streaming Cascaded (SurakshaVoice Production Choice)
              </div>
              <p className="font-mono text-[11px] text-blue-800">
                Mic -&gt; VAD -&gt; STT -&gt; RAG + Memory + Tools -&gt; LLM SSE -&gt; Normaliser -&gt; Sentence TTS
              </p>
              <ul className="space-y-1.5 text-slate-700">
                <li><strong>Auditability:</strong> Every intermediate transcript, tool call, and 1930 disclaimer is inspectable and deterministic.</li>
                <li><strong>Guardrails:</strong> Deterministic OTP/PIN redaction and fraud confirmation gates happen cleanly in text before speech output.</li>
                <li><strong>Modularity:</strong> Swap STT (Browser/Whisper/Gemini), LLM (Gemini/OpenAI), and TTS independently.</li>
                <li><strong>Trade-off:</strong> Loses paralinguistic emotion; hides latency via SSE sentence-level TTS streaming.</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white/85 p-4 space-y-2">
              <div className="font-display text-sm font-semibold text-slate-900">
                End-to-End Multimodal Speech-to-Speech
              </div>
              <p className="font-mono text-[11px] text-slate-600">
                Audio Stream &lt;-&gt; Single Native Audio Transformer &lt;-&gt; Audio Stream
              </p>
              <ul className="space-y-1.5 text-slate-700">
                <li><strong>Sub-350ms Turn Latency:</strong> Skips intermediate text tokenization between acoustic encoder and vocoder.</li>
                <li><strong>Paralinguistic Richness:</strong> Directly perceives tone, panic, laughter, and code-switching cadence.</li>
                <li><strong>Trade-off in Finance:</strong> Harder to enforce strict deterministic rules, regex PII redaction, or verifiable tool audit logs without a hybrid text side-channel.</li>
              </ul>
            </div>
          </div>
        </section>
      )}

      {topic === 'dl' && (
        <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Deep Learning Progression for Voice AI
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {DL_STAGES.map((stage, i) => (
              <div key={stage.name} className="rounded-2xl border border-slate-200 bg-white/85 p-4 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-semibold text-slate-900">
                    {i + 1}. {stage.name}
                  </span>
                  <span className="font-mono text-[11px] text-blue-700">{stage.era}</span>
                </div>
                <p className="text-slate-700 leading-relaxed">{stage.summary}</p>
                <p className="text-slate-500">
                  <strong>Voice Role:</strong> {stage.voiceRole}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {topic === 'transformer' && (
        <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Interactive Transformer &amp; Decoding Explorer
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 text-xs">
            <div className="space-y-3">
              <label htmlFor="tok-input" className="block font-medium text-slate-700">
                Tokenization &amp; Acoustic Frame Estimator
              </label>
              <textarea
                id="tok-input"
                rows={3}
                value={samplePrompt}
                onChange={(e) => setSamplePrompt(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white p-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
                <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                  <div className="text-[10px] text-slate-500">Words</div>
                  <div className="text-sm font-bold text-slate-900">{tokenStats.words}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                  <div className="text-[10px] text-slate-500">Est. BPE Tokens</div>
                  <div className="text-sm font-bold text-blue-700">{tokenStats.estTokens}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                  <div className="text-[10px] text-slate-500">20ms Audio Frames</div>
                  <div className="text-sm font-bold text-slate-900">{tokenStats.estAudioFrames}</div>
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white/85 p-4">
              <div>
                <label htmlFor="sim-temp" className="flex justify-between font-medium text-slate-700">
                  <span>Temperature (Logit Scaling z / T)</span>
                  <span className="font-mono tabular-nums">{simTemp.toFixed(1)}</span>
                </label>
                <input
                  id="sim-temp"
                  type="range"
                  min="0"
                  max="1.5"
                  step="0.1"
                  value={simTemp}
                  onChange={(e) => setSimTemp(Number(e.target.value))}
                  className="mt-1.5 w-full accent-blue-700"
                />
                <p className="mt-1 text-slate-600">
                  {simTemp <= 0.3
                    ? 'Factual Voice Mode (0.0–0.3): sharp distribution; ideal for UPI safety & tool calls.'
                    : simTemp <= 0.8
                      ? 'Balanced Conversational Mode (0.4–0.8): natural phrasing variety.'
                      : 'Creative / Chaotic Mode (>0.9): flattened distribution; unsafe for banking advice.'}
                </p>
              </div>

              <div>
                <label htmlFor="sim-topp" className="flex justify-between font-medium text-slate-700">
                  <span>Nucleus Sampling (Top-p)</span>
                  <span className="font-mono tabular-nums">{simTopP.toFixed(2)}</span>
                </label>
                <input
                  id="sim-topp"
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={simTopP}
                  onChange={(e) => setSimTopP(Number(e.target.value))}
                  className="mt-1.5 w-full accent-blue-700"
                />
              </div>

              <div>
                <label htmlFor="sim-ctx" className="flex justify-between font-medium text-slate-700">
                  <span>Prefill Context Tokens (System + Window + RAG)</span>
                  <span className="font-mono tabular-nums">{promptTokens} tok -&gt; ~{tokenStats.estTtftMs} ms TTFT</span>
                </label>
                <input
                  id="sim-ctx"
                  type="range"
                  min="60"
                  max="2500"
                  step="40"
                  value={promptTokens}
                  onChange={(e) => setPromptTokens(Number(e.target.value))}
                  className="mt-1.5 w-full accent-blue-700"
                />
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
