# SurakshaVoice — Voice-First Banking Safety Simulation

**SIP 2026 · MITS Gwalior · IoT Department · Banking & Finance Domain**

SurakshaVoice is a voice-first educational demo for practicing a calm response to a suspected UPI fraud scenario. It uses a fictional bank and synthetic sample data, natural Hindi/English speech, and a local deterministic intent engine. An explicit confirmation can change only the demo screen state; the app has no live banking, payment, notification, helpline, or reporting integrations.

> **Demo only:** no real account is checked or frozen; no money moves; no payment is blocked; no bank, 1930, or reporting service is contacted; no ticket or notification is sent. Never enter real account details, PINs, OTPs, passwords, CVVs, or card numbers.

## Why this problem

India’s UPI ecosystem is magical and risky at the same time:

- FY2024–25: **12.64 lakh UPI fraud incidents**, **₹981 crore** reported losses.
- FY2026 (till Nov): **10.64 lakh incidents**, **₹805 crore**.
- More than **half of victims reportedly never file a complaint**, so recovery is lost in the golden hour.
- Senior citizens and regional-language customers are disproportionately excluded by English/IVR flows.

Primary public sources used for problem framing: RBI/NPCI reporting in Business Standard, ETBFSI, Ministry of Finance replies, NCAER/CAMS digital-inclusion analysis, RBI Integrated Ombudsman Scheme 2024-25.

## What judges will see in 60 seconds

1. The dashboard displays a clearly labelled synthetic account and sample balance.
2. A fictional **₹45,000 sample transaction** is shown with an illustrative risk score.
3. Judge/teacher presses **Judge Demo** or describes the sample fraud scenario.
4. The local intent engine opens an explicit confirmation and warns not to share real secrets.
5. Say **“yes, simulate freeze”** to continue; say **“cancel”** to stop. No PIN is requested.
6. Only the browser demo state changes: sample account/transaction labels update, a local demo ticket appears, and the agent gives real-world safety guidance. No external action is taken.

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

1. Click **Judge Demo** once. The agent explains the sample scenario and asks for confirmation.
2. Say/type `yes, simulate freeze` (or `haan, simulate freeze`) to continue, or `cancel` to stop.
3. Watch the demo-only account/transaction labels change and a clearly marked local ticket appear.
4. Ask `1930 pe complaint kaise karein?` for guidance, or `Balance batao` for a synthetic sample balance.
5. Click reset (top-right icon) to restore the sample data. The demo never contacts a bank, sends messages, or files a report.

## Feature checklist (SIP expected outcome)

| SIP requirement | SurakshaVoice implementation |
|---|---|
| Listens to user | Web Speech API `SpeechRecognition`, auto Hindi↔English detection (`src/lib/detectLanguage.ts`), Hindi in → Hindi out, English in → English out |
| Understands with LLM/reasoning | Local deterministic safety intents + hosted general assistant for other questions |
| Uses a simple tool | Synthetic ledger reads, explicit confirmation, local-only state simulation, demo ticket, and safety guidance |
| Replies in speech | Natural TTS remains the default, with on-device SpeechSynthesis as a fallback |
| Testing/debugging experience | Latency strip, tool-call log, audit trail, resettable demo state |
| Day-7 concepts | Four-state turn machine (`idle/listening/processing/speaking/interrupted`) |
| Day-8/9 project | Single integrated web app + docs + Colab adaptation notes |

## Architecture at a glance

```mermaid
flowchart LR
  Mic[Microphone / typed input] --> ASR[Browser speech recognition or typed input]
  ASR --> NLU[Local intent + safety guardrails]
  NLU -->|balance / statement| Tools[Synthetic sample data]
  NLU -->|sample fraud scenario| Risk[Illustrative demo score]
  Risk --> Confirm[Explicit spoken confirmation]
  Confirm --> Sim[Local-only screen state simulation]
  Sim --> Ticket[Local demo ticket]
  Sim --> TTS[Natural TTS · device fallback]
  Ticket --> TTS
  TTS --> Speaker[Speaker / headphones]
  Sim -. no external calls or submissions .-> Stop[Bank / payment / 1930 / reporting services]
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

- No real banking, UPI/payment, bank-notification, helpline, or reporting integrations. The displayed freeze, dispute, and ticket states are local-only demo changes.
- No real customer or account data is used in the sample ledger. The displayed bank, branch, IFSC, balances, transactions, risk scores, and tickets are fictional.
- Never enter real account details, PINs, OTPs, CVVs, passwords, or card numbers. The agent does not request them.
- For an actual incident, contact your bank through a verified channel and call 1930 yourself; this app cannot do that for you.
- Natural TTS is the primary voice path, with device SpeechSynthesis as fallback. Speech/text may be sent to the browser's speech service and hosted TTS/general-assistant providers; do not submit sensitive personal information.
- The interface labels the simulated bank and local demo tickets; reset restores the synthetic sample state.

## Tech stack

Python/Colab (SIP mapping), Whisper/faster-whisper concepts, Web Speech API, natural TTS with device fallback, React + Vite + TypeScript, localStorage persistence, hosted general-assistant endpoint, Git/GitHub.

## Team

Raghav Parashar · BTAI25O1104  
SIP 2026 · Faculty Mentor: Dr. Aftab Ahmed Ansari  
Student Mentors: Piyush Paliya, Sneha Narwaria, Tamanna Sharma
