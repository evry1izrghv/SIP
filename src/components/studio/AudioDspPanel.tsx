import {Activity, Mic, Waves} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {
  analyzePcmAudio,
  generateSyntheticSpeechSample,
  recordOnce,
  resamplePcm,
  type AudioAnalysisResult,
} from '../../lib/audioDsp';

function viridisColor(norm: number): [number, number, number] {
  const t = Math.max(0, Math.min(1, norm));
  const r = Math.round(255 * Math.min(1, Math.max(0, 0.267 + t * (1.8 * t - 0.7))));
  const g = Math.round(255 * Math.min(1, Math.max(0, 0.005 + 0.9 * t)));
  const b = Math.round(255 * Math.min(1, Math.max(0, 0.33 + 0.45 * Math.sin(Math.PI * t) - 0.2 * t)));
  return [r, g, b];
}

interface DspViewState {
  samples: Float32Array;
  analysis: AudioAnalysisResult;
}

function buildDspState(raw: Float32Array, rawRate: number, targetRate: number): DspViewState {
  const resampled = resamplePcm(raw, rawRate, targetRate);
  const analysis = analyzePcmAudio(raw, rawRate, {
    targetRate,
    nFft: 1024,
    hopLength: 256,
    nMels: 80,
  });
  return {samples: resampled, analysis};
}

export function AudioDspPanel() {
  const [targetRate, setTargetRate] = useState<16000 | 24000>(16000);
  const [dsp, setDsp] = useState<DspViewState>(() => {
    const sample = generateSyntheticSpeechSample(2.8, 24000);
    return buildDspState(sample, 24000, 16000);
  });
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const melCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const {samples, analysis} = dsp;

    const wc = waveCanvasRef.current;
    if (wc) {
      const ctx = wc.getContext('2d');
      if (ctx) {
        const w = wc.width;
        const h = wc.height;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = '#CBD5E1';
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.stroke();

        const step = Math.max(1, Math.floor(samples.length / w));
        ctx.strokeStyle = '#0284C7';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let x = 0; x < w; x++) {
          const idx = Math.min(samples.length - 1, x * step);
          const v = samples[idx] ?? 0;
          const y = h / 2 - v * (h * 0.44);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    const mc = melCanvasRef.current;
    if (mc && analysis.melSpectrogramDb.length > 0) {
      const ctx = mc.getContext('2d');
      if (ctx) {
        const nMels = analysis.melSpectrogramDb.length;
        const nFrames = analysis.melSpectrogramDb[0]?.length ?? 0;
        const w = mc.width;
        const h = mc.height;
        const imgData = ctx.createImageData(w, h);
        for (let py = 0; py < h; py++) {
          const melIdx = Math.min(nMels - 1, Math.floor(((h - 1 - py) / h) * nMels));
          const row = analysis.melSpectrogramDb[melIdx];
          for (let px = 0; px < w; px++) {
            const frameIdx = Math.min(nFrames - 1, Math.floor((px / w) * nFrames));
            const db = row?.[frameIdx] ?? -80;
            const norm = (db + 80) / 80;
            const [r, g, b] = viridisColor(norm);
            const offset = (py * w + px) * 4;
            imgData.data[offset] = r;
            imgData.data[offset + 1] = g;
            imgData.data[offset + 2] = b;
            imgData.data[offset + 3] = 255;
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }
    }
  }, [dsp]);

  const handleLoadSynthetic = () => {
    setError(null);
    const syn = generateSyntheticSpeechSample(3.2, 24000);
    setDsp(buildDspState(syn, 24000, targetRate));
  };

  const handleRecordLive = async () => {
    setError(null);
    setRecording(true);
    try {
      const clip = await recordOnce(4);
      if (clip.pcmSamples.length > 0) {
        setDsp(buildDspState(clip.pcmSamples, clip.sampleRate, targetRate));
      } else {
        setError('No PCM samples decoded from microphone clip.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to record microphone audio.');
    } finally {
      setRecording(false);
    }
  };

  const {analysis} = dsp;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Audio DSP · PCM Waveform, 80-Mel Spectrogram &amp; RMS VAD
            </h2>
            <p className="text-xs text-slate-600">
              Record 4 seconds via <code className="font-mono">recordOnce()</code> or synthesize harmonic speech for Radix-2 FFT + Mel filterbank analysis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Target sample rate"
              value={targetRate}
              onChange={(e) => setTargetRate(Number(e.target.value) as 16000 | 24000)}
              className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 text-xs font-mono text-slate-800"
            >
              <option value={16000}>16,000 Hz (Whisper ASR)</option>
              <option value={24000}>24,000 Hz (gTTS / Vocoder)</option>
            </select>
            <button
              type="button"
              onClick={handleLoadSynthetic}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-800 hover:bg-slate-100"
            >
              <Waves className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
              <span>Synthetic Speech Sample</span>
            </button>
            <button
              type="button"
              disabled={recording}
              onClick={() => void handleRecordLive()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{recording ? 'Recording 4s…' : 'Record 4s Live Mic'}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{error}</div>
        )}

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 font-mono tabular-nums">
          <span>Input: {analysis.sampleRate} Hz</span>
          <span>Resampled: {analysis.resampledRate} Hz</span>
          <span>Duration: {analysis.durationSec.toFixed(2)} s</span>
          <span>Samples: {analysis.sampleCount.toLocaleString()}</span>
          <span>Mel shape: ({analysis.nMels}, {analysis.nFrames})</span>
          <span>RMS: {analysis.rms.toFixed(3)} · Peak: {analysis.peak.toFixed(3)}</span>
          <span>Silence: {(analysis.silenceRatio * 100).toFixed(0)}%</span>
        </div>

        <div className="space-y-4">
          <div>
            <div className="mb-1.5 text-xs font-medium text-slate-700">Raw Time-Domain PCM Waveform</div>
            <canvas
              ref={waveCanvasRef}
              width={760}
              height={130}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50"
            />
          </div>

          <div>
            <div className="mb-1.5 text-xs font-medium text-slate-700">
              Log Mel-Spectrogram ({analysis.nMels} mel bands · n_fft={analysis.fftSize} · hop={analysis.hopLength} · Viridis dB)
            </div>
            <canvas
              ref={melCanvasRef}
              width={760}
              height={200}
              className="w-full rounded-2xl border border-slate-200"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white/85 p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
            <Activity className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>RMS Voice Activity Detection (VAD) Segments ({analysis.speechSegments.length} detected)</span>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-[11px]">
            {analysis.speechSegments.map((seg, i) => (
              <span
                key={i}
                className={`rounded-lg px-2.5 py-1 ${
                  seg.isSpeech ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {seg.isSpeech ? 'SPEECH' : 'SILENCE'} {seg.startSec.toFixed(2)}s – {seg.endSec.toFixed(2)}s ({seg.rmsDb.toFixed(0)} dB)
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
