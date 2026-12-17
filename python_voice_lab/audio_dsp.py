"""
Audio DSP & Mel-Spectrogram Pipeline
Matches Course Session 3 librosa pipeline:
  samples, sr = librosa.load(path, sr=None, mono=True)
  mel = librosa.feature.melspectrogram(y=samples, sr=sr, n_fft=1024, hop_length=256, n_mels=80)
  mel_db = librosa.power_to_db(mel, ref=np.max)
Also includes pure-Python RMS, zero-crossing rate, silence detection, and synthetic speech signal helpers
that execute without external scientific dependencies.
"""

import math
from typing import Dict, List, Tuple


def compute_librosa_mel_spectrogram(audio_path: str, n_fft: int = 1024, hop_length: int = 256, n_mels: int = 80) -> Dict[str, object]:
    """Compute mel-spectrogram (in dB) from an audio file using librosa."""
    import librosa  # type: ignore
    import numpy as np  # type: ignore

    samples, sr = librosa.load(audio_path, sr=None, mono=True)
    mel = librosa.feature.melspectrogram(
        y=samples,
        sr=sr,
        n_fft=n_fft,
        hop_length=hop_length,
        n_mels=n_mels,
    )
    mel_db = librosa.power_to_db(mel, ref=np.max)
    return {
        "sample_rate": int(sr),
        "samples": int(len(samples)),
        "duration_sec": round(len(samples) / sr, 3),
        "shape": tuple(mel_db.shape),
        "mel_db": mel_db,
    }


def generate_synthetic_speech(duration_sec: float = 2.0, sr: int = 16000) -> List[float]:
    """Generate a two-syllable harmonic speech test waveform separated by silence."""
    total = int(duration_sec * sr)
    out: List[float] = []
    for i in range(total):
        t = i / sr
        env = 0.0
        if 0.15 <= t <= 0.85:
            env = math.sin(((t - 0.15) / 0.7) * math.pi)
        elif 1.15 <= t <= 1.85:
            env = math.sin(((t - 1.15) / 0.7) * math.pi)
        f0 = 150.0 + 25.0 * math.sin(2 * math.pi * 1.3 * t)
        val = 0.5 * math.sin(2 * math.pi * f0 * t) + 0.25 * math.sin(2 * math.pi * 3 * f0 * t)
        out.append(env * val * 0.65)
    return out


def analyze_pcm_metrics(samples: List[float], sr: int = 16000, threshold: float = 0.018) -> Dict[str, object]:
    """Pure-Python RMS energy, ZCR, and VAD speech/silence segmentation."""
    if not samples or sr <= 0:
        return {"rms": 0.0, "peak": 0.0, "zcr": 0.0, "silence_ratio": 1.0, "segments": []}

    sq = sum(x * x for x in samples)
    peak = max(abs(x) for x in samples)
    zcr_hits = sum(
        1 for i in range(1, len(samples)) if (samples[i - 1] >= 0 > samples[i]) or (samples[i - 1] < 0 <= samples[i])
    )
    step = max(1, int(sr * 0.03))
    segments: List[Tuple[float, float, bool]] = []
    silence_samples = 0

    for i in range(0, len(samples), step):
        frame = samples[i:i + step]
        rms_f = math.sqrt(sum(x * x for x in frame) / max(1, len(frame)))
        is_speech = rms_f >= threshold
        if not is_speech:
            silence_samples += len(frame)
        t0, t1 = round(i / sr, 3), round((i + len(frame)) / sr, 3)
        if segments and segments[-1][2] == is_speech:
            prev_t0, _, _ = segments[-1]
            segments[-1] = (prev_t0, t1, is_speech)
        else:
            segments.append((t0, t1, is_speech))

    return {
        "rms": round(math.sqrt(sq / len(samples)), 5),
        "peak": round(peak, 5),
        "zcr": round(zcr_hits / max(1, len(samples) - 1), 5),
        "silence_ratio": round(silence_samples / len(samples), 3),
        "segments": segments,
    }
