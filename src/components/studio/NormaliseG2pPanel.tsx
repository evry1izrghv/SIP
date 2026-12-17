import {CheckCircle2, Play, Sparkles, Volume2} from 'lucide-react';
import {useMemo, useState} from 'react';
import {DEFAULT_TTS_SAMPLE, normalise, text_to_phonemes} from '../../lib/textNormaliser';
import {tts} from '../../lib/providers';
import {voice_analysis} from '../../lib/voiceUtils';
import type {AppSettings} from '../../types';

interface NormaliseG2pPanelProps {
  settings: AppSettings;
}

const SAMPLE_PRESETS = [
  {
    label: 'Session 3 Standard Sample',
    text: DEFAULT_TTS_SAMPLE,
  },
  {
    label: 'Banking Alert Sample',
    text: 'Txn #408 for $125.50 on 04/15/2026 via RBI RTGS. Dr. Rao called at 6:30pm.',
  },
  {
    label: 'Markdown + Parentheses Linter Test',
    text: '1. **Check account** (immediately) via *official app* or call 1930 for help.',
  },
];

export function NormaliseG2pPanel({settings}: NormaliseG2pPanelProps) {
  const [inputText, setInputText] = useState(DEFAULT_TTS_SAMPLE);
  const [speaking, setSpeaking] = useState(false);

  const normalised = useMemo(() => normalise(inputText), [inputText]);
  const phonemeRows = useMemo(() => text_to_phonemes(normalised), [normalised]);
  const analysis = useMemo(() => voice_analysis(inputText), [inputText]);

  const handleSpeak = async () => {
    setSpeaking(true);
    try {
      await tts(normalised, settings);
    } finally {
      setSpeaking(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 5-Stage TTS Pipeline Diagram */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-3">
        <h2 className="font-display text-base font-semibold text-slate-900">
          5-Stage TTS &amp; Pronunciation Pipeline
        </h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 text-xs">
          {[
            ['1. Normalise', 'Currency, dates, #IDs, times, abbr, acronyms'],
            ['2. G2P (ARPAbet)', 'CMU dictionary lookup + heuristic fallback'],
            ['3. Acoustic + Vocoder', 'SpeechSynthesis / gTTS / Gemini / Piper'],
            ['4. Mel-Spectrogram', '80 mel bands · n_fft=1024 · hop=256'],
            ['5. PCM Waveform', 'Time-domain samples & live playback'],
          ].map(([title, desc]) => (
            <div key={title} className="rounded-2xl border border-slate-200/80 bg-white/80 p-3">
              <div className="font-semibold text-slate-900">{title}</div>
              <div className="mt-0.5 text-[11px] text-slate-500">{desc}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Stage 1 + Voice Friendliness Linter */}
        <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Stage 1 · Text Normalisation &amp; Voice Linter
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setInputText(p.text)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={3}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            aria-label="Raw text to normalise"
            className="w-full rounded-2xl border border-slate-200 bg-white p-3 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />

          <div className="rounded-2xl border border-blue-200/80 bg-blue-50/70 p-3.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-blue-800">
                Normalised Spoken Output
              </span>
              <button
                type="button"
                disabled={speaking || !normalised}
                onClick={() => void handleSpeak()}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-blue-700 px-3 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-50"
              >
                {speaking ? <Volume2 className="h-3.5 w-3.5 animate-pulse" /> : <Play className="h-3.5 w-3.5" />}
                <span>{speaking ? 'Speaking…' : 'Speak Normalised'}</span>
              </button>
            </div>
            <p className="text-xs font-medium leading-relaxed text-slate-900">{normalised}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/85 p-3.5 text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-slate-900">
              {analysis.voiceFriendly ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
              )}
              <span>voice_analysis() Linter</span>
            </div>
            <p className={analysis.voiceFriendly ? 'text-emerald-700' : 'text-amber-800'}>
              {analysis.summary}
            </p>
            <div className="font-mono text-[11px] text-slate-500 tabular-nums">
              Words: {analysis.wordCount} · Markdown: {analysis.hasMarkdown ? 'Yes' : 'No'} · Lists:{' '}
              {analysis.hasLists ? 'Yes' : 'No'} · Parentheses: {analysis.hasParentheses ? 'Yes' : 'No'}
            </div>
          </div>
        </section>

        {/* Stage 2 · G2P Phoneme Table */}
        <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Stage 2 · Grapheme-to-Phoneme (ARPAbet)
              </h3>
              <p className="text-xs text-slate-600">
                CMU dictionary matches vs heuristic letter-to-sound fallbacks.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {phonemeRows.length} tokens
            </span>
          </div>

          <div className="max-h-[340px] overflow-y-auto rounded-2xl border border-slate-200 bg-white/90">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-100/95 text-[11px] font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-3 py-2">Word</th>
                  <th className="px-3 py-2">Phonemes</th>
                  <th className="px-3 py-2">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {phonemeRows.map((row, idx) => (
                  <tr key={`${row.word}-${idx}`} className={row.source === 'heuristic' ? 'bg-amber-50/70' : ''}>
                    <td className="px-3 py-1.5 font-sans font-medium text-slate-900">{row.word}</td>
                    <td className="px-3 py-1.5 text-slate-700">{row.phonemes}</td>
                    <td className="px-3 py-1.5">
                      <span
                        className={
                          row.source === 'heuristic' ? 'font-semibold text-amber-800' : 'text-emerald-700'
                        }
                      >
                        {row.source}
                        {row.source === 'heuristic' ? ' (guessed)' : ''}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
