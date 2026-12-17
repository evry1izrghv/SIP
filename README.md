# SurakshaVoice — Real-Time UPI Fraud Voice Agent

**SIP 2026 · MITS Gwalior · IoT Department · Banking & Finance Domain**

SurakshaVoice is a demo-first voice AI agent for the exact moment a customer realizes money may have been debited through UPI fraud. Instead of navigating IVR menus, the customer speaks naturally — **“Mere account se anjaan ₹45,000 chale gaye, block karo”** — and the agent verifies context, scores risk, executes a **simulated** account freeze, creates a fraud ticket, and explains the **golden-hour 1930 reporting flow**.

> **Demo only:** fictional bank (“Suraksha Bank”), synthetic ledger, demo PIN `1234`. No real money, UPI network, KYC, OTP, or bank account is touched.

## Why this problem

India’s UPI ecosystem is magical and risky at the same time:

- FY2024–25: **12.64 lakh UPI fraud incidents**, **₹981 crore** reported losses.
- FY2026 (till Nov): **10.64 lakh incidents**, **₹805 crore**.
- More than **half of victims reportedly never file a complaint**, so recovery is lost in the golden hour.
- Senior citizens and regional-language customers are disproportionately excluded by English/IVR flows.

Primary public sources used for problem framing: RBI/NPCI reporting in Business Standard, ETBFSI, Ministry of Finance replies, NCAER/CAMS digital-inclusion analysis, RBI Integrated Ombudsman Scheme 2024-25.

## What judges will see in 60 seconds

1. Left panel shows **Raghav Parashar · XXXX 8921 · ₹85,000 · ACTIVE**.
2. A suspicious **₹45,000 UPI debit** is highlighted with risk score **92/100**.
3. Judge/teacher speaks or presses **Judge Demo**.
4. Agent verifies customer → scans ledger → scores risk → asks confirmation + demo PIN.
5. Customer confirms (`yes freeze` / `1234`).
6. Account flips **ACTIVE → FROZEN**, transaction becomes **DISPUTED**, ticket is created, audit log updates, and the agent speaks the 1930 golden-hour guidance.

## Quick start

```bash
npm install
npm run dev
# open http://localhost:5173
```

Production build:

```bash
npm run build
npm run preview
```

## Judge demo script

1. Click **Judge Demo** once. Wait for agent to speak.
2. Say/type: `Haan freeze karo` or `1234`.
3. Watch the left dashboard turn red, ticket appear, audit trail grow.
4. Then ask: `1930 pe complaint kaise karein?` or `Balance batao`.
5. Click reset (top-right icon) to restore the demo state.

## Feature checklist (SIP expected outcome)

| SIP requirement | SurakshaVoice implementation |
|---|---|
| Listens to user | Web Speech API `SpeechRecognition`, auto Hindi↔English detection (`src/lib/detectLanguage.ts`), Hindi in → Hindi out, English in → English out |
| Understands with LLM/reasoning | Offline banking intent engine + optional Gemini path (`VITE_GEMINI_API_KEY`) |
| Uses a simple tool | Ledger scan, PIN verification, account freeze, ticket creation, 1930 SOP |
| Replies in speech | Natural Indian neural voice (Google TTS endpoint) with on-device SpeechSynthesis fallback |
| Testing/debugging experience | Latency strip, tool-call log, audit trail, resettable demo state |
| Day-7 concepts | Four-state turn machine (`idle/listening/processing/speaking/interrupted`) |
| Day-8/9 project | Single integrated web app + docs + Colab adaptation notes |

## Architecture at a glance

```mermaid
flowchart LR
  Mic[Microphone / typed input] --> ASR[ASR: Web Speech API or faster-whisper]
  ASR --> NLU[Intent + fraud guardrails]
  NLU -->|balance / statement| Tools[Read tools]
  NLU -->|fraud intent| Risk[risk_engine_score 92/100]
  Risk --> Confirm[Voice confirmation + demo PIN]
  Confirm --> Freeze[freeze_account]
  Confirm --> Ticket[create_fraud_ticket]
  Freeze --> TTS[TTS: SpeechSynthesis]
  Ticket --> TTS
  TTS --> Speaker[Speaker / headphones]
```

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`docs/SRS.md`](docs/SRS.md), [`docs/TEST_PLAN.md`](docs/TEST_PLAN.md), [`docs/VIVA_QA.md`](docs/VIVA_QA.md) and [`docs/VOICE_TECH.md`](docs/VOICE_TECH.md).

## Repository map

```text
src/
  agent/engine.ts        # deterministic banking intent + tool orchestration
  data/mockBank.ts       # synthetic customer, ledger, seed audit/tickets
  components/            # dashboard, agent console, audit panel, architecture modal
  App.tsx                # state, SpeechRecognition/SpeechSynthesis, localStorage
docs/                    # SRS, architecture, tests, demo script, viva Q&A
colab/                   # SIP Colab adaptation notes/notebook
```

## Safety & ethics

- No real banking integration. No real money movement.
- Natural voice uses the unofficial Google Translate TTS endpoint for prototype accessibility; production should use licensed Azure AI Speech / Google Cloud TTS / Amazon Polly / ElevenLabs (see `docs/VOICE_TECH.md`).
- No real customer data; all PII is synthetic.
- PIN `1234` is a **demo vault secret**, never a real credential.
- UI is labelled `SIMULATED DATA` throughout.
- Agent never asks for OTP, CVV, UPI PIN, or net-banking password.

## Tech stack

Python/Colab (SIP mapping), Whisper/faster-whisper path, Silero VAD concepts, Web Speech API, natural Indian TTS with device fallback, React + Vite + TypeScript, Web Audio-ready architecture, localStorage persistence, optional Gemini API, Git/GitHub.

## Team

Raghav Parashar · BTAI25O1104  
SIP 2026 · Faculty Mentor: Dr. Aftab Ahmed Ansari  
Student Mentors: Piyush Paliya, Sneha Narwaria, Tamanna Sharma

## Current deployment notes
This is a fictional, local-only banking demonstration. No account is frozen, no complaint or SMS is sent, and no real credentials should be entered. Browser speech recognition, external speech and the general assistant require compatible browsers and/or third-party services; they can fail. External services may receive transcript or response text. Voice quality varies by language and device. The included free voice endpoints are not a guaranteed or licensed production voice service. Use a properly configured, licensed speech provider with authentication and abuse controls before production.

Run `npm ci && npm run dev` locally; `npm run build` checks types and produces the static site.
