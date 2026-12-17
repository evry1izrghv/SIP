import {Play, Sparkles, Terminal, Wrench} from 'lucide-react';
import {useEffect, useState} from 'react';
import {voice_analysis} from '../../lib/voiceUtils';
import type {LlmProviderId, ToolCallTrace} from '../../types';

interface ToolCatalogItem {
  name: string;
  description: string;
  parametersSchema: Record<string, unknown>;
}

interface ToolsPromptsPanelProps {
  llmProvider: LlmProviderId;
}

const DEFAULT_PROMPT_A = 'You are a helpful AI assistant.';
const DEFAULT_PROMPT_B =
  'You are SurakshaVoice, a calm Indian banking and AI voice assistant. Speak in 1 to 2 brief spoken sentences. Never use lists, markdown, or parentheses.';

export function ToolsPromptsPanel({llmProvider}: ToolsPromptsPanelProps) {
  const [catalog, setCatalog] = useState<ToolCatalogItem[]>([]);
  const [selectedTool, setSelectedTool] = useState('calculator');
  const [argsJson, setArgsJson] = useState('{"expression": "(15000 * 0.18) + 450"}');
  const [toolResult, setToolResult] = useState<ToolCallTrace | null>(null);
  const [toolBusy, setToolBusy] = useState(false);

  const [transcript, setTranscript] = useState('How do I report an unauthorized UPI debit immediately?');
  const [promptA, setPromptA] = useState(DEFAULT_PROMPT_A);
  const [promptB, setPromptB] = useState(DEFAULT_PROMPT_B);
  const [abBusy, setAbBusy] = useState(false);
  const [abError, setAbError] = useState<string | null>(null);
  const [abOutput, setAbOutput] = useState<{
    resultA: {reply: string; latencyMs: number};
    resultB: {reply: string; latencyMs: number};
  } | null>(null);

  useEffect(() => {
    fetch('/api/tools')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: {tools?: ToolCatalogItem[]} | null) => {
        if (data?.tools) setCatalog(data.tools);
      })
      .catch(() => {
        // Ignore offline error
      });
  }, []);

  const selectPreset = (name: string, args: Record<string, unknown>) => {
    setSelectedTool(name);
    setArgsJson(JSON.stringify(args, null, 2));
  };

  const handleRunTool = async () => {
    setToolBusy(true);
    try {
      let parsed: Record<string, unknown> = {};
      try {
        parsed = JSON.parse(argsJson) as Record<string, unknown>;
      } catch {
        setToolResult({
          name: selectedTool,
          args: {},
          result: 'Invalid JSON arguments.',
          durationMs: 0,
          status: 'error',
        });
        return;
      }
      const res = await fetch('/api/tools/execute', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name: selectedTool, args: parsed}),
      });
      const data = (await res.json()) as ToolCallTrace;
      setToolResult(data);
    } finally {
      setToolBusy(false);
    }
  };

  const handleRunAbTest = async () => {
    setAbBusy(true);
    setAbError(null);
    try {
      const res = await fetch('/api/ab-test', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({transcript, promptA, promptB, llmProvider}),
      });
      const data = (await res.json()) as {
        resultA?: {reply: string; latencyMs: number};
        resultB?: {reply: string; latencyMs: number};
        error?: string;
      };
      if (!res.ok || !data.resultA || !data.resultB) {
        setAbError(data.error || 'Prompt A/B request failed (check GEMINI_API_KEY on server).');
        return;
      }
      setAbOutput({resultA: data.resultA, resultB: data.resultB});
    } catch (err) {
      setAbError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setAbBusy(false);
    }
  };

  const analysisA = abOutput ? voice_analysis(abOutput.resultA.reply) : null;
  const analysisB = abOutput ? voice_analysis(abOutput.resultB.reply) : null;

  return (
    <div className="space-y-6">
      {/* Tool Registry & Live Dispatcher */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Deterministic Tool Registry &amp; Sandbox Dispatcher
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => selectPreset('calculator', {expression: '(45000 * 0.18) + 1930'})}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
            >
              Safe Calculator
            </button>
            <button
              type="button"
              onClick={() => selectPreset('get_weather', {city: 'Mumbai'})}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
            >
              Live Weather (Open-Meteo)
            </button>
            <button
              type="button"
              onClick={() => selectPreset('lookup_upi_safety_protocol', {category: 'unauthorized_upi'})}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
            >
              1930 Safety SOP
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="space-y-2">
            {catalog.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => setSelectedTool(t.name)}
                className={`w-full rounded-2xl border p-3 text-left text-xs transition-colors ${
                  selectedTool === t.name
                    ? 'border-blue-600 bg-blue-50/70'
                    : 'border-slate-200 bg-white/80 hover:border-slate-300'
                }`}
              >
                <div className="font-mono font-semibold text-slate-900">{t.name}()</div>
                <p className="mt-0.5 text-slate-600">{t.description}</p>
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <label htmlFor="tool-args-json" className="block text-xs font-medium text-slate-700">
              Arguments JSON for <span className="font-mono">{selectedTool}</span>
            </label>
            <textarea
              id="tool-args-json"
              rows={4}
              value={argsJson}
              onChange={(e) => setArgsJson(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white p-3 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="button"
              disabled={toolBusy}
              onClick={() => void handleRunTool()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-45"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{toolBusy ? 'Executing…' : 'Execute Server Tool'}</span>
            </button>

            {toolResult && (
              <div className="rounded-2xl border border-slate-200 bg-slate-900 p-3.5 text-xs text-slate-100 space-y-1">
                <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Terminal className="h-3 w-3" aria-hidden="true" />
                    {toolResult.name} · {toolResult.status}
                  </span>
                  <span className="tabular-nums">{toolResult.durationMs} ms</span>
                </div>
                <pre className="whitespace-pre-wrap font-mono text-[11px] text-emerald-300">
                  {toolResult.result}
                </pre>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Prompt A/B Testing */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              System Prompt A/B Test &amp; Voice-Friendliness Comparison
            </h2>
          </div>
          <span className="font-mono text-xs text-slate-500">Model: {llmProvider}</span>
        </div>

        <input
          type="text"
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          aria-label="Test user transcript"
          placeholder="Enter user spoken transcript…"
          className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prompt-a" className="block text-xs font-medium text-slate-700">
              Prompt A (Generic Chatbot)
            </label>
            <textarea
              id="prompt-a"
              rows={3}
              value={promptA}
              onChange={(e) => setPromptA(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-white p-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="prompt-b" className="block text-xs font-medium text-slate-700">
              Prompt B (Voice-Optimized)
            </label>
            <textarea
              id="prompt-b"
              rows={3}
              value={promptB}
              onChange={(e) => setPromptB(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-white p-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="button"
          disabled={abBusy || !transcript.trim()}
          onClick={() => void handleRunAbTest()}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-blue-700 px-4 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-45"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{abBusy ? 'Running Live A/B Test…' : 'Run Live Prompt A/B Test'}</span>
        </button>

        {abError && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{abError}</p>
        )}

        {abOutput && analysisA && analysisB && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              {title: 'Prompt A Output', data: abOutput.resultA, analysis: analysisA},
              {title: 'Prompt B Output', data: abOutput.resultB, analysis: analysisB},
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-white/90 p-4 text-xs space-y-2">
                <div className="flex items-center justify-between font-semibold text-slate-900">
                  <span>{item.title}</span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    {item.data.latencyMs} ms · {item.analysis.wordCount} words (~{Math.round((item.analysis.wordCount / 150) * 60)}s speech)
                  </span>
                </div>
                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{item.data.reply}</p>
                <div
                  className={`rounded-xl px-3 py-2 font-medium ${
                    item.analysis.voiceFriendly
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {item.analysis.summary}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
