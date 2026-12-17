export interface RecordedAudioClip {
  blob: Blob;
  base64: string;
  mimeType: string;
  durationSec: number;
  pcmSamples: Float32Array;
  sampleRate: number;
}

export interface VadSegment {
  startSec: number;
  endSec: number;
  rmsDb: number;
  isSpeech: boolean;
}

export interface AudioAnalysisResult {
  sampleRate: number;
  resampledRate: number;
  durationSec: number;
  sampleCount: number;
  rms: number;
  peak: number;
  zeroCrossingRate: number;
  silenceRatio: number;
  speechSegments: VadSegment[];
  nMels: number;
  nFrames: number;
  melSpectrogramDb: number[][]; // [melBand][frame]
  fftSize: number;
  hopLength: number;
}

export function arrayBufferToBase64Chunked(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export async function recordOnce(seconds = 5): Promise<RecordedAudioClip> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    throw new Error('Microphone recording API is unavailable in this browser.');
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  });

  const mimeCandidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
  const supportedMime =
    typeof MediaRecorder !== 'undefined'
      ? mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? ''
      : '';

  const recorder = supportedMime
    ? new MediaRecorder(stream, {mimeType: supportedMime})
    : new MediaRecorder(stream);

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) chunks.push(event.data);
  };

  recorder.start(100);
  await new Promise((resolve) => setTimeout(resolve, Math.max(500, seconds * 1000)));

  await new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
    if (recorder.state !== 'inactive') {
      recorder.stop();
    } else {
      resolve();
    }
  });

  stream.getTracks().forEach((track) => track.stop());

  const mimeType = recorder.mimeType || supportedMime || 'audio/webm';
  const blob = new Blob(chunks, {type: mimeType});
  const arrayBuffer = await blob.arrayBuffer();
  const base64 = arrayBufferToBase64Chunked(arrayBuffer);

  let sampleRate = 16000;
  let pcmSamples = new Float32Array(0);
  let durationSec = seconds;

  if (typeof window !== 'undefined') {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      try {
        const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
        sampleRate = decoded.sampleRate;
        durationSec = decoded.duration;
        pcmSamples = new Float32Array(decoded.getChannelData(0));
      } finally {
        await ctx.close().catch(() => {});
      }
    }
  }

  return {
    blob,
    base64,
    mimeType,
    durationSec,
    pcmSamples,
    sampleRate,
  };
}

export function resamplePcm(samples: Float32Array, fromRate: number, toRate: number): Float32Array {
  if (!samples.length || fromRate <= 0 || toRate <= 0 || fromRate === toRate) {
    return samples;
  }
  const ratio = fromRate / toRate;
  const outLength = Math.max(1, Math.floor(samples.length / ratio));
  const out = new Float32Array(outLength);
  for (let i = 0; i < outLength; i++) {
    const srcIdx = i * ratio;
    const low = Math.floor(srcIdx);
    const high = Math.min(samples.length - 1, low + 1);
    const frac = srcIdx - low;
    out[i] = samples[low] * (1 - frac) + samples[high] * frac;
  }
  return out;
}

function hannWindow(size: number): Float32Array {
  const win = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    win[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (size - 1)));
  }
  return win;
}

function fftMagnitudeSq(frame: Float32Array): Float32Array {
  const n = frame.length;
  const real = new Float32Array(n);
  const imag = new Float32Array(n);
  real.set(frame);

  let j = 0;
  for (let i = 0; i < n; i++) {
    if (i < j) {
      const tr = real[i];
      real[i] = real[j];
      real[j] = tr;
    }
    let m = n >> 1;
    while (m >= 1 && j >= m) {
      j -= m;
      m >>= 1;
    }
    j += m;
  }

  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1;
    const step = (-2 * Math.PI) / size;
    for (let i = 0; i < n; i += size) {
      for (let k = 0; k < half; k++) {
        const angle = k * step;
        const wr = Math.cos(angle);
        const wi = Math.sin(angle);
        const idx = i + k + half;
        const tr = wr * real[idx] - wi * imag[idx];
        const ti = wr * imag[idx] + wi * real[idx];
        real[idx] = real[i + k] - tr;
        imag[idx] = imag[i + k] - ti;
        real[i + k] += tr;
        imag[i + k] += ti;
      }
    }
  }

  const bins = n / 2 + 1;
  const magSq = new Float32Array(bins);
  for (let i = 0; i < bins; i++) {
    magSq[i] = real[i] * real[i] + imag[i] * imag[i];
  }
  return magSq;
}

function hzToMel(hz: number): number {
  return 2595 * Math.log10(1 + hz / 700);
}

function melToHz(mel: number): number {
  return 700 * (10 ** (mel / 2595) - 1);
}

function buildMelFilterbank(sampleRate: number, nFft: number, nMels: number): number[][] {
  const bins = nFft / 2 + 1;
  const lowMel = hzToMel(0);
  const highMel = hzToMel(sampleRate / 2);
  const melPoints: number[] = [];
  for (let i = 0; i < nMels + 2; i++) {
    melPoints.push(lowMel + ((highMel - lowMel) * i) / (nMels + 1));
  }
  const hzPoints = melPoints.map(melToHz);
  const fftBins = hzPoints.map((hz) => Math.floor(((nFft + 1) * hz) / sampleRate));

  const bank: number[][] = [];
  for (let m = 1; m <= nMels; m++) {
    const filter = new Array<number>(bins).fill(0);
    const left = fftBins[m - 1];
    const center = fftBins[m];
    const right = fftBins[m + 1];

    for (let k = left; k < center; k++) {
      if (k >= 0 && k < bins && center > left) {
        filter[k] = (k - left) / (center - left);
      }
    }
    for (let k = center; k <= right; k++) {
      if (k >= 0 && k < bins && right > center) {
        filter[k] = (right - k) / (right - center);
      }
    }
    bank.push(filter);
  }
  return bank;
}

export function powerToDb(power: number[][]): number[][] {
  let maxVal = 1e-10;
  for (const row of power) {
    for (const v of row) {
      if (v > maxVal) maxVal = v;
    }
  }
  return power.map((row) =>
    row.map((val) => {
      const db = 10 * Math.log10(Math.max(1e-10, val) / maxVal);
      return Math.max(-80, Math.min(0, db));
    }),
  );
}

export function detectSpeechSegments(
  samples: Float32Array,
  sampleRate: number,
  frameDurationMs = 30,
  energyThreshold = 0.018,
): VadSegment[] {
  if (!samples.length || sampleRate <= 0) return [];
  const step = Math.max(1, Math.floor((sampleRate * frameDurationMs) / 1000));
  const rawFrames: Array<{startSec: number; endSec: number; rms: number; isSpeech: boolean}> = [];

  for (let i = 0; i < samples.length; i += step) {
    const end = Math.min(samples.length, i + step);
    let sq = 0;
    for (let j = i; j < end; j++) {
      sq += samples[j] * samples[j];
    }
    const rms = Math.sqrt(sq / Math.max(1, end - i));
    rawFrames.push({
      startSec: i / sampleRate,
      endSec: end / sampleRate,
      rms,
      isSpeech: rms >= energyThreshold,
    });
  }

  const merged: VadSegment[] = [];
  for (const f of rawFrames) {
    const db = 20 * Math.log10(Math.max(1e-5, f.rms));
    const prev = merged[merged.length - 1];
    if (prev && prev.isSpeech === f.isSpeech) {
      prev.endSec = f.endSec;
      prev.rmsDb = (prev.rmsDb + db) / 2;
    } else {
      merged.push({
        startSec: f.startSec,
        endSec: f.endSec,
        rmsDb: db,
        isSpeech: f.isSpeech,
      });
    }
  }
  return merged;
}

export function analyzePcmAudio(
  rawSamples: Float32Array,
  sampleRate: number,
  options: {targetRate?: number; nFft?: number; hopLength?: number; nMels?: number} = {},
): AudioAnalysisResult {
  const targetRate = options.targetRate ?? 16000;
  const nFft = options.nFft ?? 1024;
  const hopLength = options.hopLength ?? 256;
  const nMels = options.nMels ?? 80;

  const samples = resamplePcm(rawSamples, sampleRate, targetRate);
  const length = samples.length;
  const durationSec = length / targetRate;

  let sqSum = 0;
  let peak = 0;
  let zcrCount = 0;
  for (let i = 0; i < length; i++) {
    const s = samples[i];
    sqSum += s * s;
    const absS = Math.abs(s);
    if (absS > peak) peak = absS;
    if (i > 0 && ((samples[i - 1] >= 0 && s < 0) || (samples[i - 1] < 0 && s >= 0))) {
      zcrCount++;
    }
  }

  const rms = Math.sqrt(sqSum / Math.max(1, length));
  const zeroCrossingRate = zcrCount / Math.max(1, length - 1);
  const speechSegments = detectSpeechSegments(samples, targetRate);
  const silenceDur = speechSegments
    .filter((s) => !s.isSpeech)
    .reduce((acc, s) => acc + (s.endSec - s.startSec), 0);
  const silenceRatio = durationSec > 0 ? Math.min(1, silenceDur / durationSec) : 1;

  // Frame into nFft windows with centered reflection/zero padding like librosa
  const pad = Math.floor(nFft / 2);
  const padded = new Float32Array(length + pad * 2);
  padded.set(samples, pad);

  const nFrames = Math.max(1, Math.floor((padded.length - nFft) / hopLength) + 1);
  const window = hannWindow(nFft);
  const filterbank = buildMelFilterbank(targetRate, nFft, nMels);

  const melPower: number[][] = Array.from({length: nMels}, () => new Array<number>(nFrames).fill(0));
  const frameBuf = new Float32Array(nFft);

  for (let f = 0; f < nFrames; f++) {
    const start = f * hopLength;
    for (let k = 0; k < nFft; k++) {
      frameBuf[k] = (padded[start + k] ?? 0) * window[k];
    }
    const powerSpec = fftMagnitudeSq(frameBuf);
    for (let m = 0; m < nMels; m++) {
      const weights = filterbank[m];
      let sum = 0;
      for (let k = 0; k < weights.length; k++) {
        if (weights[k] > 0) sum += powerSpec[k] * weights[k];
      }
      melPower[m][f] = sum;
    }
  }

  const melSpectrogramDb = powerToDb(melPower);

  return {
    sampleRate,
    resampledRate: targetRate,
    durationSec,
    sampleCount: length,
    rms,
    peak,
    zeroCrossingRate,
    silenceRatio,
    speechSegments,
    nMels,
    nFrames,
    melSpectrogramDb,
    fftSize: nFft,
    hopLength,
  };
}

export function generateSyntheticSpeechSample(durationSec = 2.4, sampleRate = 16000): Float32Array {
  const count = Math.floor(durationSec * sampleRate);
  const out = new Float32Array(count);

  // Two simulated voiced syllables separated by quiet VAD gaps (realistic harmonic stacks for F0 + F1 + F2)
  for (let i = 0; i < count; i++) {
    const t = i / sampleRate;
    let envelope = 0;
    if (t >= 0.2 && t <= 0.95) {
      envelope = Math.sin(((t - 0.2) / 0.75) * Math.PI);
    } else if (t >= 1.25 && t <= 2.15) {
      envelope = Math.sin(((t - 1.25) / 0.9) * Math.PI);
    }

    const f0 = 150 + 28 * Math.sin(2 * Math.PI * 1.4 * t);
    const harmonics =
      0.5 * Math.sin(2 * Math.PI * f0 * t) +
      0.32 * Math.sin(2 * Math.PI * f0 * 3 * t) +
      0.22 * Math.sin(2 * Math.PI * f0 * 6 * t) +
      0.12 * Math.sin(2 * Math.PI * f0 * 11 * t);

    out[i] = envelope * harmonics * 0.65;
  }
  return out;
}
