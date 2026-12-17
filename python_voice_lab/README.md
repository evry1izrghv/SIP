# SurakshaVoice Python Voice Lab (`python_voice_lab`)

Modular Python companion modules matching the 17 project requirements:

- `text_normaliser.py`: `normalise()`, `int_to_words()`, `year_to_words()`, `ordinal_word()`, `_date()`, `_money()`, `_time()`, `_abbr()`, `_acro()`, `text_to_phonemes()`, `heuristic_g2p()`
- `stt_whisper.py`: `record()`, `_patched_av_open_factory()`, `WhisperSTT` (`WhisperModel.transcribe(..., beam_size=5, vad_filter=True)`), `resample_and_preprocess()`, `wav2vec2_finetune_recipe()`
- `tts_engines.py`: `call_gtts()`, `call_openai_tts()`, `call_elevenlabs_tts()`, `call_piper_tts()`, `call_coqui_xtts()` (speaker-consent check)
- `audio_dsp.py`: `compute_librosa_mel_spectrogram()` (`n_fft=1024, hop_length=256, n_mels=80, power_to_db`), `generate_synthetic_speech()`, `analyze_pcm_metrics()`
- `llm_brain.py`: `llm()`, `call_llm()`, consolidated `call_llm_with_retry()`, `word_count()`, `has_markdown()`, `has_lists()`, `voice_analysis()`, `ConversationMemorySession`
- `tools_and_rag.py`: safe AST `calculator()`, live `get_weather()`, `ToolRegistry`, RAG chunker & cosine vector retrieval
- `test_suite.py`: Offline `unittest` verification (`python3 -m unittest python_voice_lab/test_suite.py`)
