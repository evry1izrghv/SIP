# SIP 2026 Course → Project Mapping
**SurakshaVoice · what was taught in SIP and where it landed in this project**

Every SIP concept used (or deliberately not used) is listed here with its file. This is the honest map for the evaluation day — nothing is claimed that is not in the code.

## Courses covered (the 4 SIP session notebooks + product days)

| SIP Day/Session | What it teaches | Where it lives in SurakshaVoice | Notes |
|---|---|---|---|
| **Session 1 — Voice Agent From Scratch** | Browser-mic voice agent: `stt()` → `llm()` → `tts()`, stage timers, browser-only | `src/App.tsx` (mic → engine → TTS, `performance.now()`), `src/lib/tts.ts`, `ArchitectureModal.tsx` | The whole app *is* this pattern, hardened for a bank demo |
| Session 1 · STT = browser SpeechRecognition (final results, `interimResults`, en-IN/hi-IN) | Hindi→Hindi / English→English ASR | `src/App.tsx → recognition.lang = language;` auto-detected per utterance (`src/lib/detectLanguage.ts`) | Auto-detect added so output matches input language end-to-end |
| Session 1 · LLM = gemini-3.5-flash-lite via API | Optional live reasoning path | `VITE_GEMINI_API_KEY` env; local deterministic engine is the default | Kept offline-deterministic so the exhibit cannot fail (SIP teaching: fallback-first design) |
| Session 1 · TTS = SpeechSynthesis | System-voice fallback | `src/lib/tts.ts → speakSystem()` | Natural Indian neural voice (Google endpoint) is tried first |
| Session 1 · stage timers (`STT/LLM/TTS/Total`) | Latency observability | Latency strip UI + per-tool `latencyMs` in `ToolCall` log | `performance.now()` everywhere |
| **Session 2 — Whisper STT (faster-whisper, VAD)** | Local ASR option, VAD silence trimming | `colab/SurakshaVoice_Colab_Adaptation.md`; web app uses browser ASR | Same agent brain, Whisper swapped in via Colab — proves the ASR box is replaceable |
| **Session 3 — TTS Pipeline Visualizer** | Normalise → G2P → synthesis → mel → waveform | Concepts only: the app never ships print-normalisation code paths; measured audio QC lives in the notebooks | Honest: S3’s 5 stages are the *debug harness*, not the runtime path |
| Session 3 · normalisation (`5pm→five P-M`) | Why TTS needs speakable text | Not in web runtime; applied in notebooks for labs | Career takeaway: normaliser is the first quality gate in real TTS |
| Session 3 · gTTS / neural voice | Free natural voice | `src/lib/tts.ts → speakNatural()` with sentence chunking (≤170 chars) + fallback | Same lesson, production-shaped |
| **Session 4 — The LLM Brain** | Prompts, temperature, voice-friendly output, sliding window, latency | `src/agent/engine.ts` replies are pre-written voice-friendly (no markdown, <40 words); `VITE_GEMINI_API_KEY` path when enabled | A/B lesson applied: agent replies pass the “voice linter” rules (no markdown/lists/parens) |
| Session 4 · Prompt A/B (Mira vs generic) | Voice-specific system prompt | Engine’s Hinglish banking persona + short replies | Generic prompts produce the markdown disaster shown in the labs |
| Session 4 · temperature / determinism | Hosted models are not bit-deterministic | We never depend on determinism — all critical decisions are rules + confirmation | Guardrail design lesson |
| Session 4 · sliding window (WINDOW 4) | Context = speed | Multi-turn memory is limited to the `pendingAction` (one slot) + full chat log for UI; engine is stateless per turn | Deliberately minimal context — the agent must be fast and predictable |
| **Day 1 — Cascaded vs end-to-end** | Choose cascade for regulated/finance tasks | Whole architecture: Audio → ASR → NLU → Tools → TTS | Engine = independent stages, each auditable |
| **Day 7 — Four-state turn machine** | Idle/Listening/Processing/Speaking/Interrupted | `turnState` in `App.tsx` + barge-in via `stopSpeaking()` + `speechSynthesis.cancel()` | Directly implemented |
| **Day 7 — Barge-in / endpointing** | User can interrupt | Mic press during speaking stops TTS, flips to `interrupted`, starts fresh recognition | `App.tsx → startListening()` |
| **Tools / function calling** | LLM chooses tools | `src/agent/engine.ts`: 15 named tools with latencies (`verify_customer_pin`, `freeze_account`, `fetch_balance`, …) | Deterministic router = auditability |
| **Audit & safety** | Irreversible action needs confirmation | Two-step: fraud confirm → demo PIN 1234 → freeze | SIP guardrail culture applied |

## Explicitly NOT used (and why)

| SIP concept | Why not in the app | What the alternative is |
|---|---|---|
| Whisper in the browser | ~150–500 MB model download on first load kills the demo | Browser ASR default; Colab adaptation shows Whisper swap |
| Training/fine-tuning any model | No GPU budget; demo must be robust | Rules + seeded scenarios (better for a bank exhibit) |
| gTTS as-is | No latency control; network dependency | Sentence-chunked Google endpoint + SpeechSynthesis fallback |
| Multi-turn LLM memory (sliding window) | Bank fraud call is deliberately short-horizon | Single `pendingAction` slot — state, not memory |
| SQL persistence | Exhibition reliability | Browser `localStorage` + documented `LedgerAdapter` boundary |

## One-line summary for the viva

> “SIP ka har major concept is project me ya to **runtime** pe hai (S1 pipeline, S4 prompting rules, Day-7 turn machine, tools, latency), ya **documented swap path** pe (S2 Whisper via Colab), ya **consciously not used** with reason (training, gTTS-as-is, long memory). Koi cheez blindly copy nahi ki — bank ke liye balance banaya.”
