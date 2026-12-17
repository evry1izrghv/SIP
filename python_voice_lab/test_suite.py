"""Offline unittest suite for python_voice_lab."""

import unittest

from python_voice_lab.audio_dsp import analyze_pcm_metrics, generate_synthetic_speech
from python_voice_lab.llm_brain import (
    ConversationMemorySession,
    call_llm_with_retry,
    has_lists,
    has_markdown,
    voice_analysis,
    word_count,
)
from python_voice_lab.stt_whisper import resample_and_preprocess
from python_voice_lab.text_normaliser import normalise, text_to_phonemes
from python_voice_lab.tools_and_rag import ToolRegistry, calculator, chunk_text, local_embed, search_rag
from python_voice_lab.tts_engines import call_coqui_xtts


class TestPythonVoiceLab(unittest.TestCase):
    def test_text_normaliser_and_g2p_matches_session3(self):
        raw = "Order #42 cost $9.99 on 12/3/2025. Dr. Smith from NASA called at 5pm."
        expected = (
            "Order number forty two cost nine dollars and ninety nine cents "
            "on December third twenty twenty five. Doctor Smith from NASA called at five P-M."
        )
        normed = normalise(raw)
        self.assertEqual(normed, expected)
        rows = text_to_phonemes(normed)
        self.assertEqual(len(rows), 25)
        nasa_rows = [r for r in rows if r[0] == "NASA"]
        self.assertEqual(len(nasa_rows), 1)
        self.assertEqual(nasa_rows[0][2], "heuristic")

    def test_audio_dsp_and_vad(self):
        samples = generate_synthetic_speech(duration_sec=2.0, sr=16000)
        metrics = analyze_pcm_metrics(samples, sr=16000)
        self.assertGreater(metrics["rms"], 0.05)
        self.assertGreater(metrics["silence_ratio"], 0.2)
        trimmed = resample_and_preprocess(samples, src_sr=16000, target_sr=8000)
        self.assertGreater(len(trimmed), 0)
        self.assertLess(len(trimmed), len(samples))

    def test_voice_linter_and_retry_wrapper(self):
        self.assertEqual(word_count("Call 1930 right away."), 4)
        self.assertTrue(has_markdown("**Bold** heading"))
        self.assertTrue(has_lists("1. First step\n2. Second step"))
        self.assertIn("Voice-friendly", voice_analysis("Please call 1930 immediately and keep your UTR ready."))

        attempts = {"count": 0}

        def flaky(*_args, **_kwargs):
            attempts["count"] += 1
            if attempts["count"] == 1:
                raise RuntimeError("503 UNAVAILABLE")
            return "Recovered reply", 42

        reply, ms = call_llm_with_retry("sys", "hi", max_retries=2, call_fn=flaky)
        self.assertEqual(reply, "Recovered reply")
        self.assertEqual(ms, 42)
        self.assertEqual(attempts["count"], 2)

    def test_sliding_window_memory(self):
        sess = ConversationMemorySession(window_size=2, history_enabled=True)
        for idx in range(4):
            sess.chat(f"Message {idx}", call_fn=lambda _s, txt, **_kw: (f"Reply to {txt}", 10))
        window = sess.get_history_window()
        self.assertEqual(len(window), 4)
        rendered = sess.show_conversation()
        self.assertIn("(outside window)", rendered)

    def test_tools_rag_and_consent(self):
        self.assertEqual(calculator("(45000 - 5000) / 2"), 20000.0)
        reg = ToolRegistry(max_calls_per_turn=4)
        traces = reg.execute_batch([("calculator", {"expression": "1930 + 70"})])
        self.assertEqual(traces[0]["status"], "ok")
        self.assertEqual(traces[0]["result"]["result"], 2000.0)

        chunks = chunk_text(
            "Dial 1930 during the Golden Hour immediately after UPI fraud with your 12-digit UTR number.",
            chunk_size=60,
            overlap=15,
        )
        indexed = [{"docTitle": "1930 Guide", "text": ch, "embedding": local_embed(ch)} for ch in chunks]
        hits = search_rag("golden hour UTR 1930", indexed, top_k=2)
        self.assertGreaterEqual(len(hits), 1)
        self.assertIn("1930", hits[0]["text"])

        with self.assertRaises(PermissionError):
            call_coqui_xtts("hello", speaker_wav="ref.wav", speaker_consent_granted=False)


if __name__ == "__main__":
    unittest.main()
