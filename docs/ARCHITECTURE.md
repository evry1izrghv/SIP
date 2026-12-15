# Architecture — SurakshaVoice

## 1. Design goals
1. Match SIP module: **Audio → ASR → LLM → TTS → Audio**.
2. Optimize for **exhibition reliability** over theoretical complexity.
3. Keep every sensitive action behind explicit voice confirmation + demo PIN.
4. Default to a natural Indian voice for trust; degrade gracefully to device voice when offline.
5. Make reasoning, tools and latencies visible — examiners can audit the agent live.
6. Every claim in this document maps to code in the repo; nothing here is aspirational.

## 2. Four-state turn machine

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Listening: mic pressed / barge-in
  Listening --> Processing: final ASR segment
  Processing --> Speaking: TTS starts
  Speaking --> Idle: utterance ends
  Speaking --> Interrupted: user presses mic during playback
  Interrupted --> Listening: barge-in accepted
  Listening --> Idle: mic stopped / no final segment
```

Implementation: `turnState` in `src/App.tsx`; `speechSynthesis.cancel()` implements interruption; `SpeechRecognition.stop()` finalizes ASR.

## 3. Cascaded pipeline

```mermaid
sequenceDiagram
  participant U as User/Judge
  participant UI as Agent Console
  participant ASR as ASR (Web Speech)
  participant ENG as Intent + Tool Engine
  participant DB as Synthetic Ledger (localStorage)
  participant TTS as Natural Indian TTS (Google endpoint) with SpeechSynthesis fallback
  U->>UI: speak / type fraud phrase
  UI->>ASR: start recognition (hi-IN/en-IN)
  ASR-->>UI: final transcript
  UI->>ENG: runAgentTurn(transcript, state)
  ENG->>DB: read account + transactions
  ENG-->>UI: reply + tool calls + patched state
  UI->>TTS: speak(reply)
  TTS-->>U: spoken confirmation
```

## 4. Tool orchestration

| Tool | Emitted by | Guardrail | Bank API analog |
|---|---|---|---|
| `verify_customer_context` | Fraud intent turn | Demo KYC, session-bound | CBS customer-master read |
| `inspect_ledger` | Fraud intent turn | Read-only | CBS ledger query |
| `risk_engine_score` | Fraud intent turn | Explainable features (92/100) | Fraud engine (Falcon-style) |
| `verify_customer_pin` | Confirm/PIN turn | Demo vault `1234` | Step-up auth |
| `freeze_account` | Confirm/PIN turn | Explicit confirm + PIN | `POST /accounts/{id}/freeze` |
| `flag_transaction` | Confirm/PIN turn | Post-confirmation only | Dispute service |
| `create_fraud_ticket` | Confirm/PIN turn | Post-confirmation only | Fraud-ops CRM ticket |
| `notify_1930` | Confirm/PIN turn | Checklist, never auto-dials | CTI/IVR golden-hour pack |
| `fetch_balance` | Balance turn | Read-only | CBS balance read |
| `fetch_statement` | Statement turn | Read-only, last 3 | CBS mini-statement |
| `lookup_1930_sop` | Complaint turn | Guidance only | NCRP SOP service |
| `fraud_awareness_kb` | Awareness turn | Read-only KB | Scam-awareness KB |
| `branch_directory` | Branch turn | Read-only directory | Branch/ATM directory |
| `cancel_pending_action` | Confirm/PIN turn | Explicit cancel words | Pending-action store |
| `nlu_fallback` | Fallback turn | Safe guidance only | NLU miss logger |

All 15 names appear verbatim in `src/agent/engine.ts` (verify with `grep -oP "makeTool\('[a-z_0-9]+'" src/agent/engine.ts | sort -u`). If the code changes, change this table in the same PR.

## 5. Persistence

Browser `localStorage` key: `surakshavoice-demo-v1`

Stores: `account`, `transactions`, `tickets`, `audit`, `messages`, `latencyPoints`, `language`, `pendingAction`.

Rationale: durable across refresh without a server; judge can reset instantly. SQL/SQLite/Supabase deliberately not on the critical path; see “Extensibility” below.

## 6. Extensibility

- Swap `runAgentTurn` internals with Gemini/OpenAI function-calling while keeping the same `AgentTurnResult` contract.
- Replace Web Speech API with faster-whisper in Colab (`colab/`) or a local Python bridge over WebSockets.
- Move synthetic ledger to SQLite/Supabase Postgres by implementing a `LedgerAdapter` with the same read/freeze/dispute methods.
- Streaming TTS: chunk LLM sentences and call SpeechSynthesis per sentence to reduce perceived latency (Day 7 concept).

## 7. Failure modes

| Failure | Handling |
|---|---|
| Mic permission denied | Typed input + Judge Demo continue to work |
| Browser lacks SpeechRecognition | Warning chip; typed path unaffected |
| Natural TTS blocked/unavailable | Automatic fallback to on-device SpeechSynthesis; text always shown |
| localStorage quota | Demo continues in memory |
| Accidental double-click | Recognition abort + reset available |
| User forgets PIN | Agent re-asks `haan freeze karo` / `1234` |

## 8. Security posture (demo)

- Fictional bank brands only; no HDFC/ICICI/UPI live endpoints.
- No secrets shipped; optional `VITE_GEMINI_API_KEY` is user-provided at runtime/build.
- Demo PIN is obvious and documented, never mixed with real credentials.
- All irreversible actions require explicit confirmation utterance.

## 9. Bank-grade integration boundary (see BANK_INTEGRATION.md)

SurakshaVoice is deliberately two-seam integration so a bank can adopt it without rewriting the agent:

1. **Read seam — `LedgerAdapter`** (`getAccount`, `listTransactions`). Mock today in `src/data/mockBank.ts`; bank swaps in a CBS read client (OAuth2 + mTLS) behind the same interface.
2. **Write seam — Tool API**. Every mutating tool (`freeze_account`, `debit_card_block`, `create_fraud_ticket`, …) is an idempotency-keyed POST with step-up auth. The agent can *never* execute a write on interpretation alone — confirmation + PIN are enforced by the state machine (`pendingAction` + `verify_customer_pin`).
3. **Audit seam — append-only trail**. Every tool call, confirmation and refusal lands in `auditTrail` (localStorage in demo; WORM/immutable store + 1930 hand-off in production). This is the evidence pack fraud ops and regulators need.

## 10. Voice in → Voice out (language-mirrored)

ASR language, agent reasoning language and TTS voice are bound to **one** variable: the detected language of the current utterance.

- `detectLanguage()` (`src/lib/detectLanguage.ts`): Devanagari ⇒ `hi-IN`; otherwise Hinglish/English marker scoring.
- ASR: `recognition.lang = hi-IN | en-IN`; final ASR segment feeds the engine.
- Engine: replies are authored bilingual; `language` selects the Hindi or English variant of every string.
- TTS: `speak(text, { language })` — Hindi input hears Hindi reply, English input hears English reply. No toggle required.

## 11. Permission UX (why the mic "asks" but never grants inside previews)

Embedded preview iframes cannot show the browser mic prompt (no `allow="microphone"`). The app therefore:

- Detects `window.self !== window.top` (`isEmbedded`) and shows an **"Open SurakshaVoice in a new tab"** CTA.
- Pre-flights `navigator.mediaDevices.getUserMedia({ audio: true })` before starting ASR, so a real Chrome/Edge tab shows the genuine permission prompt; denial surfaces `MIC_BLOCKED` help with exact lock-icon steps.
- Judge Demo and typed input are never gated on mic permission.

## 12. What this architecture explicitly does NOT do
- No trained models, no fine-tuning, no GPUs (see SIP_COURSE_MAP.md — rules + state machine instead).
- No cloud ledger, no live UPI/CBS calls.
- No claim of determinism from hosted LLMs — all safety decisions are local rules.
