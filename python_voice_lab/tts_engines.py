"""
Interchangeable Python TTS Engines Module
Supports:
  - call_gtts(text) (Google Translate free TTS via gTTS)
  - OpenAI TTS (tts-1)
  - Piper TTS (local ONNX VITS CLI)
  - Coqui TTS / Coqui XTTS (with explicit speaker-consent check for voice cloning)
  - ElevenLabs TTS
"""

import os
import subprocess
import time
from typing import Dict, Optional


def call_gtts(text: str, output_path: str = "tts_output.mp3", lang: str = "en", slow: bool = False) -> bool:
    """Course Session 3 call_gtts(text) wrapper with latency measurement."""
    try:
        from gtts import gTTS  # type: ignore

        t0 = time.perf_counter()
        tts = gTTS(text=text, lang=lang, slow=slow)
        tts.save(output_path)
        elapsed_ms = (time.perf_counter() - t0) * 1000
        print(f"Saved to: {output_path} | Latency: {elapsed_ms:.0f} ms")
        return True
    except Exception as exc:
        print(f"[Error during gTTS Synthesis]: {exc}")
        return False


def call_openai_tts(text: str, output_path: str = "openai_tts.mp3", voice: str = "alloy") -> float:
    from openai import OpenAI  # type: ignore

    api_key = os.environ.get("OPENAI_API_KEY")
    if not api_key:
        raise RuntimeError("OPENAI_API_KEY environment variable is required for OpenAI TTS.")
    t0 = time.perf_counter()
    client = OpenAI(api_key=api_key)
    resp = client.audio.speech.create(model="tts-1", voice=voice, input=text)
    resp.stream_to_file(output_path)
    return (time.perf_counter() - t0) * 1000


def call_elevenlabs_tts(text: str, output_path: str = "elevenlabs_tts.mp3", voice_id: str = "21m00Tcm4TlvDq8ikWAM") -> float:
    import urllib.request
    import json

    api_key = os.environ.get("ELEVENLABS_API_KEY")
    if not api_key:
        raise RuntimeError("ELEVENLABS_API_KEY environment variable is required for ElevenLabs TTS.")
    t0 = time.perf_counter()
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}",
        data=json.dumps({"text": text, "model_id": "eleven_multilingual_v2"}).encode("utf-8"),
        headers={"Content-Type": "application/json", "xi-api-key": api_key},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        with open(output_path, "wb") as f:
            f.write(resp.read())
    return (time.perf_counter() - t0) * 1000


def call_piper_tts(text: str, model_path: str, output_path: str = "piper_tts.wav", piper_bin: str = "piper") -> float:
    """Offline neural VITS TTS via local Piper CLI."""
    t0 = time.perf_counter()
    subprocess.run(
        [piper_bin, "--model", model_path, "--output_file", output_path],
        input=text.encode("utf-8"),
        check=True,
    )
    return (time.perf_counter() - t0) * 1000


def call_coqui_xtts(
    text: str,
    speaker_wav: Optional[str] = None,
    speaker_consent_granted: bool = False,
    output_path: str = "coqui_tts.wav",
    language: str = "en",
) -> float:
    """
    Coqui XTTS v2 multilingual synthesis & voice cloning.
    Enforces explicit voice-owner consent verification whenever speaker_wav is provided.
    """
    if speaker_wav and not speaker_consent_granted:
        raise PermissionError("Voice cloning refused: explicit speaker-owner permission is required.")

    from TTS.api import TTS  # type: ignore

    t0 = time.perf_counter()
    tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2")
    tts.tts_to_file(text=text, speaker_wav=speaker_wav, language=language, file_path=output_path)
    return (time.perf_counter() - t0) * 1000


TTS_COMPARISON: Dict[str, Dict[str, str]] = {
    "Browser SpeechSynthesis": {"deployment": "On-device OS", "latency": "< 80 ms", "cost": "Free"},
    "gTTS": {"deployment": "Cloud HTTP", "latency": "300-600 ms", "cost": "Free / no key"},
    "Piper TTS": {"deployment": "Local ONNX CPU", "latency": "80-200 ms", "cost": "Free / offline"},
    "Coqui XTTS": {"deployment": "Local GPU/CPU", "latency": "400-1500 ms", "cost": "Open weights"},
    "OpenAI / ElevenLabs": {"deployment": "Cloud Neural", "latency": "250-700 ms", "cost": "API billed"},
}
