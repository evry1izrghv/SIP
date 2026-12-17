"""
Whisper & Wav2Vec2 Speech Recognition Module
Implements:
  - _patched_av_open(*args, **kwargs) compatibility patch for PyAV
  - record(seconds=5, path=...) browser/Colab or sounddevice audio capture
  - WhisperModel.transcribe(audio_path, beam_size=5, vad_filter=True)
  - Configurable Whisper sizes: tiny.en, base.en, small.en, medium
  - wav2vec2 pre-training / CTC fine-tuning wrapper
"""

import argparse
import base64
import json
import math
from typing import Dict, List, Optional


def _patched_av_open_factory():
    """Patch PyAV av.open to ignore unsupported metadata_errors kwarg."""
    import av  # type: ignore

    original_av_open = av.open

    def _patched_av_open(*args, **kwargs):
        kwargs.pop("metadata_errors", None)
        return original_av_open(*args, **kwargs)

    av.open = _patched_av_open
    return _patched_av_open


WHISPER_PROFILES: Dict[str, Dict[str, str]] = {
    "tiny.en": {"size": "~75 MB", "speed": "Fastest CPU", "tradeoff": "Lower accuracy on accented speech"},
    "base.en": {"size": "~150 MB", "speed": "CPU sweet spot", "tradeoff": "Balanced accuracy and latency"},
    "small.en": {"size": "~500 MB", "speed": "GPU / fast CPU", "tradeoff": "High accuracy on Indian English"},
    "medium": {"size": "~1.5 GB", "speed": "GPU recommended", "tradeoff": "Best multilingual Hindi/Hinglish/English"},
}


def record(seconds: int = 5, path: str = "recording.webm") -> str:
    """
    Record `seconds` of microphone audio into WebM/WAV.
    Uses Google Colab eval_js MediaRecorder when running in Colab, or sounddevice locally.
    """
    try:
        from google.colab import output  # type: ignore

        js = f"""
        (async () => {{
          const stream = await navigator.mediaDevices.getUserMedia({{audio: true}});
          const rec = new MediaRecorder(stream);
          const chunks = [];
          rec.ondataavailable = e => chunks.push(e.data);
          rec.start();
          await new Promise(r => setTimeout(r, {seconds * 1000}));
          rec.stop();
          await new Promise(r => rec.onstop = r);
          stream.getTracks().forEach(t => t.stop());
          const blob = new Blob(chunks, {{type: 'audio/webm'}});
          const u8 = new Uint8Array(await blob.arrayBuffer());
          let bin = '';
          const CHUNK = 0x8000;
          for (let i = 0; i < u8.length; i += CHUNK) {{
            bin += String.fromCharCode.apply(null, u8.subarray(i, i + CHUNK));
          }}
          return btoa(bin);
        }})()
        """
        b64 = output.eval_js(js)
        with open(path, "wb") as f:
            f.write(base64.b64decode(b64))
        return path
    except ImportError:
        import sounddevice as sd  # type: ignore
        import soundfile as sf  # type: ignore

        sr = 16000
        audio = sd.rec(int(seconds * sr), samplerate=sr, channels=1, dtype="float32")
        sd.wait()
        wav_path = path.rsplit(".", 1)[0] + ".wav"
        sf.write(wav_path, audio, sr)
        return wav_path


def resample_and_preprocess(samples: List[float], src_sr: int, target_sr: int = 16000) -> List[float]:
    """Resample PCM audio and apply zero-mean amplitude normalization + simple energy VAD trim."""
    if not samples or src_sr <= 0:
        return []
    if src_sr != target_sr:
        ratio = src_sr / target_sr
        out_len = max(1, int(len(samples) / ratio))
        resampled = []
        for i in range(out_len):
            pos = i * ratio
            lo = int(pos)
            hi = min(len(samples) - 1, lo + 1)
            frac = pos - lo
            resampled.append(samples[lo] * (1 - frac) + samples[hi] * frac)
        samples = resampled

    peak = max(abs(x) for x in samples) or 1.0
    normed = [x / peak for x in samples]

    # Simple frame VAD filter (30 ms frames)
    step = max(1, int(target_sr * 0.03))
    kept: List[float] = []
    for i in range(0, len(normed), step):
        frame = normed[i:i + step]
        rms = math.sqrt(sum(x * x for x in frame) / max(1, len(frame)))
        if rms >= 0.015:
            kept.extend(frame)
    return kept or normed


class WhisperSTT:
    def __init__(self, model_size: str = "base.en", device: str = "cpu", compute_type: str = "int8"):
        from faster_whisper import WhisperModel  # type: ignore

        _patched_av_open_factory()
        self.model_size = model_size
        self.model = WhisperModel(model_size, device=device, compute_type=compute_type)

    def transcribe(self, audio_path: str, beam_size: int = 5, vad_filter: bool = True) -> Dict[str, object]:
        segments, info = self.model.transcribe(audio_path, beam_size=beam_size, vad_filter=vad_filter)
        transcript = " ".join(s.text.strip() for s in segments).strip()
        return {
            "transcript": transcript,
            "language": getattr(info, "language", "en"),
            "duration": getattr(info, "duration", 0.0),
            "model": self.model_size,
        }


def wav2vec2_finetune_recipe(
    base_checkpoint: str = "facebook/wav2vec2-base",
    train_dataset_name: str = "mozilla-foundation/common_voice_13_0",
    language_code: str = "hi",
) -> Dict[str, object]:
    """
    Reference configuration and executable Transformers CTC recipe for wav2vec2 pre-training / fine-tuning.
    Pre-training learns self-supervised contextual speech representations via masked latent prediction;
    fine-tuning adds a linear CTC projection head on top for Hinglish/Hindi ASR.
    """
    try:
        from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor  # type: ignore

        processor = Wav2Vec2Processor.from_pretrained(base_checkpoint)
        model = Wav2Vec2ForCTC.from_pretrained(base_checkpoint, ctc_loss_reduction="mean")
        return {
            "status": "loaded",
            "checkpoint": base_checkpoint,
            "vocab_size": len(processor.tokenizer),
            "parameters_millions": round(sum(p.numel() for p in model.parameters()) / 1e6, 1),
        }
    except ImportError as exc:
        return {
            "status": "blueprint",
            "checkpoint": base_checkpoint,
            "dataset": train_dataset_name,
            "language": language_code,
            "ctc_loss": "Connectionist Temporal Classification (zero alignment labels needed)",
            "note": f"Install transformers + torch to train locally ({exc}).",
        }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Run Whisper STT transcription")
    parser.add_argument("--file", required=True, help="Path to WebM/WAV audio file")
    parser.add_argument("--model", default="base.en", help="Whisper size (tiny.en, base.en, small.en, medium)")
    args = parser.parse_args()
    engine = WhisperSTT(model_size=args.model)
    print(json.dumps(engine.transcribe(args.file, beam_size=5, vad_filter=True)))
