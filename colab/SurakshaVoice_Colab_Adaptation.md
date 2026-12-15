# Colab Adaptation — SIP Notebook Plan

This web app is the exhibition-facing product. For SIP code review, a lightweight Colab notebook can reproduce the same pipeline using the tools already introduced in Session 1.

## Cells to include

1. **Install**
   ```python
   %pip install -q google-genai
   ```
2. **Gemini client** (API key from Colab secrets; never hard-code)
   ```python
   import os
   from google import genai
   from google.colab import userdata
   os.environ['GEMINI_API_KEY'] = userdata.get('GEMINI_API_KEY')
   client = genai.Client(api_key=os.environ['GEMINI_API_KEY'])
   ```
3. **Synthetic ledger dict** (same data as `src/data/mockBank.ts`)
4. **Tool functions**
   - `inspect_ledger()` → returns suspicious ₹45,000 txn
   - `verify_pin(pin, expected='1234')` → bool
   - `freeze_account()` → mutates dict + returns ticket id
   - `create_1930_checklist(txn_id, amount)` → string
5. **`stt()`** — Session-1 browser SpeechRecognition bridge (or faster-whisper locally)
6. **`llm(transcript, state)`** — system prompt: "You are SurakshaVoice, a Hindi/English banking fraud emergency agent. Keep replies under two sentences. If fraud is reported, call tools before answering. Never ask for OTP/CVV/UPI PIN."
7. **`tts(text)`** — Session-1 SpeechSynthesis bridge
8. **`run_turn()`** — prints STT/LLM/TTS timings and final account status
9. **Demo cells** — run fraud phrase, then `haan freeze karo`, then print ledger JSON

## Mapping to SIP days

| SIP day | Notebook element |
|---|---|
| Day 1 | cascaded pipeline + timings |
| Day 2 | optional faster-whisper instead of browser STT |
| Day 3 | transformer/attention is conceptual only — no training required |
| Day 4 | browser TTS / Piper; TTFB measurement cell |
| Day 5 | system prompt + token budget notes |
| Day 6 | local faster-whisper + Silero VAD install cell (optional path) |
| Day 7 | interrupt/barge-in notes + four-state diagram in markdown |
| Day 8/9 | guided lab exercise: extend agent with `check_loan_eligibility` |
| Day 10 | this web app + latency logs |

## Security reminders for the notebook
- API keys from `userdata.get('GEMINI_API_KEY')` only.
- Synthetic data only.
- PIN `1234` labelled demo.
- No `.env` committed to GitHub.
