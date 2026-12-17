import {CheckCircle2, Clock, FlaskConical, Play, Trash2, XCircle} from 'lucide-react';
import {useMemo, useState} from 'react';
import {runInAppEvalSuite, type EvalCaseResult} from '../../lib/evalSuite';
import type {LatencyMetricRecord} from '../../types';

interface BenchmarksEvalPanelProps {
  latencyRecords: LatencyMetricRecord[];
  onClearLatency: () => void;
}

const PROVIDER_COMPARISON_ROWS = [
  ['STT · Browser SpeechRecognition', 'Zero cost, client-side', 'Slowest if final-only (~1–3s endpointing)'],
  ['STT · faster-whisper (base.en / int8)', 'Local CPU/GPU (~150 MB)', 'VAD filters silence; zero cloud leak'],
  ['STT · Gemini Transcribe / Whisper-1', 'Cloud API', 'Strong Hinglish & mixed-accent robustness'],
  ['TTS · Browser SpeechSynthesis', 'Zero cost, offline', 'TTFB ~40–120 ms; mechanical variance by OS'],
  ['TTS · gTTS (Google Free Endpoint)', 'Free cloud MP3 (~350 ms)', 'Clear pronunciation; needs Stage 1 normaliser'],
  ['TTS · Gemini / OpenAI / ElevenLabs', 'Cloud Neural', 'Most natural prosody; 250–700 ms TTFB'],
  ['TTS · Piper / Coqui XTTS', 'Local Neural', 'Offline VITS / consent-guarded multilingual synthesis'],
];

export function BenchmarksEvalPanel({latencyRecords, onClearLatency}: BenchmarksEvalPanelProps) {
  const [evalResults, setEvalResults] = useState<EvalCaseResult[]>([]);
  const [running, setRunning] = useState(false);

  const handleRunEval = async () => {
    setRunning(true);
    try {
      const res = await runInAppEvalSuite();
      setEvalResults(res);
    } finally {
      setRunning(false);
    }
  };

  const passCount = evalResults.filter((r) => r.passed).length;

  const avgStats = useMemo(() => {
    if (latencyRecords.length === 0) return null;
    const sum = latencyRecords.reduce(
      (acc, r) => ({
        stt: acc.stt + r.sttMs,
        ttft: acc.ttft + r.llmTtftMs,
        llm: acc.llm + r.llmTotalMs,
        tts: acc.tts + r.ttsTtfbMs,
        e2e: acc.e2e + r.e2eMs,
      }),
      {stt: 0, ttft: 0, llm: 0, tts: 0, e2e: 0},
    );
    const n = latencyRecords.length;
    return {
      stt: Math.round(sum.stt / n),
      ttft: Math.round(sum.ttft / n),
      llm: Math.round(sum.llm / n),
      tts: Math.round(sum.tts / n),
      e2e: Math.round(sum.e2e / n),
    };
  }, [latencyRecords]);

  return (
    <div className="space-y-6">
      {/* Automated Evaluation Suite */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Automated Pipeline Verification Suite (8 End-to-End Checks)
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Runs deterministic tests across Normaliser, G2P, Audio Mel DSP, RAG, 4-Tier Memory, Voice Linter, 8-State Machine, and Server Tools.
            </p>
          </div>

          <button
            type="button"
            disabled={running}
            onClick={() => void handleRunEval()}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{running ? 'Running Checks…' : 'Run Automated Eval Suite'}</span>
          </button>
        </div>

        {evalResults.length > 0 && (
          <>
            <div className="font-mono text-xs font-semibold text-slate-800">
              Result: {passCount}/{evalResults.length} checks passed
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {evalResults.map((r) => (
                <div
                  key={r.id}
                  className={`rounded-2xl border p-3.5 text-xs space-y-1 ${
                    r.passed ? 'border-emerald-200 bg-emerald-50/55' : 'border-rose-200 bg-rose-50/65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                      {r.passed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-600" aria-hidden="true" />
                      )}
                      {r.category} · {r.name}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">{r.durationMs} ms</span>
                  </div>
                  <p className="text-slate-700">{r.detail}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Live Turn Latency Telemetry */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Measured Stage Latency Telemetry ({latencyRecords.length} turns)
              </h2>
              {avgStats && (
                <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                  Avg STT {avgStats.stt} ms · LLM TTFT {avgStats.ttft} ms · LLM Total {avgStats.llm} ms · TTS TTFB {avgStats.tts} ms · E2E {avgStats.e2e} ms
                </p>
              )}
            </div>
          </div>

          {latencyRecords.length > 0 && (
            <button
              type="button"
              onClick={onClearLatency}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-rose-700 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Logs</span>
            </button>
          )}
        </div>

        {latencyRecords.length === 0 ? (
          <p className="text-xs text-slate-500">
            No live conversation turns measured yet. Speak or type in the Voice tab to record STT, LLM TTFT, TTS TTFB, and End-to-End timing here.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white/90">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-[11px] uppercase text-slate-600">
                <tr>
                  <th className="px-3 py-2">Pipeline (STT / LLM / TTS)</th>
                  <th className="px-3 py-2 text-right">STT</th>
                  <th className="px-3 py-2 text-right">TTFT</th>
                  <th className="px-3 py-2 text-right">LLM</th>
                  <th className="px-3 py-2 text-right">TTS TTFB</th>
                  <th className="px-3 py-2 text-right">E2E</th>
                  <th className="px-3 py-2 text-right">Words</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                {latencyRecords.slice(0, 15).map((r) => (
                  <tr key={r.id}>
                    <td className="px-3 py-2 text-slate-800">
                      {r.sttProvider} · {r.llmProvider} · {r.ttsProvider}
                    </td>
                    <td className="px-3 py-2 text-right">{r.sttMs} ms</td>
                    <td className="px-3 py-2 text-right text-blue-700">{r.llmTtftMs} ms</td>
                    <td className="px-3 py-2 text-right">{r.llmTotalMs} ms</td>
                    <td className="px-3 py-2 text-right">{r.ttsTtfbMs} ms</td>
                    <td className="px-3 py-2 text-right font-semibold">{r.e2eMs} ms</td>
                    <td className="px-3 py-2 text-right">{r.wordCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Engine Tradeoff Matrix */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-3">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Local vs Cloud STT &amp; TTS Engine Comparison
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white/90">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-[11px] uppercase text-slate-600">
              <tr>
                <th className="px-3 py-2">Engine</th>
                <th className="px-3 py-2">Deployment / Cost</th>
                <th className="px-3 py-2">Latency &amp; Quality Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PROVIDER_COMPARISON_ROWS.map(([eng, mode, note]) => (
                <tr key={eng}>
                  <td className="px-3 py-2 font-medium text-slate-900">{eng}</td>
                  <td className="px-3 py-2 font-mono text-[11px] text-slate-600">{mode}</td>
                  <td className="px-3 py-2 text-slate-600">{note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
