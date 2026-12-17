# SurakshaVoice — Complete A-to-Z Master Blueprint (Architecture, Design, Setup & Full Code)

> **Ek Hi Master File:** Is ek document mein SurakshaVoice ko **bilkul zero (empty folder) se exact copy** kisi bhi dusre laptop, server, ya cloud workspace mein banane ka **poora A-se-Z blueprint** diya gaya hai — environment setup, folder structure, architecture diagrams, liquid-glass design tokens, state machine, fraud guardrails, RAG + 4-Tier Memory, aur **har ek source file ka 100% exact verbatim code**.

---

## PART A — Bilkul Zero Se Setup (Step-by-Step "ABCD")

### Step 1: System Prerequisites Install Karein
Dusre system par ye tools install hone chahiye:
1. **Node.js v20+ / v22+** (`node -v` check karein) + **npm** (`npm -v`).
2. **Optional (Local Python Voice Lab ke liye):** Python `3.10+` (`python3 --version`).
3. **API Keys (Backend `.env` mein — browser mein kabhi nahi):**
   - **Mandatory:** `GEMINI_API_KEY` ([Google AI Studio](https://aistudio.google.com/apikey) se free tier key milti hai).
   - **Optional:** `OPENAI_API_KEY` (GPT-4o-mini / Whisper-1 / TTS-1 compare karne ke liye), `ELEVENLABS_API_KEY` (Expressive neural voice ke liye), `PIPER_TTS_URL` / `COQUI_XTTS_URL` (local TTS servers ke liye).
4. **Optional Google Drive Export (OAuth):** Ek Firebase project jisme **Authentication -> Google Sign-In** enabled ho aur **Google Drive API (`https://www.googleapis.com/auth/drive.file` scope)** enable ho.

---

### Step 2: Naya Project Folder & Exact Packages Install Karein

Terminal kholein aur exactly ye commands run karein:

```bash
mkdir surakshavoice-copy
cd surakshavoice-copy
npm init -y
```

Ab **runtime dependencies** install karein:

```bash
npm install @google/genai@^2.4.0 @tailwindcss/vite@^4.3.3 @vitejs/plugin-react@^6.1.1 dotenv@^17.2.3 express@^4.21.2 firebase@^13.5.1 jspdf@^4.2.1 lucide-react@^0.546.0 react@^19.0.1 react-dom@^19.0.1 vite@^8.3.0
```

Ab **devDependencies** install karein:

```bash
npm install -D @types/express@^4.17.21 @types/node@^22.14.0 @types/react@^19.3.0 @types/react-dom@^19.3.0 autoprefixer@^10.4.21 esbuild@^0.25.0 tailwindcss@^4.3.3 tsx@^4.21.0 typescript@^7.0.2 vite-plugin-pwa@^2.0.0
```

*(Optional Python Voice Lab dependencies — sirf tab jab local Python scripts chalani hon:)*

```bash
python3 -m pip install -r python_voice_lab/requirements.txt
```

---

### Step 3: `.env` aur `firebase-applet-config.json` Setup Karein

Project root par `.env` file banayein (`.env.example` dekh kar):

```env
GEMINI_API_KEY="YOUR_REAL_GEMINI_API_KEY"
APP_URL="http://localhost:3000"
PORT="3000"

# Optional extra providers:
# OPENAI_API_KEY="YOUR_OPENAI_KEY"
# ELEVENLABS_API_KEY="YOUR_ELEVENLABS_KEY"
# PIPER_TTS_URL="http://localhost:5000/tts"
# COQUI_XTTS_URL="http://localhost:5002/api/tts"
```

Aur `firebase-applet-config.json` mein apni Firebase Web App ki public config paste karein (Firebase Console -> Project Settings -> Your Apps -> Web App):

```json
{
  "projectId": "YOUR_FIREBASE_PROJECT_ID",
  "appId": "YOUR_FIREBASE_APP_ID",
  "apiKey": "YOUR_FIREBASE_WEB_API_KEY",
  "authDomain": "YOUR_FIREBASE_PROJECT_ID.firebaseapp.com",
  "storageBucket": "YOUR_FIREBASE_PROJECT_ID.firebasestorage.app",
  "messagingSenderId": "YOUR_MESSAGING_SENDER_ID",
  "measurementId": "",
  "oAuthClientId": "YOUR_GOOGLE_OAUTH_WEB_CLIENT_ID.apps.googleusercontent.com",
  "recaptchaSiteKey": ""
}
```

> **Security Rule:** Kabhi bhi `GEMINI_API_KEY`, `OPENAI_API_KEY`, ya `ELEVENLABS_API_KEY` ko `VITE_*` variables mein ya browser code mein mat rakhein. Ye sirf `server.ts` aur `server/*.ts` (Express backend) par read hoti hain.

---

### Step 4: PWA Icons (`public/`) Taiyaar Karein

`public/` folder mein:
- `public/icon.svg` (exact SVG code Part E mein neeche diya hai)
- `public/pwa-192x192.png` (192x192 PNG icon)
- `public/pwa-512x512.png` (512x512 PNG icon)
- `public/pwa-maskable-512x512.png` (512x512 maskable PNG icon)
- `public/apple-touch-icon.png` (180x180 iOS Safari home-screen icon)

*(Tip: Aap kisi bhi SVG-to-PNG tool ya ImageMagick `convert` se `public/icon.svg` ko upar wale sizes mein export kar sakte hain.)*

---

### Step 5: Complete Folder & File Architecture Tree

```text
surakshavoice-copy/
├── .env.example                           # Environment variables template
├── .env                                   # Local secret keys (gitignore mein rakhein)
├── firebase-applet-config.json            # Firebase Web Auth config (Google Drive OAuth ke liye)
├── index.html                             # HTML shell, Google Fonts (DM Sans, Plus Jakarta, JetBrains Mono, Noto Devanagari)
├── metadata.json                          # App name, description & permissions metadata
├── package.json                           # Scripts: dev (tsx server.ts), start, build, lint
├── tsconfig.json                          # TypeScript strict & Vite bundler settings
├── vite.config.ts                         # Vite + Tailwind v4 + Workbox PWA manifest
├── server.ts                              # Main Express server (Port 3000) + Vite middleware + REST/SSE APIs
│
├── public/
│   ├── icon.svg                           # App vector icon
│   ├── apple-touch-icon.png               # 180x180 PNG
│   ├── pwa-192x192.png                    # 192x192 PNG
│   ├── pwa-512x512.png                    # 512x512 PNG
│   └── pwa-maskable-512x512.png           # 512x512 maskable PNG
│
├── server/                                # Backend-only modules (Secret API Keys yahan safe rehti hain)
│   ├── llmProviders.ts                    # Unified Gemini (Interactions API + SSE) & OpenAI GPT-4o-mini adapter + retries
│   ├── mediaProviders.ts                  # /api/tts (fast HTTP gTTS proxy, OpenAI, ElevenLabs, Piper, Coqui) + /api/transcribe
│   └── toolRegistry.ts                    # Safe deterministic tools (no eval math, weather, 1930 SOP, fraud checklist)
│
├── src/
│   ├── main.tsx                           # React root mount
│   ├── index.css                          # Tailwind v4 + Liquid-Glass CSS primitives + Voice Orb animations
│   ├── types.ts                           # Saare TypeScript interfaces (VoiceTurnState, AppSettings, RagChunk, etc.)
│   ├── App.tsx                            # Root app state: navigation, settings, sessions, RAG, memory, voice hook wiring
│   │
│   ├── hooks/
│   │   ├── useVoiceAgent.ts               # Dil aur Dimaag: Mic capture, SpeechRecognition + MediaRecorder fallback, SSE parse, Chunked TTS & Barge-in
│   │   ├── useOnlineStatus.ts             # Navigator online/offline listener
│   │   └── usePWAInstall.ts               # Android/Desktop install prompt + iOS Safari detection
│   │
│   ├── lib/                               # Pure, modular & unit-tested logic engines
│   │   ├── voiceStateMachine.ts           # 8-state finite state machine (idle, listening, recording, transcribing, thinking, speaking, interrupted, error)
│   │   ├── fraudWorkflow.ts               # PII redaction (detectSensitiveInput), fraud intent classifier (6 categories), honest 1930 guidance
│   │   ├── bankDemoEngine.ts              # Deterministic simulated Indian bank sandbox (SBI, HDFC, ICICI, Suraksha UPI) + 2-step freeze guardrail
│   │   ├── ragEngine.ts                   # 10-step RAG: ingestion, overlap chunking (360/60), 96-dim local + Gemini embeddings, hybrid cosine reranking
│   │   ├── memoryStore.ts                 # 4-tier memory: sliding window (WINDOW=4), overflow summary, auto fact extractor, pinned notes
│   │   ├── textNormaliser.ts              # Session 3 normaliser (Rs., 1930, 5pm, dates) + ARPAbet G2P dictionary + heuristic fallback
│   │   ├── audioDsp.ts                    # Mic recording (MediaRecorder WebM), 16kHz resample, VAD silence detector, 80-band Mel-spectrogram FFT
│   │   ├── voiceUtils.ts                  # Markdown stripper for TTS, <=175 char sentence chunker, Voice Friendliness Linter, RMS barge-in math
│   │   ├── providers.ts                   # Frontend option catalogs + API wrappers (/api/health, /api/chat, /api/tts, /api/transcribe, /api/embed)
│   │   ├── evalSuite.ts                   # Automated 8-check interactive benchmark runner
│   │   ├── storage.ts                     # Bounded localStorage settings, session history & latency metric persistence
│   │   ├── googleDrive.ts                 # Firebase GoogleAuthProvider (drive.file scope, RAM-only access token) + multipart Drive upload
│   │   ├── projectReport.ts               # 9-Section academic Final Project Report data + Markdown/HTML renderers
│   │   ├── beginnerGuide.ts               # 24-term Beginner Technical & Parameter Guide data + search/Markdown/HTML renderers
│   │   ├── pdfExport.ts                   # Client-side multi-page jsPDF generator (Beginner Guide PDF + Final Report PDF)
│   │   └── *.test.ts                      # Unit test files (tsx --test): 28 passing deterministic checks
│   │
│   └── components/
│       ├── TopBar.tsx                     # Desktop sticky glass header + "Call 1930" button
│       ├── MobileBottomNav.tsx            # Mobile <768px fixed bottom tab bar (Voice, History, 1930 Help, Report, Settings)
│       ├── VoiceOrb.tsx                   # Central 8-state pulsing orb button + live waveforms
│       ├── AssistantView.tsx              # Minimal Voice-First Home screen (Orb + live transcript + collapsed Bank Demo + input bar)
│       ├── DemoBankCard.tsx               # Collapsed-by-default SBI/HDFC/ICICI/Suraksha UPI sandbox (auto-expands on pendingFreeze/FROZEN)
│       ├── BankEmblem.tsx                 # Clean geometric SVG bank emblems
│       ├── FraudGuidanceView.tsx          # Inline emergency 1930 card shown inside chat on fraud alerts
│       ├── HistoryView.tsx                # Saved on-device conversation threads + search/resume/delete
│       ├── SafetyHelpView.tsx             # Dedicated "1930 Help" quick dial, NCRP cybercrime.gov.in checklist & scam patterns
│       ├── SettingsView.tsx               # Read-only backend capability check + STT/LLM/TTS/Memory/Voice sliders (zero API key inputs)
│       ├── StudioView.tsx                 # "Report & Lab" host with 7 sub-tabs
│       └── studio/
│           ├── ProjectReportPanel.tsx     # 9-Section Final Report + Beginner Guide viewer + PDF downloads + A-Z Blueprint download + Drive Upload
│           ├── RagPanel.tsx               # Interactive RAG file uploader (.txt/.md/.json), chunk inspector & hybrid search tester
│           ├── ToolsPromptsPanel.tsx      # Prompt A/B Tester, Tool calling runner & 4-tier Memory inspector
│           ├── NormaliseG2pPanel.tsx      # Live Text Normaliser & ARPAbet G2P word-by-word table visualizer
│           ├── AudioDspPanel.tsx          # Live microphone record -> RMS VAD -> Waveform + 80-band Mel-spectrogram Canvas plotter
│           ├── BenchmarksEvalPanel.tsx    # Live server latency chart + 8-check automated test suite runner
│           └── TheoryDeckPanel.tsx        # SIP 2026 architecture summary & pipeline reference deck
│
└── python_voice_lab/                      # Standalone Python reproduction of SIP 2026 Notebooks (Sessions 1-4)
    ├── README.md
    ├── requirements.txt
    ├── stt_whisper.py                     # faster-whisper + _patched_av_open() + record()
    ├── text_normaliser.py                 # Python Session 3 normaliser & G2P parity
    ├── audio_dsp.py                       # librosa/numpy Mel-spectrogram + WAV waveform generator
    ├── llm_brain.py                       # Gemini/OpenAI resilient retry wrapper + voice_analysis() linter + WINDOW=4 memory
    ├── tools_and_rag.py                   # Python tool calling + RAG similarity helpers
    ├── tts_engines.py                     # gTTS / Piper / Coqui XTTS with consent gate
    └── test_suite.py                      # 5 Python unittest checks
```

### Step 6: Run & Verify Commands

```bash
# 1. TypeScript type-check (error check)
npm run lint

# 2. Automated TypeScript unit tests (28 tests)
npx --yes tsx --test src/lib/*.test.ts

# 3. Optional Python lab unit tests (5 tests)
python3 -m unittest python_voice_lab/test_suite.py -v

# 4. Development server start (Port 3000 par Express + Vite ek saath)
npm run dev

# 5. Production build & run
npm run build
npm start
```

---

## PART B — Complete System Architecture & Working Principle

### 1. Cascaded Voice-First Pipeline Diagram

```text
+-----------------------------------------------------------------------------------+
|                                  BROWSER / MOBILE                                 |
|                                                                                   |
|  [User Speaks / Types]                                                            |
|          |                                                                        |
|          v                                                                        |
|  [Stage 1: Speech-to-Text (useVoiceAgent.ts)]                                     |
|   - Primary: Web Speech API (hi-IN / en-IN, interimResults=true)                  |
|   - Auto Fallback: MediaRecorder (audio/webm;codecs=opus) -> POST /api/transcribe |
|          |                                                                        |
|          v                                                                        |
|  [Stage 2: Pre-LLM Deterministic Guardrails (Client)]                             |
|   - detectSensitiveInput(): OTP/PIN/CVV/Aadhaar/Card ko [REDACTED_*] karta hai     |
|   - assessFraudIntent(): 6 Indian scam classes detect karta hai (<1 ms)           |
|   - processBankDemoTurn(): Synthetic Bank Card state ACTIVE -> pendingFreeze      |
|          |                 -> ("Haan freeze karo") -> FROZEN + DEMO-SV ticket     |
|          v                                                                        |
|  [Stage 3: Grounding & Memory Packaging]                                          |
|   - RAG (ragEngine.ts): Hybrid Cosine + Keyword search -> top-3 cited chunks      |
|   - Memory (memoryStore.ts): Window k=4 pairs + overflow summary + facts + notes  |
+-----------------------------------------------------------------------------------+
           |
           | POST /api/chat/stream (Server-Sent Events / SSE)
           v
+-----------------------------------------------------------------------------------+
|                             EXPRESS BACKEND (server.ts)                           |
|                                                                                   |
|  [Secret API Keys Sirf Yahan: GEMINI_API_KEY, OPENAI_API_KEY, ELEVENLABS_API_KEY] |
|   - server/llmProviders.ts -> Google @google/genai Interactions API (stream=true) |
|     ya OpenAI GPT-4o-mini + exponential backoff retries (1s -> 2s -> 4s)          |
|   - server/toolRegistry.ts -> High-urgency ya math/weather turns par safe tools   |
|   - server/mediaProviders.ts -> /api/tts (Fast ~200ms Google Translate TTS proxy) |
|                               -> /api/transcribe (Gemini / Whisper STT)           |
+-----------------------------------------------------------------------------------+
           |
           | SSE delta chunks + FINAL response
           v
+-----------------------------------------------------------------------------------+
|                         BROWSER PLAYBACK & BARGE-IN LOOP                          |
|                                                                                   |
|  [Stage 4: Text Normalisation & Chunking]                                         |
|   - stripMarkdownForTTS() -> "*", "#", "`" hatata hai                             |
|   - normalizeIndianSpeechText() -> "Rs. 45,000" -> "45 thousand rupees", "1930"   |
|   - splitForSpeechChunks() -> <= 175 char sentence pieces                         |
|          |                                                                        |
|          v                                                                        |
|  [Stage 5: Non-Blocking Resilient TTS]                                            |
|   - State turant FIRST_AUDIO_BYTE se thinking -> speaking mein shift hoti hai     |
|   - POST /api/tts (3.5s AbortController timeout + 2.0s autoplay guard)            |
|   - Offline/Blocked Fallback: window.speechSynthesis instant playback             |
|          |                                                                        |
|          v                                                                        |
|  [Stage 6: Speak-to-Interrupt (Barge-In)]                                         |
|   - Web Audio RMS monitor (echoCancellation: true) mic energy check karta hai     |
|   - Sustained voice threshold cross hote hi active audio cancel + BARGE_IN        |
+-----------------------------------------------------------------------------------+
```

---

### 2. Eight-State Finite Turn Machine (`src/lib/voiceStateMachine.ts`)

App kabhi "Thinking..." par hang na ho, isliye har turn strictly in 8 states ke beech ghoomti hai:

1. `idle` — Ready state (Tap Voice Orb to start).
2. `listening` — Browser Web Speech API live sun raha hai (`interimResults = true`).
3. `recording` — Fallback `MediaRecorder` WebM audio record kar raha hai (mobile iframes/WebViews ke liye).
4. `transcribing` — Audio blob `/api/transcribe` se text mein convert ho raha hai.
5. `thinking` — Transcript LLM backend `/api/chat/stream` par process ho raha hai (18-second safety watchdog active).
6. `speaking` — Assistant reply audio chunk-by-chunk bol raha hai (`FIRST_AUDIO_BYTE` turant `thinking` ko exit kar deta hai).
7. `interrupted` — User ne bolte hue Voice Orb tap kiya ya speak-to-interrupt (barge-in) kiya -> turant `listening` par switch.
8. `error` — Mic permission blocked ya temporary network failure (friendly inline error + Retry button, text box hamesha available).

---

### 3. Backend API Endpoints Contract (`server.ts`)

| Method & Route | Request Body / Query | Response / Purpose |
| :--- | :--- | :--- |
| `GET /api/health` | — | Returns booleans: `geminiConfigured`, `openaiConfigured`, `elevenlabsConfigured`, `gttsServerAvailable`, `fasterWhisperAvailable`, `piperConfigured`, `coquiConfigured` |
| `POST /api/chat` | `{ message, history, language, llmProvider, temperature, maxTokens, systemPrompt, memoryContext, ragContext, useTools, fraudContext, bankDemoContext }` | Single-shot JSON reply + latency + `toolTrace` |
| `POST /api/chat/stream` | Same as `/api/chat` | SSE stream emitting `tool_trace`, `delta`, `done`, `error` events |
| `POST /api/ab-test` | `{ transcript, promptA, promptB, llmProvider }` | Parallel A/B prompt execution returning `{ resultA, resultB }` |
| `POST /api/embeddings` | `{ texts: string[] }` | Calls `gemini-embedding-2` for RAG vector embeddings |
| `POST /api/tts` | `{ text, language, engine, coquiConsentGranted }` | Returns `{ audioBase64, mimeType, engineUsed, voiceUsed, fallbackSuggested }` |
| `POST /api/transcribe` | `{ audioBase64, mimeType, provider, whisperModelSize, language }` | Converts audio clip to transcript text |
| `GET /api/tools` | — | Lists deterministic tools (`calculator`, `weather`, `lookup_1930_sop`, `fraud_risk_checklist`) |
| `POST /api/tools/execute` | `{ name, args }` | Runs a deterministic server tool safely |
| `GET /api/blueprint` | Optional `?download=1` | Streams `SURAKSHAVOICE_COMPLETE_A_TO_Z_BLUEPRINT.md` |

---

## PART C — Visual Design System ("Classy Minimal Liquid-Glass UI")

1. **Color Palette:**
   - **Ambient Canvas (`app-canvas`):** `#f3f6fb` with subtle top-left radial blue (`rgba(37, 99, 235, 0.10)`) and top-right sky (`rgba(14, 165, 233, 0.08)`) gradients.
   - **Primary Accent:** `#1d4ed8` (Tailwind `blue-700`, high contrast `Call 1930` & primary actions).
   - **Deep Ink:** `#0f172a` (`slate-900` headings & active dark controls) and `#475569` (`slate-600` secondary copy).
   - **Semantic Status:** Emerald (`emerald-600/700` active/healthy), Amber (`amber-700` pending confirmation/warning), Rose (`rose-600/700` critical fraud alerts / frozen banner).
2. **Liquid-Glass Primitives (`src/index.css`):**
   - `.glass-surface`: `rgba(255, 255, 255, 0.68)` + `backdrop-filter: blur(22px) saturate(165%)` + crisp top inner specular highlight `inset 0 1px 0 0 rgba(255, 255, 255, 0.85)`.
   - `.glass-subtle` & `.glass-pill-bar`: lighter frosted cards & segmented controls (`Hinglish | हिंदी | English (IN)`).
3. **Typography (`index.html` + `@theme`):**
   - Display Headings: `"Plus Jakarta Sans"` + `"Noto Sans Devanagari"`
   - Body Copy: `"DM Sans"` + `"Noto Sans Devanagari"`
   - Metrics / Code: `"JetBrains Mono"` (`tabular-nums` on every latency & balance readout)
4. **Minimal Mobile-First UX Principles:**
   - Home screen par sabse upar ek hi dominant focal element hota hai: **Voice Orb** + Language Pill + `Stop / Replay / Mute` buttons.
   - `DemoBankCard` default mein **collapsed slim strip** rehta hai (`State Bank of India · XXXX 8921 · ACTIVE · Manage`) taaki screen clutter na ho, aur jaise hi user "block account" ya fraud bolta hai (`pendingFreeze` / `FROZEN`), card **automatically expand** hokar **Confirm Freeze** / **1930 Action** dikhata hai.
   - `< 768px` Mobile par clean 5-tab fixed bottom bar (`Voice`, `History`, `1930 Help`, `Report`, `Settings`); desktop par sticky top navbar.

---

## PART D — Complete Step-by-Step Build Blueprint (Every Single Source File Verbatim)

Neeche project ki **har ek file** exact folder path ke saath di gayi hai. Dusre system par bas isi order mein folders aur files banakar paste karein — aapka exact SurakshaVoice clone run hone ke liye ready hoga.


---

### 1. Project Config & Entry Files

#### File: `.env.example`

````dotenv
# GEMINI_API_KEY: Required for Gemini AI API calls (LLM, Embeddings, TTS, Transcribe).
# AI Studio automatically injects this at runtime from user secrets.
GEMINI_API_KEY="MY_GEMINI_API_KEY"

# Optional interchangeable LLM / STT / TTS provider credentials (Server-side only)
OPENAI_API_KEY=""
ELEVENLABS_API_KEY=""
ELEVENLABS_VOICE_ID=""

# Optional local open-source TTS server / CLI paths
PIPER_BIN=""
PIPER_MODEL_PATH=""
COQUI_TTS_URL=""

# APP_URL: The URL where this applet is hosted.
APP_URL="MY_APP_URL"
````

#### File: `package.json`

````json
{
  "name": "react-example",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "tsx server.ts",
    "start": "node server.ts",
    "build": "vite build",
    "preview": "vite preview",
    "clean": "rm -rf dist server.js",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@google/genai": "^2.4.0",
    "@tailwindcss/vite": "^4.3.3",
    "@vitejs/plugin-react": "^6.1.1",
    "dotenv": "^17.2.3",
    "express": "^4.21.2",
    "firebase": "^13.5.1",
    "jspdf": "^4.2.1",
    "lucide-react": "^0.546.0",
    "react": "^19.0.1",
    "react-dom": "^19.0.1",
    "vite": "^8.3.0"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/node": "^22.14.0",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "autoprefixer": "^10.4.21",
    "esbuild": "^0.25.0",
    "tailwindcss": "^4.3.3",
    "tsx": "^4.21.0",
    "typescript": "^7.0.2",
    "vite-plugin-pwa": "^2.0.0"
  }
}
````

#### File: `tsconfig.json`

````json
{
  "compilerOptions": {
    "target": "ES2022",
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
    "module": "ESNext",
    "types": ["vite/client", "vite-plugin-pwa/client"],
    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "isolatedModules": true,
    "moduleDetection": "force",
    "allowJs": true,
    "jsx": "react-jsx",
    "paths": {
      "@/*": [
        "./*"
      ]
    },
    "allowImportingTsExtensions": true,
    "noEmit": true
  },
  "exclude": ["dist"]
}
````

#### File: `vite.config.ts`

````ts
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['icon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png'],
        manifest: {
          id: '/',
          name: 'SurakshaVoice — AI Voice Assistant',
          short_name: 'SurakshaVoice',
          description:
            'Voice-first AI assistant for India supporting Hindi, Hinglish, and Indian English with UPI fraud safety guidance.',
          theme_color: '#F6F7F9',
          background_color: '#F6F7F9',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          navigateFallback: '/index.html',
          navigateFallbackDenylist: [/^\/api\//],
        },
        devOptions: {
          enabled: false,
        },
      }),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR === 'true' ? false : true,
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
````

#### File: `metadata.json`

````json
{
  "name": "SurakshaVoice",
  "description": "Voice-first AI assistant for India supporting Hindi, Hinglish, and Indian English with real-time conversation and deterministic UPI fraud guidance.",
  "requestFramePermissions": ["microphone"],
  "majorCapabilities": ["MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API"]
}
````

#### File: `index.html`

````html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>SurakshaVoice — Voice-First AI Assistant for India</title>
    <meta
      name="description"
      content="Voice-first AI assistant for India supporting Hindi, Hinglish, and Indian English with real-time conversation and deterministic UPI fraud guidance."
    />
    <meta property="og:title" content="SurakshaVoice — Voice-First AI Assistant for India" />
    <meta
      property="og:description"
      content="Voice-first AI assistant for India supporting Hindi, Hinglish, and Indian English with real-time conversation and deterministic UPI fraud guidance."
    />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="theme-color" content="#F6F7F9" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="SurakshaVoice" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="icon" type="image/svg+xml" href="/icon.svg" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..600&family=JetBrains+Mono:wght@400;500&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body class="bg-[#F6F7F9] text-slate-900 antialiased selection:bg-blue-100 selection:text-blue-900">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
````

#### File: `public/icon.svg`

````svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="none">
  <rect width="512" height="512" rx="112" fill="#0F172A"/>
  <path d="M256 84L124 138V248C124 334 180.5 411.5 256 434C331.5 411.5 388 334 388 248V138L256 84Z" stroke="#E2E8F0" stroke-width="22" stroke-linejoin="round"/>
  <rect x="242" y="176" width="28" height="148" rx="14" fill="#60A5FA"/>
  <rect x="194" y="212" width="28" height="76" rx="14" fill="#93C5FD"/>
  <rect x="290" y="212" width="28" height="76" rx="14" fill="#93C5FD"/>
</svg>
````


---

### 2. Backend Server & Provider Adapters (`server.ts`, `server/*`)

#### File: `server.ts`

````ts
import 'dotenv/config';
import express from 'express';
import type {Request, Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import type {LanguageMode, LlmProviderId, SttProviderId, TtsEngineMode, WhisperModelSize} from './src/types';
import {
  callLlmUnified,
  formatApiError,
  getGeminiClients,
  streamLlmUnified,
  type LlmTurnParams,
} from './server/llmProviders';
import {
  getProviderCapabilities,
  synthesizeTtsServer,
  transcribeAudioServer,
} from './server/mediaProviders';
import {executeServerTool, listToolCatalog} from './server/toolRegistry';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProduction = process.env.NODE_ENV === 'production';
const rawPort = Number(process.env.PORT || 3000);
const PORT = !isProduction && rawPort === 8080 ? 3000 : rawPort;

interface RawHistoryItem {
  role?: string;
  content?: string;
}

function parseChatBody(body: Record<string, unknown>): LlmTurnParams | {error: string} {
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!message || message.length > 4000) {
    return {error: 'Please provide a message between 1 and 4000 characters.'};
  }

  const language: LanguageMode =
    body.language === 'hi-IN' || body.language === 'en-IN' ? body.language : 'hinglish';

  const llmProvider: LlmProviderId =
    body.llmProvider === 'gemini-hydrogen' ||
    body.llmProvider === 'openai-gpt4o-mini' ||
    body.llmProvider === 'gemini-flash-lite'
      ? body.llmProvider
      : 'gemini-flash-lite';

  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const history = rawHistory
    .slice(-24)
    .filter(
      (item: unknown): item is {role: 'user' | 'assistant'; content: string} =>
        Boolean(item) &&
        typeof item === 'object' &&
        ((item as RawHistoryItem).role === 'user' || (item as RawHistoryItem).role === 'assistant') &&
        typeof (item as RawHistoryItem).content === 'string' &&
        (item as RawHistoryItem).content!.trim().length > 0,
    )
    .map((item) => ({
      role: item.role,
      content: item.content.trim().slice(0, 1500),
    }));

  const fraudContext =
    body.fraudContext && typeof body.fraudContext === 'object'
      ? {
          isFraud: Boolean((body.fraudContext as {isFraud?: boolean}).isFraud),
          category:
            typeof (body.fraudContext as {category?: string}).category === 'string'
              ? (body.fraudContext as {category?: string}).category
              : undefined,
        }
      : undefined;

  return {
    message,
    history,
    language,
    llmProvider,
    temperature: typeof body.temperature === 'number' ? body.temperature : 0.3,
    maxTokens: typeof body.maxTokens === 'number' ? body.maxTokens : 300,
    systemPrompt:
      typeof body.systemPrompt === 'string' ? body.systemPrompt.trim().slice(0, 2500) : undefined,
    memoryContext:
      typeof body.memoryContext === 'string' ? body.memoryContext.trim().slice(0, 2000) : undefined,
    ragContext:
      typeof body.ragContext === 'string' ? body.ragContext.trim().slice(0, 3500) : undefined,
    useTools: body.useTools !== false,
    fraudContext,
    bankDemoContext:
      typeof body.bankDemoContext === 'string' && body.bankDemoContext.trim().length > 0
        ? body.bankDemoContext.trim().slice(0, 700)
        : undefined,
  };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({limit: '8mb'}));

  app.get('/api/health', async (_req: Request, res: Response) => {
    const caps = await getProviderCapabilities();
    res.json(caps);
  });

  app.get('/api/tools', (_req: Request, res: Response) => {
    res.json({tools: listToolCatalog()});
  });

  app.get('/api/blueprint', (req: Request, res: Response) => {
    const blueprintPath = path.resolve(__dirname, 'SURAKSHAVOICE_COMPLETE_A_TO_Z_BLUEPRINT.md');
    if (!fs.existsSync(blueprintPath)) {
      res.status(404).json({error: 'Complete A-to-Z blueprint file has not been generated yet.'});
      return;
    }
    const forceDownload = req.query.download === '1' || req.query.download === 'true';
    res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    if (forceDownload) {
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="SurakshaVoice_Complete_A_to_Z_Blueprint.md"',
      );
    }
    res.sendFile(blueprintPath);
  });

  app.post('/api/tools/execute', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as {name?: unknown; args?: unknown};
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const args =
      body.args && typeof body.args === 'object' && !Array.isArray(body.args)
        ? (body.args as Record<string, unknown>)
        : {};
    if (!name) {
      res.status(400).json({error: 'Tool name is required.'});
      return;
    }
    const trace = await executeServerTool(name, args);
    res.json(trace);
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    const parsed = parseChatBody((req.body ?? {}) as Record<string, unknown>);
    if ('error' in parsed) {
      res.status(400).json({error: parsed.error, code: 'INVALID_INPUT'});
      return;
    }
    try {
      const output = await callLlmUnified(parsed);
      if (!output.reply) {
        res.status(502).json({
          error: 'Assistant returned an empty response. Please try asking again.',
          code: 'EMPTY_RESPONSE',
        });
        return;
      }
      res.json(output);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({error: formatted.message, code: formatted.code});
    }
  });

  app.post('/api/chat/stream', async (req: Request, res: Response) => {
    const parsed = parseChatBody((req.body ?? {}) as Record<string, unknown>);
    if ('error' in parsed) {
      res.status(400).json({error: parsed.error, code: 'INVALID_INPUT'});
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const writeEvent = (payload: Record<string, unknown>) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    try {
      const out = await streamLlmUnified(parsed, {
        onToolTrace: (toolTrace) => writeEvent({type: 'tool_trace', toolTrace}),
        onDelta: (text) => writeEvent({type: 'delta', text}),
      });
      writeEvent({
        type: 'done',
        reply: out.reply,
        latencyMs: out.latencyMs,
        ttftMs: out.ttftMs,
        providerLabel: out.providerLabel,
        toolTrace: out.toolTrace,
      });
      res.end();
    } catch (err) {
      const formatted = formatApiError(err);
      writeEvent({type: 'error', error: formatted.message, code: formatted.code});
      res.end();
    }
  });

  app.post('/api/ab-test', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as {
      transcript?: string;
      promptA?: string;
      promptB?: string;
      llmProvider?: LlmProviderId;
    };
    const transcript = typeof body.transcript === 'string' ? body.transcript.trim() : '';
    const promptA = typeof body.promptA === 'string' ? body.promptA.trim() : '';
    const promptB = typeof body.promptB === 'string' ? body.promptB.trim() : '';
    const llmProvider: LlmProviderId =
      body.llmProvider === 'gemini-hydrogen' ||
      body.llmProvider === 'openai-gpt4o-mini' ||
      body.llmProvider === 'gemini-flash-lite'
        ? body.llmProvider
        : 'gemini-flash-lite';

    if (!transcript || !promptA || !promptB) {
      res.status(400).json({error: 'transcript, promptA, and promptB are required.'});
      return;
    }

    try {
      const [resultA, resultB] = await Promise.all([
        callLlmUnified({
          message: transcript,
          history: [],
          language: 'en-IN',
          llmProvider,
          systemPrompt: promptA,
          useTools: false,
        }),
        callLlmUnified({
          message: transcript,
          history: [],
          language: 'en-IN',
          llmProvider,
          systemPrompt: promptB,
          useTools: false,
        }),
      ]);
      res.json({resultA, resultB});
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({error: formatted.message, code: formatted.code});
    }
  });

  app.post('/api/embeddings', async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'GEMINI_API_KEY not configured for cloud embeddings.',
        code: 'MISSING_API_KEY',
      });
      return;
    }
    const body = (req.body ?? {}) as {texts?: unknown};
    const texts = Array.isArray(body.texts)
      ? body.texts.filter((t): t is string => typeof t === 'string' && t.trim().length > 0).slice(0, 32)
      : [];
    if (texts.length === 0) {
      res.status(400).json({error: 'At least one non-empty string is required.'});
      return;
    }
    try {
      const {ai} = getGeminiClients();
      const result = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: texts,
      });
      const embeddings = (result.embeddings ?? []).map((e) => e.values ?? []);
      res.json({embeddings, model: 'gemini-embedding-2'});
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({error: formatted.message, code: formatted.code});
    }
  });

  app.post('/api/tts', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as {
      text?: unknown;
      language?: unknown;
      engine?: unknown;
      coquiConsentGranted?: unknown;
    };
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    const language: LanguageMode =
      body.language === 'hi-IN' || body.language === 'en-IN' ? body.language : 'hinglish';
    const engine: TtsEngineMode =
      body.engine === 'gtts' ||
      body.engine === 'openai-tts' ||
      body.engine === 'elevenlabs' ||
      body.engine === 'piper' ||
      body.engine === 'coqui-xtts' ||
      body.engine === 'browser' ||
      body.engine === 'auto'
        ? body.engine
        : 'auto';

    if (!text || text.length > 750) {
      res.status(400).json({
        error: 'Text for speech synthesis must be between 1 and 750 characters.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    try {
      const result = await synthesizeTtsServer({
        text,
        language,
        engine,
        coquiConsentGranted: Boolean(body.coquiConsentGranted),
      });
      res.json(result);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({error: formatted.message, code: formatted.code});
    }
  });

  app.post('/api/transcribe', async (req: Request, res: Response) => {
    const body = (req.body ?? {}) as {
      audioBase64?: unknown;
      mimeType?: unknown;
      provider?: unknown;
      whisperModelSize?: unknown;
      language?: unknown;
    };
    const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    const mimeType = typeof body.mimeType === 'string' ? body.mimeType.trim() : 'audio/webm';
    const allowedMimes = ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/mp3', 'audio/mpeg'];
    const safeMime = allowedMimes.find((m) => mimeType.startsWith(m)) || 'audio/webm';
    const provider: SttProviderId =
      body.provider === 'openai-whisper' ||
      body.provider === 'faster-whisper' ||
      body.provider === 'gemini-transcribe'
        ? body.provider
        : 'gemini-transcribe';
    const whisperModelSize: WhisperModelSize =
      body.whisperModelSize === 'tiny.en' ||
      body.whisperModelSize === 'small.en' ||
      body.whisperModelSize === 'medium'
        ? body.whisperModelSize
        : 'base.en';
    const language: LanguageMode =
      body.language === 'hi-IN' || body.language === 'en-IN' ? body.language : 'hinglish';

    if (!audioBase64 || audioBase64.length > 6_000_000) {
      res.status(400).json({
        error: 'Audio clip is empty or exceeds the maximum recording size.',
        code: 'INVALID_AUDIO',
      });
      return;
    }

    try {
      const result = await transcribeAudioServer({
        audioBase64,
        mimeType: safeMime,
        provider,
        whisperModelSize,
        language,
      });
      res.json(result);
    } catch (err) {
      const formatted = formatApiError(err);
      res.status(formatted.status).json({error: formatted.message, code: formatted.code});
    }
  });

  let viteMiddlewares: express.RequestHandler | null = null;
  let viteReadyPromise: Promise<void> | null = null;

  if (!isProduction) {
    viteReadyPromise = (async () => {
      const {createServer: createViteServer} = await import('vite');
      const vite = await createViteServer({
        server: {
          middlewareMode: true,
          hmr: process.env.DISABLE_HMR === 'true' ? false : undefined,
          ws: process.env.DISABLE_HMR === 'true' ? false : undefined,
        },
        appType: 'spa',
      });
      viteMiddlewares = vite.middlewares;
    })();

    app.use(async (req, res, next) => {
      if (!viteMiddlewares && viteReadyPromise) {
        await viteReadyPromise;
      }
      if (viteMiddlewares) {
        viteMiddlewares(req, res, next);
      } else {
        next();
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  await new Promise<void>((resolve) => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`SurakshaVoice server listening on http://0.0.0.0:${PORT}`);
      resolve();
    });
  });

  if (viteReadyPromise) {
    await viteReadyPromise;
  }
}

startServer().catch((err) => {
  console.error('Failed to start SurakshaVoice server:', err);
  process.exit(1);
});
````

#### File: `server/llmProviders.ts`

````ts
import {GoogleGenAI} from '@google/genai';
import type {LanguageMode, LlmProviderId, ToolCallTrace} from '../src/types';
import {
  executeServerTool,
  getGeminiToolDeclarations,
  getOpenAiToolDeclarations,
  MAX_TOOLS_PER_TURN,
} from './toolRegistry';

let cachedGeminiClients: {ai: GoogleGenAI; audioAi: GoogleGenAI} | null = null;

export function getGeminiClients(): {ai: GoogleGenAI; audioAi: GoogleGenAI} {
  if (cachedGeminiClients) return cachedGeminiClients;
  cachedGeminiClients = {
    ai: new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
    }),
    audioAi: new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
    }),
  };
  return cachedGeminiClients;
}

export function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return ['429', '500', '502', '503', '504', 'UNAVAILABLE', 'RESOURCE_EXHAUSTED'].some((code) =>
    msg.includes(code),
  );
}

/**
 * Consolidated resilient retry wrapper (combines call_llm_resilient, call_llm_safe,
 * _call_llm_with_retry, and _safe_call into one reusable helper).
 */
export async function withResilientRetry<T>(
  fn: () => Promise<T>,
  options: {maxRetries?: number; timeoutMs?: number; initialDelayMs?: number} = {},
): Promise<T> {
  const maxRetries = options.maxRetries ?? 2;
  const timeoutMs = options.timeoutMs ?? 22000;
  const initialDelayMs = options.initialDelayMs ?? 600;

  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const result = await Promise.race([
        fn(),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('UPSTREAM_TIMEOUT')), timeoutMs);
        }),
      ]);
      if (timer) clearTimeout(timer);
      return result;
    } catch (err) {
      if (timer) clearTimeout(timer);
      lastError = err;
      if (attempt < maxRetries && isTransientError(err)) {
        const delayMs = initialDelayMs * 2 ** attempt;
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

export function formatApiError(err: unknown): {status: number; message: string; code: string} {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('UPSTREAM_TIMEOUT')) {
    return {
      status: 504,
      code: 'UPSTREAM_TIMEOUT',
      message: 'The AI service took too long to respond. Please try again.',
    };
  }
  if (raw.includes('API_KEY_INVALID') || raw.includes('PERMISSION_DENIED') || raw.includes('403')) {
    return {
      status: 403,
      code: 'API_KEY_ERROR',
      message: 'API authentication failed. Check server secrets.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      code: 'RATE_LIMITED',
      message: 'AI service is temporarily rate-limited. Retried automatically—please try again shortly.',
    };
  }
  return {
    status: 502,
    code: 'UPSTREAM_ERROR',
    message: raw.slice(0, 220) || 'Unable to reach AI provider right now.',
  };
}

export interface LlmTurnParams {
  message: string;
  history: Array<{role: 'user' | 'assistant'; content: string}>;
  language: LanguageMode;
  llmProvider: LlmProviderId;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
  memoryContext?: string;
  ragContext?: string;
  useTools?: boolean;
  fraudContext?: {isFraud?: boolean; category?: string};
  bankDemoContext?: string;
}

export interface LlmTurnOutput {
  reply: string;
  latencyMs: number;
  ttftMs: number;
  providerLabel: string;
  toolTrace: ToolCallTrace[];
}

export function buildSystemInstruction(params: LlmTurnParams): string {
  if (params.systemPrompt && params.systemPrompt.trim().length > 0) {
    const extras = [params.systemPrompt.trim()];
    if (params.memoryContext) extras.push(`MEMORY CONTEXT:\n${params.memoryContext}`);
    if (params.ragContext) extras.push(`KNOWLEDGE BASE CITATIONS:\n${params.ragContext}`);
    return extras.join('\n\n');
  }

  const languageDirective =
    params.language === 'hi-IN'
      ? 'Respond in natural, warm, conversational Hindi (Devanagari script) using everyday spoken words.'
      : params.language === 'en-IN'
        ? 'Respond in clear, natural Indian English.'
        : 'Respond naturally in Hinglish or match the user language (Hindi, Hinglish, or Indian English) seamlessly.';

  const fraudDirective = params.fraudContext?.isFraud
    ? `The user may be facing a suspected financial or UPI fraud (${params.fraudContext.category || 'general'}). Be calm, empathetic, and action-focused. Ask 1-2 short clarifying follow-up questions, explain immediate protective steps, and direct them to call India’s 1930 cybercrime helpline and cybercrime.gov.in immediately.`
    : 'Answer everyday questions naturally and helpfully. If any financial or UPI fraud concern comes up, guide them immediately toward protective steps and India’s 1930 helpline.';

  const demoDirective = params.bankDemoContext
    ? `SIMULATED BANK SANDBOX STATE: ${params.bankDemoContext} Follow this exact simulated state in 1-2 short natural spoken sentences. Always make clear it is a simulated demo action, never ask for real OTPs/PINs/CVVs, and remind the user to call 1930 in real emergencies.`
    : 'STRICT SAFETY & HONESTY RULES: 1. Never ask for or collect real OTPs, UPI PINs, ATM PINs, CVVs, passwords, or full card numbers. 2. Never invent real bank balances, transactions, customer identities, account numbers, fraud scores, or fake complaint ticket IDs. 3. Never claim a real bank account has been frozen or complaint filed without verified integration.';

  const parts = [
    'You are SurakshaVoice, a real-time, voice-first AI assistant designed for Indian users.',
    languageDirective,
    'Speak like a helpful human voice assistant: keep replies concise (2 to 3 short sentences), warm, and easy to understand when read aloud.',
    'Keep currency amounts in digits like ₹45,000 or 45,000 rupees rather than spelling number words.',
    'Never use markdown formatting, asterisks, bullet points, numbered lists, hashtags, or parentheses because your response will be spoken aloud by text-to-speech.',
    demoDirective,
    fraudDirective,
  ];

  if (params.memoryContext) {
    parts.push(`STRUCTURED MEMORY:\n${params.memoryContext}`);
  }
  if (params.ragContext) {
    parts.push(
      `GROUNDED KNOWLEDGE SOURCES (cite source title naturally if used, do not use markdown links):\n${params.ragContext}`,
    );
  }
  return parts.join(' ');
}

function buildGeminiInputSteps(
  history: Array<{role: 'user' | 'assistant'; content: string}>,
  message: string,
) {
  return [
    ...history.map((turn) => ({
      type: turn.role === 'assistant' ? ('model_output' as const) : ('user_input' as const),
      content: [{type: 'text' as const, text: turn.content}],
    })),
    {
      type: 'user_input' as const,
      content: [{type: 'text' as const, text: message}],
    },
  ];
}

async function runOpenAiChat(params: LlmTurnParams, systemInstruction: string): Promise<LlmTurnOutput> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY is missing from environment secrets.');
  }

  const start = performance.now();
  const toolTrace: ToolCallTrace[] = [];
  const messages: Array<Record<string, unknown>> = [
    {role: 'system', content: systemInstruction},
    ...params.history.map((h) => ({role: h.role, content: h.content})),
    {role: 'user', content: params.message},
  ];

  const tools = params.useTools !== false ? getOpenAiToolDeclarations() : undefined;

  for (let round = 0; round < 3; round++) {
    const resp = await withResilientRetry(async () => {
      const r = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages,
          temperature: params.temperature ?? 0.3,
          max_tokens: params.maxTokens ?? 300,
          ...(tools && toolTrace.length < MAX_TOOLS_PER_TURN ? {tools} : {}),
        }),
      });
      if (!r.ok) {
        const errBody = await r.text();
        throw new Error(`OpenAI ${r.status}: ${errBody.slice(0, 180)}`);
      }
      return (await r.json()) as {
        choices?: Array<{
          message?: {
            content?: string | null;
            tool_calls?: Array<{
              id: string;
              function: {name: string; arguments: string};
            }>;
          };
        }>;
      };
    });

    const msg = resp.choices?.[0]?.message;
    const calls = msg?.tool_calls ?? [];
    if (calls.length > 0 && toolTrace.length < MAX_TOOLS_PER_TURN) {
      messages.push({role: 'assistant', content: msg?.content ?? null, tool_calls: calls});
      for (const call of calls.slice(0, MAX_TOOLS_PER_TURN - toolTrace.length)) {
        let parsedArgs: Record<string, unknown> = {};
        try {
          parsedArgs = JSON.parse(call.function.arguments || '{}') as Record<string, unknown>;
        } catch {
          parsedArgs = {};
        }
        const trace = await executeServerTool(call.function.name, parsedArgs);
        toolTrace.push(trace);
        messages.push({
          role: 'tool',
          tool_call_id: call.id,
          content: trace.result,
        });
      }
      continue;
    }

    const reply = (msg?.content || '').trim();
    const latencyMs = Math.round(performance.now() - start);
    return {
      reply,
      latencyMs,
      ttftMs: latencyMs,
      providerLabel: 'openai:gpt-4o-mini',
      toolTrace,
    };
  }

  throw new Error('OpenAI tool execution exceeded max rounds.');
}

async function runGeminiChat(
  params: LlmTurnParams,
  systemInstruction: string,
  modelName: 'gemini-3.5-flash-lite' | 'gemini-4-hydrogen',
): Promise<LlmTurnOutput> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  const start = performance.now();
  const {ai} = getGeminiClients();
  const tools = params.useTools !== false ? getGeminiToolDeclarations() : undefined;
  const toolTrace: ToolCallTrace[] = [];

  const generationConfig =
    modelName === 'gemini-4-hydrogen'
      ? {thinking_level: 'low' as const}
      : {thinking_level: 'minimal' as const};

  let currentInput: unknown[] = buildGeminiInputSteps(params.history, params.message);

  for (let round = 0; round < 3; round++) {
    const interaction = await withResilientRetry(() =>
      ai.interactions.create({
        model: modelName,
        input: currentInput as never,
        system_instruction: systemInstruction,
        generation_config: generationConfig,
        ...(tools && toolTrace.length < MAX_TOOLS_PER_TURN ? {tools} : {}),
        store: false,
      }),
    );

    const steps = (interaction.steps ?? []) as Array<Record<string, unknown>>;
    const functionCalls = steps.filter((s) => s.type === 'function_call');

    if (functionCalls.length > 0 && toolTrace.length < MAX_TOOLS_PER_TURN) {
      const remaining = MAX_TOOLS_PER_TURN - toolTrace.length;
      const toRun = functionCalls.slice(0, remaining);
      const resultSteps = await Promise.all(
        toRun.map(async (call) => {
          const trace = await executeServerTool(
            String(call.name || ''),
            (call.arguments as Record<string, unknown>) || {},
          );
          toolTrace.push(trace);
          return {
            type: 'function_result' as const,
            call_id: String(call.id || ''),
            name: String(call.name || ''),
            result: trace.result,
          };
        }),
      );
      currentInput = [...currentInput, ...steps, ...resultSteps];
      continue;
    }

    const reply = (interaction.output_text || '').trim();
    const latencyMs = Math.round(performance.now() - start);
    return {
      reply,
      latencyMs,
      ttftMs: latencyMs,
      providerLabel: `gemini:${modelName}`,
      toolTrace,
    };
  }

  throw new Error('Gemini tool loop exceeded maximum rounds.');
}

/**
 * Reusable unified single/multi-turn call_llm dispatcher across providers.
 */
export async function callLlmUnified(params: LlmTurnParams): Promise<LlmTurnOutput> {
  const systemInstruction = buildSystemInstruction(params);
  if (params.llmProvider === 'openai-gpt4o-mini') {
    return runOpenAiChat(params, systemInstruction);
  }
  const modelName =
    params.llmProvider === 'gemini-hydrogen' ? 'gemini-4-hydrogen' : 'gemini-3.5-flash-lite';
  return runGeminiChat(params, systemInstruction, modelName);
}

function shouldProbeTools(message: string, fraudContext?: {isFraud?: boolean}): boolean {
  if (fraudContext?.isFraud) return true;
  return /\b(weather|mausam|temperature|forecast|rain|barish|calculate|calc|sum|percent|kitna|upi|1930|ncrp|fraud|scam|helpline|sbi|hdfc|icici|axis|kotak|paytm|phonepe|gpay|qr|otp|pin)\b|[0-9]+\s*[-+*/]\s*[0-9]+/i.test(
    message,
  );
}

/**
 * Stream LLM response via Server-Sent Events (measuring true Time-To-First-Token).
 */
export async function streamLlmUnified(
  params: LlmTurnParams,
  callbacks: {
    onToolTrace: (trace: ToolCallTrace[]) => void;
    onDelta: (text: string) => void;
  },
): Promise<LlmTurnOutput> {
  if (params.llmProvider === 'openai-gpt4o-mini') {
    const out = await callLlmUnified(params);
    if (out.toolTrace.length > 0) callbacks.onToolTrace(out.toolTrace);
    callbacks.onDelta(out.reply);
    return out;
  }

  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  const start = performance.now();
  const {ai} = getGeminiClients();
  const systemInstruction = buildSystemInstruction(params);
  const modelName =
    params.llmProvider === 'gemini-hydrogen' ? 'gemini-4-hydrogen' : 'gemini-3.5-flash-lite';
  const generationConfig =
    modelName === 'gemini-4-hydrogen'
      ? {thinking_level: 'low' as const}
      : {thinking_level: 'minimal' as const};

  const tools = params.useTools !== false ? getGeminiToolDeclarations() : undefined;
  const currentInput: unknown[] = buildGeminiInputSteps(params.history, params.message);
  const toolTrace: ToolCallTrace[] = [];

  // Phase 1: run tool-enabled turn when query requires live deterministic tool lookup
  if (tools && tools.length > 0 && shouldProbeTools(params.message, params.fraudContext)) {
    const probe = await callLlmUnified(params);
    if (probe.toolTrace.length > 0) {
      callbacks.onToolTrace(probe.toolTrace);
    }
    const words = probe.reply.split(/(\s+)/);
    for (let i = 0; i < words.length; i += 6) {
      callbacks.onDelta(words.slice(i, i + 6).join(''));
    }
    return probe;
  }

  let fullReply = '';
  let ttftMs = 0;

  await Promise.race([
    (async () => {
      const stream = await ai.interactions.create({
        model: modelName,
        input: currentInput as never,
        system_instruction: systemInstruction,
        generation_config: generationConfig,
        stream: true,
        store: false,
      });

      for await (const event of stream as AsyncIterable<{
        event_type?: string;
        delta?: {type?: string; text?: string};
      }>) {
        if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
          if (ttftMs === 0) ttftMs = Math.round(performance.now() - start);
          fullReply += event.delta.text;
          callbacks.onDelta(event.delta.text);
        }
      }
    })(),
    new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('UPSTREAM_TIMEOUT')), 18000);
    }),
  ]);

  const latencyMs = Math.round(performance.now() - start);
  return {
    reply: fullReply.trim(),
    latencyMs,
    ttftMs: ttftMs || latencyMs,
    providerLabel: `gemini:${modelName}`,
    toolTrace,
  };
}
````

#### File: `server/mediaProviders.ts`

````ts
import {execFile} from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import {promisify} from 'util';
import type {
  LanguageMode,
  ProviderCapabilities,
  SttProviderId,
  TtsEngineMode,
  WhisperModelSize,
} from '../src/types';
import {getGeminiClients, withResilientRetry} from './llmProviders';

const execFileAsync = promisify(execFile);

let cachedPythonInfo: {
  checkedAt: number;
  pythonAvailable: boolean;
  fasterWhisperAvailable: boolean;
} | null = null;

export async function getProviderCapabilities(): Promise<ProviderCapabilities> {
  const now = Date.now();
  if (!cachedPythonInfo || now - cachedPythonInfo.checkedAt > 30000) {
    let pythonAvailable = false;
    let fasterWhisperAvailable = false;
    try {
      const {stdout} = await execFileAsync(
        'python3',
        [
          '-c',
          'import importlib.util, json; print(json.dumps({"fw": bool(importlib.util.find_spec("faster_whisper"))}))',
        ],
        {timeout: 2500},
      );
      pythonAvailable = true;
      const parsed = JSON.parse(stdout.trim()) as {fw?: boolean};
      fasterWhisperAvailable = Boolean(parsed.fw);
    } catch {
      pythonAvailable = false;
      fasterWhisperAvailable = false;
    }
    cachedPythonInfo = {checkedAt: now, pythonAvailable, fasterWhisperAvailable};
  }

  const piperBin = process.env.PIPER_BIN || '';
  const piperModel = process.env.PIPER_MODEL_PATH || '';

  return {
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
    elevenlabsConfigured: Boolean(process.env.ELEVENLABS_API_KEY),
    pythonAvailable: cachedPythonInfo.pythonAvailable,
    fasterWhisperAvailable: cachedPythonInfo.fasterWhisperAvailable,
    piperConfigured: Boolean(piperBin && piperModel && fs.existsSync(piperBin) && fs.existsSync(piperModel)),
    coquiConfigured: Boolean(process.env.COQUI_TTS_URL),
    gttsServerAvailable: true,
  };
}

/**
 * Mirrors Course Session 3 call_gtts(text) using Google's free public TTS HTTP endpoint.
 */
export async function callGttsServer(text: string, language: LanguageMode): Promise<{audioBase64: string; mimeType: string}> {
  const tl = language === 'hi-IN' ? 'hi' : 'en';
  const tld = language === 'en-IN' || language === 'hinglish' ? 'co.in' : 'com';
  const snippet = text.slice(0, 200);
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(tl)}&tld=${tld}&q=${encodeURIComponent(snippet)}`;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 7000);
  try {
    const resp = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
    });
    if (!resp.ok) {
      throw new Error(`gTTS HTTP ${resp.status}`);
    }
    const buf = Buffer.from(await resp.arrayBuffer());
    if (buf.length < 100) throw new Error('Empty gTTS audio response');
    return {
      audioBase64: buf.toString('base64'),
      mimeType: 'audio/mpeg',
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function synthesizeTtsServer(params: {
  text: string;
  language: LanguageMode;
  engine: TtsEngineMode;
  coquiConsentGranted?: boolean;
}): Promise<{audioBase64: string; mimeType: string; engineUsed: string}> {
  const {text, language, engine, coquiConsentGranted} = params;

  if (engine === 'gtts') {
    const res = await callGttsServer(text, language);
    return {...res, engineUsed: 'gtts'};
  }

  if (engine === 'openai-tts') {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error('OPENAI_API_KEY is not configured for OpenAI TTS.');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6500);
    try {
      const r = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        signal: ctrl.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${key}`,
        },
        body: JSON.stringify({
          model: 'tts-1',
          voice: 'alloy',
          input: text,
        }),
      });
      if (!r.ok) throw new Error(`OpenAI TTS HTTP ${r.status}`);
      const buf = Buffer.from(await r.arrayBuffer());
      return {audioBase64: buf.toString('base64'), mimeType: 'audio/mpeg', engineUsed: 'openai-tts'};
    } finally {
      clearTimeout(timer);
    }
  }

  if (engine === 'elevenlabs') {
    const key = process.env.ELEVENLABS_API_KEY;
    if (!key) throw new Error('ELEVENLABS_API_KEY is not configured for ElevenLabs TTS.');
    const voiceId = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM';
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6500);
    try {
      const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
        method: 'POST',
        signal: ctrl.signal,
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': key,
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_multilingual_v2',
        }),
      });
      if (!r.ok) throw new Error(`ElevenLabs TTS HTTP ${r.status}`);
      const buf = Buffer.from(await r.arrayBuffer());
      return {audioBase64: buf.toString('base64'), mimeType: 'audio/mpeg', engineUsed: 'elevenlabs'};
    } finally {
      clearTimeout(timer);
    }
  }

  if (engine === 'piper') {
    const bin = process.env.PIPER_BIN;
    const model = process.env.PIPER_MODEL_PATH;
    if (!bin || !model || !fs.existsSync(bin) || !fs.existsSync(model)) {
      throw new Error('Local Piper TTS binary/model (PIPER_BIN, PIPER_MODEL_PATH) is not installed on this server.');
    }
    const outPath = path.join(os.tmpdir(), `piper-${Date.now()}.wav`);
    try {
      await execFileAsync(bin, ['--model', model, '--output_file', outPath], {
        timeout: 15000,
        input: text,
      } as never);
      const buf = fs.readFileSync(outPath);
      return {audioBase64: buf.toString('base64'), mimeType: 'audio/wav', engineUsed: 'piper'};
    } finally {
      if (fs.existsSync(outPath)) fs.unlinkSync(outPath);
    }
  }

  if (engine === 'coqui-xtts') {
    if (!coquiConsentGranted) {
      throw new Error('Coqui XTTS voice cloning requires explicit speaker permission consent.');
    }
    const url = process.env.COQUI_TTS_URL;
    if (!url) {
      throw new Error('COQUI_TTS_URL local/remote XTTS server is not configured.');
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(`${url.replace(/\/$/, '')}/api/tts`, {
        method: 'POST',
        signal: ctrl.signal,
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({text, language: language === 'hi-IN' ? 'hi' : 'en'}),
      });
      if (!r.ok) throw new Error(`Coqui XTTS HTTP ${r.status}`);
      const buf = Buffer.from(await r.arrayBuffer());
      return {audioBase64: buf.toString('base64'), mimeType: 'audio/wav', engineUsed: 'coqui-xtts'};
    } finally {
      clearTimeout(timer);
    }
  }

  // Default ('auto'): use fast ~200ms Indian neural gTTS proxy first so turns never hang on 22s timeouts
  try {
    const fastGtts = await callGttsServer(text, language);
    return {...fastGtts, engineUsed: 'gtts-neural'};
  } catch {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('Neural TTS unavailable and GEMINI_API_KEY missing.');
    }
    const {audioAi} = getGeminiClients();
    const interaction = await withResilientRetry(
      () =>
        audioAi.interactions.create({
          model: 'gemini-3.8-flash-lite-tts',
          input: [
            {
              type: 'text',
              text,
              annotations: [
                {
                  type: 'speech_metadata',
                  style: 'Warm, calm, clear, natural Indian voice assistant',
                },
              ],
            },
          ],
          response_format: {type: 'audio'},
          generation_config: {
            speech_config: [
              {
                language: language === 'hi-IN' ? 'hi-IN' : 'en-IN',
                voice: 'Kore',
              },
            ],
          },
          store: false,
        }),
      {maxRetries: 0, timeoutMs: 5500},
    );

    const audioData = interaction.output_audio?.data;
    if (!audioData) {
      throw new Error('No audio returned from Gemini speech synthesizer.');
    }
    return {
      audioBase64: audioData,
      mimeType: 'audio/wav',
      engineUsed: 'gemini-3.8-flash-lite-tts',
    };
  }
}

export async function transcribeAudioServer(params: {
  audioBase64: string;
  mimeType: string;
  provider: SttProviderId;
  whisperModelSize?: WhisperModelSize;
  language: LanguageMode;
}): Promise<{transcript: string; providerUsed: string; fallbackNotice?: string}> {
  const {audioBase64, mimeType, provider, whisperModelSize = 'base.en', language} = params;

  if (provider === 'openai-whisper') {
    const key = process.env.OPENAI_API_KEY;
    if (!key) {
      throw new Error('OPENAI_API_KEY is missing. Select Gemini Transcribe or Browser Speech.');
    }
    const buf = Buffer.from(audioBase64, 'base64');
    const form = new FormData();
    form.append('file', new Blob([buf], {type: mimeType}), 'recording.webm');
    form.append('model', 'whisper-1');
    if (language === 'hi-IN') form.append('language', 'hi');
    const r = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {Authorization: `Bearer ${key}`},
      body: form,
    });
    if (!r.ok) throw new Error(`OpenAI Whisper HTTP ${r.status}`);
    const data = (await r.json()) as {text?: string};
    return {
      transcript: (data.text || '').trim(),
      providerUsed: 'openai-whisper-1',
    };
  }

  if (provider === 'faster-whisper') {
    const caps = await getProviderCapabilities();
    if (caps.fasterWhisperAvailable) {
      const tmpPath = path.join(os.tmpdir(), `sv-rec-${Date.now()}.webm`);
      try {
        fs.writeFileSync(tmpPath, Buffer.from(audioBase64, 'base64'));
        const scriptPath = path.resolve(process.cwd(), 'python_voice_lab', 'stt_whisper.py');
        const {stdout} = await execFileAsync(
          'python3',
          [scriptPath, '--file', tmpPath, '--model', whisperModelSize],
          {timeout: 45000},
        );
        const parsed = JSON.parse(stdout.trim()) as {transcript?: string};
        return {
          transcript: (parsed.transcript || '').trim(),
          providerUsed: `faster-whisper:${whisperModelSize}`,
        };
      } finally {
        if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      }
    }
    // Honest fallback to Gemini Transcribe if faster-whisper binary is not installed in container
    if (!process.env.GEMINI_API_KEY) {
      throw new Error(
        'Local faster-whisper package is not installed in this container and GEMINI_API_KEY is missing.',
      );
    }
  }

  if (!process.env.GEMINI_API_KEY) {
    throw new Error('Server transcription requires GEMINI_API_KEY.');
  }
  const {audioAi} = getGeminiClients();
  const interaction = await withResilientRetry(() =>
    audioAi.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        {
          type: 'audio',
          data: audioBase64,
          mime_type: mimeType,
        },
        {
          type: 'text',
          text: 'Transcribe the user speech accurately in Hindi, Hinglish, or Indian English. Return only the spoken words without commentary.',
        },
      ],
      store: false,
    }),
  );

  return {
    transcript: (interaction.output_text || '').trim(),
    providerUsed:
      provider === 'faster-whisper' ? 'gemini-3.5-transcribe (fallback)' : 'gemini-3.5-transcribe',
    fallbackNotice:
      provider === 'faster-whisper'
        ? 'Local faster-whisper package is not installed in container; fell back cleanly to gemini-3.5-transcribe.'
        : undefined,
  };
}
````

#### File: `server/toolRegistry.ts`

````ts
import type {ToolCallTrace} from '../src/types';

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, {type: string; description: string; enum?: string[]}>;
    required: string[];
  };
  timeoutMs: number;
  handler: (args: Record<string, unknown>) => Promise<Record<string, unknown>>;
}

export const MAX_TOOLS_PER_TURN = 4;

/**
 * Safe recursive-descent arithmetic expression evaluator (supports +, -, *, /, %, parentheses).
 * Never uses eval() or dynamic Function().
 */
export function evaluateSafeMathExpression(expression: string): number {
  const clean = expression.replace(/\s+/g, '');
  if (!clean || clean.length > 120 || !/^[0-9+\-*/().%]+$/.test(clean)) {
    throw new Error('Expression contains unsupported characters. Use numbers and + - * / ( ) only.');
  }

  let pos = 0;

  const parseExpression = (): number => {
    let val = parseTerm();
    while (pos < clean.length && (clean[pos] === '+' || clean[pos] === '-')) {
      const op = clean[pos++];
      const right = parseTerm();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  };

  const parseTerm = (): number => {
    let val = parseFactor();
    while (pos < clean.length && (clean[pos] === '*' || clean[pos] === '/' || clean[pos] === '%')) {
      const op = clean[pos++];
      const right = parseFactor();
      if (op === '*') val *= right;
      else if (op === '/') {
        if (right === 0) throw new Error('Division by zero.');
        val /= right;
      } else {
        if (right === 0) throw new Error('Modulo by zero.');
        val %= right;
      }
    }
    return val;
  };

  const parseFactor = (): number => {
    if (clean[pos] === '+') {
      pos++;
      return parseFactor();
    }
    if (clean[pos] === '-') {
      pos++;
      return -parseFactor();
    }
    if (clean[pos] === '(') {
      pos++;
      const inner = parseExpression();
      if (clean[pos] !== ')') throw new Error('Unmatched opening parenthesis.');
      pos++;
      return inner;
    }
    const start = pos;
    let seenDot = false;
    while (pos < clean.length && (/[0-9]/.test(clean[pos]) || (clean[pos] === '.' && !seenDot))) {
      if (clean[pos] === '.') seenDot = true;
      pos++;
    }
    if (start === pos) {
      throw new Error(`Unexpected token near index ${pos}.`);
    }
    const num = Number(clean.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error('Invalid number.');
    return num;
  };

  const result = parseExpression();
  if (pos < clean.length) {
    throw new Error(`Unexpected trailing character "${clean[pos]}".`);
  }
  return Number(result.toFixed(6));
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 6000): Promise<unknown> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {signal: ctrl.signal});
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export const SERVER_TOOLS: ToolDefinition[] = [
  {
    name: 'get_weather',
    description:
      'Look up current real-time temperature, humidity, and wind conditions for an Indian or global city.',
    parameters: {
      type: 'object',
      properties: {
        city: {
          type: 'string',
          description: 'City name such as Mumbai, Delhi, Bengaluru, Gwalior, or Jaipur.',
        },
      },
      required: ['city'],
    },
    timeoutMs: 6500,
    handler: async (args) => {
      const city = typeof args.city === 'string' ? args.city.trim() : '';
      if (!city || city.length > 80) {
        throw new Error('city must be a non-empty string under 80 characters.');
      }

      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
      const geo = (await fetchJsonWithTimeout(geoUrl, 5000)) as {
        results?: Array<{name: string; country?: string; latitude: number; longitude: number}>;
      };
      const place = geo.results?.[0];
      if (!place) {
        return {status: 'not_found', city, message: `Could not find coordinates for "${city}".`};
      }

      const wxUrl = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;
      const wx = (await fetchJsonWithTimeout(wxUrl, 5000)) as {
        current?: {
          temperature_2m?: number;
          relative_humidity_2m?: number;
          wind_speed_10m?: number;
          weather_code?: number;
        };
      };
      return {
        status: 'ok',
        city: place.name,
        country: place.country || '',
        temperatureC: wx.current?.temperature_2m,
        humidityPercent: wx.current?.relative_humidity_2m,
        windKmh: wx.current?.wind_speed_10m,
        source: 'open-meteo',
      };
    },
  },
  {
    name: 'calculator',
    description:
      'Safely compute arithmetic expressions like transaction totals, EMI sums, percentages, or fraud loss amounts.',
    parameters: {
      type: 'object',
      properties: {
        expression: {
          type: 'string',
          description: 'Arithmetic expression using digits and + - * / ( ), e.g. "45000 - 12500".',
        },
      },
      required: ['expression'],
    },
    timeoutMs: 1500,
    handler: async (args) => {
      const expr = typeof args.expression === 'string' ? args.expression.trim() : '';
      const value = evaluateSafeMathExpression(expr);
      return {status: 'ok', expression: expr, value};
    },
  },
  {
    name: 'lookup_upi_safety_protocol',
    description:
      'Retrieve deterministic India-specific fraud response guidance (1930 helpline, NCRP portal, RBI zero liability, or digital arrest verification).',
    parameters: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          description: 'Incident category keyword',
          enum: [
            'unauthorized_upi',
            'otp_pin_phishing',
            'remote_access_scam',
            'qr_collect_scam',
            'digital_arrest',
            'fake_helpline',
          ],
        },
      },
      required: ['category'],
    },
    timeoutMs: 1500,
    handler: async (args) => {
      const category = typeof args.category === 'string' ? args.category : 'unauthorized_upi';
      const protocols: Record<string, {helpline: string; portal: string; steps: string[]}> = {
        unauthorized_upi: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'Call 1930 within the first 60 minutes with the 12-digit UTR number.',
            'Report immediately to your bank fraud desk to initiate a freeze/lien request.',
            'File the formal NCRP report on cybercrime.gov.in.',
          ],
        },
        otp_pin_phishing: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'Disable UPI/cards immediately inside your official banking app.',
            'Never share any fresh OTP or reset PIN on phone calls.',
            'Report the transaction on 1930 and cybercrime.gov.in.',
          ],
        },
        remote_access_scam: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'Disconnect internet/Wi-Fi and uninstall remote-access apps like AnyDesk or TeamViewer immediately.',
            'Report any unauthorized debit to 1930 and your bank using another safe phone.',
          ],
        },
        qr_collect_scam: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'Remember UPI PIN is only for sending money, never for receiving refunds.',
            'Decline pending collect requests and report any lost amount on 1930.',
          ],
        },
        digital_arrest: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'Indian police, CBI, ED, or TRAI never conduct digital arrests over video calls or ask for money.',
            'Disconnect the video call immediately and report the caller number on 1930 or Sanchar Saathi Chakshu.',
          ],
        },
        fake_helpline: {
          helpline: '1930',
          portal: 'https://cybercrime.gov.in',
          steps: [
            'Only use verified customer care numbers from your bank card back or RBI official site.',
            'Stop communicating with the search-engine number and dial 1930 immediately.',
          ],
        },
      };

      const selected = protocols[category] ?? protocols.unauthorized_upi;
      return {status: 'ok', category, ...selected};
    },
  },
];

export function getGeminiToolDeclarations() {
  return SERVER_TOOLS.map((t) => ({
    type: 'function' as const,
    name: t.name,
    description: t.description,
    parameters: t.parameters,
  }));
}

export function getOpenAiToolDeclarations() {
  return SERVER_TOOLS.map((t) => ({
    type: 'function' as const,
    function: {
      name: t.name,
      description: t.description,
      parameters: t.parameters,
    },
  }));
}

export function listToolCatalog() {
  return SERVER_TOOLS.map((t) => ({
    name: t.name,
    description: t.description,
    parameters: t.parameters,
    timeoutMs: t.timeoutMs,
  }));
}

export async function executeServerTool(
  name: string,
  rawArgs: Record<string, unknown>,
  maxRetries = 1,
): Promise<ToolCallTrace> {
  const start = performance.now();
  const tool = SERVER_TOOLS.find((t) => t.name === name);
  if (!tool) {
    return {
      name,
      args: rawArgs,
      result: JSON.stringify({error: `Unknown tool: ${name}`}),
      durationMs: Math.round(performance.now() - start),
      status: 'error',
    };
  }

  for (const reqKey of tool.parameters.required) {
    const val = rawArgs?.[reqKey];
    if (val === undefined || val === null || String(val).trim() === '') {
      return {
        name,
        args: rawArgs,
        result: JSON.stringify({error: `Missing required argument "${reqKey}".`}),
        durationMs: Math.round(performance.now() - start),
        status: 'error',
      };
    }
  }

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const output = await Promise.race([
        tool.handler(rawArgs),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error('TOOL_TIMEOUT')), tool.timeoutMs);
        }),
      ]);
      if (timer) clearTimeout(timer);
      return {
        name,
        args: rawArgs,
        result: JSON.stringify(output),
        durationMs: Math.round(performance.now() - start),
        status: 'ok',
      };
    } catch (err) {
      if (timer) clearTimeout(timer);
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === 'TOOL_TIMEOUT') {
        return {
          name,
          args: rawArgs,
          result: JSON.stringify({error: `Tool "${name}" timed out after ${tool.timeoutMs} ms.`}),
          durationMs: Math.round(performance.now() - start),
          status: 'timeout',
        };
      }
      if (attempt < maxRetries) continue;
      return {
        name,
        args: rawArgs,
        result: JSON.stringify({error: msg}),
        durationMs: Math.round(performance.now() - start),
        status: 'error',
      };
    }
  }

  return {
    name,
    args: rawArgs,
    result: JSON.stringify({error: 'Tool execution failed'}),
    durationMs: Math.round(performance.now() - start),
    status: 'error',
  };
}
````


---

### 3. Frontend Entry, Types, Design CSS & Hooks (`src/*`, `src/hooks/*`)

#### File: `src/main.tsx`

````tsx
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
````

#### File: `src/index.css`

````css
@import "tailwindcss";

@theme {
  --font-display: "Plus Jakarta Sans", "Noto Sans Devanagari", system-ui, sans-serif;
  --font-sans: "DM Sans", "Noto Sans Devanagari", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
}

@layer base {
  html {
    font-family: var(--font-sans);
    -webkit-tap-highlight-color: transparent;
  }

  h1, h2, h3, h4 {
    font-family: var(--font-display);
  }
}

.app-canvas {
  background-color: #f3f6fb;
  background-image:
    radial-gradient(60rem 36rem at 12% -6%, rgba(37, 99, 235, 0.10), transparent 62%),
    radial-gradient(50rem 30rem at 92% 4%, rgba(14, 165, 233, 0.08), transparent 60%),
    radial-gradient(45rem 30rem at 50% 100%, rgba(15, 23, 42, 0.04), transparent 70%);
  background-attachment: fixed;
}

.glass-surface {
  background: rgba(255, 255, 255, 0.68);
  backdrop-filter: blur(22px) saturate(165%);
  -webkit-backdrop-filter: blur(22px) saturate(165%);
  box-shadow:
    inset 0 1px 0 0 rgba(255, 255, 255, 0.85),
    0 12px 32px -12px rgba(15, 23, 42, 0.08);
}

.glass-subtle {
  background: rgba(255, 255, 255, 0.52);
  backdrop-filter: blur(14px) saturate(150%);
  -webkit-backdrop-filter: blur(14px) saturate(150%);
  box-shadow: inset 0 1px 0 0 rgba(255, 255, 255, 0.72);
}

.glass-pill-bar {
  background: rgba(241, 245, 249, 0.72);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: inset 0 1px 2px rgba(15, 23, 42, 0.06);
}

@keyframes orb-breathe {
  0%, 100% {
    transform: scale(1);
    opacity: 0.9;
  }
  50% {
    transform: scale(1.055);
    opacity: 1;
  }
}

@keyframes orb-ring {
  0% {
    transform: scale(0.94);
    opacity: 0.55;
  }
  100% {
    transform: scale(1.36);
    opacity: 0;
  }
}

@keyframes wave-pulse {
  0%, 100% {
    transform: scaleY(0.35);
  }
  50% {
    transform: scaleY(1);
  }
}

.animate-orb-breathe {
  animation: orb-breathe 2.4s cubic-bezier(0.16, 1, 0.3, 1) infinite;
}

.animate-orb-ring {
  animation: orb-ring 1.9s cubic-bezier(0.16, 1, 0.3, 1) infinite;
}

.animate-wave-bar {
  transform-origin: center;
  animation: wave-pulse 0.9s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .animate-orb-breathe,
  .animate-orb-ring,
  .animate-wave-bar {
    animation: none;
  }
}
````

#### File: `src/types.ts`

````ts
export type VoiceState =
  | 'idle'
  | 'listening'
  | 'recording'
  | 'transcribing'
  | 'thinking'
  | 'speaking'
  | 'interrupted'
  | 'error';

export type LanguageMode = 'hinglish' | 'hi-IN' | 'en-IN';

export type SttProviderId = 'browser-speech' | 'gemini-transcribe' | 'openai-whisper' | 'faster-whisper';

export type WhisperModelSize = 'tiny.en' | 'base.en' | 'small.en' | 'medium';

export type LlmProviderId = 'gemini-hydrogen' | 'gemini-flash-lite' | 'openai-gpt4o-mini';

export type TtsEngineMode =
  | 'auto'
  | 'browser'
  | 'gtts'
  | 'openai-tts'
  | 'elevenlabs'
  | 'piper'
  | 'coqui-xtts';

export type FraudCategory =
  | 'none'
  | 'unauthorized_upi'
  | 'otp_pin_phishing'
  | 'remote_access_scam'
  | 'qr_collect_scam'
  | 'digital_arrest'
  | 'fake_helpline';

export type AppView = 'assistant' | 'history' | 'fraud-help' | 'studio' | 'settings' | 'safety';

export type StudioTab =
  | 'report'
  | 'rag'
  | 'tools-prompts'
  | 'normalise-g2p'
  | 'audio-dsp'
  | 'benchmarks'
  | 'theory';

export interface FraudAssessment {
  isFraud: boolean;
  category: FraudCategory;
  urgency: 'immediate' | 'advisory' | 'none';
  matchedSignals: string[];
}

export interface ToolCallTrace {
  name: string;
  args: Record<string, unknown>;
  result: string;
  durationMs: number;
  status: 'ok' | 'error' | 'timeout';
}

export interface RagCitation {
  docId: string;
  docTitle: string;
  chunkIndex: number;
  score: number;
  snippet: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  language?: LanguageMode;
  fraudCategory?: FraudCategory;
  sanitized?: boolean;
  latencyMs?: number;
  ttftMs?: number;
  ttsTtfbMs?: number;
  providerLabel?: string;
  toolTrace?: ToolCallTrace[];
  citations?: RagCitation[];
  voiceQualityNote?: string;
  error?: boolean;
}

export interface ConversationSession {
  id: string;
  title: string;
  updatedAt: number;
  language: LanguageMode;
  fraudDetected: boolean;
  summary?: string;
  messages: ChatMessage[];
}

export interface UserFact {
  id: string;
  key: string;
  value: string;
  source: 'extracted' | 'manual';
  updatedAt: number;
}

export interface ReferenceNote {
  id: string;
  title: string;
  content: string;
  pinned: boolean;
  updatedAt: number;
}

export interface RagChunk {
  id: string;
  docId: string;
  docTitle: string;
  chunkIndex: number;
  text: string;
  embedding: number[];
  embeddingSource: 'gemini' | 'local';
}

export interface RagDocument {
  id: string;
  title: string;
  sourceType: 'builtin' | 'upload' | 'paste';
  category: string;
  rawText: string;
  chunkSize: number;
  overlap: number;
  updatedAt: number;
  chunks: RagChunk[];
}

export interface AppSettings {
  language: LanguageMode;
  sttProvider: SttProviderId;
  whisperModelSize: WhisperModelSize;
  llmProvider: LlmProviderId;
  ttsMode: TtsEngineMode;
  browserVoiceName: string;
  autoSpeak: boolean;
  speechRate: number;
  speechPitch: number;
  speechVolume: number;
  temperature: number;
  maxTokens: number;
  historyWindowTurns: number;
  streamingEnabled: boolean;
  useRagGrounding: boolean;
  useToolCalling: boolean;
  coquiConsentGranted: boolean;
  customSystemPrompt: string;
  saveHistoryLocally: boolean;
  bargeInEnabled: boolean;
  voiceInterruptEnabled: boolean;
}

export type DemoBankId = 'sbi' | 'hdfc' | 'icici' | 'suraksha';

export interface DemoTransaction {
  id: string;
  merchantOrVpa: string;
  amount: number;
  timeLabel: string;
  channel: 'UPI' | 'IMPS';
  suspicious: boolean;
  status: 'COMPLETED' | 'DISPUTED';
}

export interface DemoAuditItem {
  id: string;
  label: string;
  detail: string;
  timeLabel: string;
  tone: 'neutral' | 'warning' | 'critical';
}

export interface DemoBankState {
  enabled: boolean;
  bankId: DemoBankId;
  bankName: string;
  shortCode: string;
  accountMask: string;
  accountStatus: 'ACTIVE' | 'FROZEN';
  upiStatus: 'ACTIVE' | 'BLOCKED';
  pendingFreeze: boolean;
  demoReferenceId: string | null;
  transactions: DemoTransaction[];
  auditLog: DemoAuditItem[];
}

export interface BankDirectoryEntry {
  id: string;
  name: string;
  shortCode: string;
  category: 'bank' | 'upi_app';
  tollFree: string;
  alternateNumber?: string;
  officialPortal: string;
  fraudActionNote: string;
  accentColor: string;
}

export interface IncidentBriefInput {
  category: FraudCategory;
  institutionName: string;
  approximateAmount: string;
  incidentTime: string;
  utrOrRef: string;
  screenShareUsed: boolean;
  sharedCredential: boolean;
}

export interface ProviderCapabilities {
  ok: boolean;
  geminiConfigured: boolean;
  openaiConfigured: boolean;
  elevenlabsConfigured: boolean;
  pythonAvailable: boolean;
  fasterWhisperAvailable: boolean;
  piperConfigured: boolean;
  coquiConfigured: boolean;
  gttsServerAvailable: boolean;
}

export interface LatencyMetricRecord {
  id: string;
  timestamp: number;
  sttProvider: string;
  llmProvider: string;
  ttsProvider: string;
  sttMs: number;
  llmTtftMs: number;
  llmTotalMs: number;
  ttsTtfbMs: number;
  e2eMs: number;
  wordCount: number;
}
````

#### File: `src/App.tsx`

````tsx
import {useCallback, useEffect, useRef, useState} from 'react';
import {AssistantView} from './components/AssistantView';
import {FraudGuidanceView} from './components/FraudGuidanceView';
import {HistoryView} from './components/HistoryView';
import {MobileBottomNav} from './components/MobileBottomNav';
import {SafetyHelpView} from './components/SafetyHelpView';
import {SettingsView} from './components/SettingsView';
import {StudioView} from './components/StudioView';
import {TopBar} from './components/TopBar';
import {useOnlineStatus} from './hooks/useOnlineStatus';
import {usePWAInstall} from './hooks/usePWAInstall';
import {useVoiceAgent} from './hooks/useVoiceAgent';
import {
  cancelDemoPendingFreeze,
  createInitialBankDemoState,
  executeDemoFreeze,
} from './lib/bankDemoEngine';
import {
  clearMemoryStores,
  loadReferenceNotes,
  loadUserFacts,
  saveReferenceNotes,
  saveUserFacts,
} from './lib/memoryStore';
import {fetchProviderCapabilities} from './lib/providers';
import {loadRagDocuments, saveRagDocuments} from './lib/ragEngine';
import {
  clearAllLocalData,
  clearLatencyMetrics,
  loadLatencyMetrics,
  loadSessions,
  loadSettings,
  saveLatencyMetrics,
  saveSessions,
  saveSettings,
} from './lib/storage';
import type {
  AppSettings,
  AppView,
  ChatMessage,
  ConversationSession,
  DemoBankId,
  DemoBankState,
  LanguageMode,
  LatencyMetricRecord,
  ProviderCapabilities,
  RagDocument,
  ReferenceNote,
  UserFact,
} from './types';

function makeSessionId(): string {
  return `sv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function deriveTitle(messages: ChatMessage[]): string {
  const firstUser = messages.find((m) => m.role === 'user');
  if (!firstUser) return 'New Voice Conversation';
  const clean = firstUser.text.trim();
  return clean.length > 56 ? `${clean.slice(0, 53)}…` : clean;
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('assistant');
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [sessions, setSessions] = useState<ConversationSession[]>(() => loadSessions());
  const [currentSessionId, setCurrentSessionId] = useState<string>(() => makeSessionId());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [demoBankState, setDemoBankState] = useState<DemoBankState>(() =>
    createInitialBankDemoState('sbi', true),
  );
  const [ragDocuments, setRagDocuments] = useState<RagDocument[]>(() => loadRagDocuments());
  const [userFacts, setUserFacts] = useState<UserFact[]>(() => loadUserFacts());
  const [referenceNotes, setReferenceNotes] = useState<ReferenceNote[]>(() => loadReferenceNotes());
  const [latencyRecords, setLatencyRecords] = useState<LatencyMetricRecord[]>(() =>
    loadLatencyMetrics(),
  );
  const [capabilities, setCapabilities] = useState<ProviderCapabilities>({
    ok: true,
    geminiConfigured: false,
    openaiConfigured: false,
    elevenlabsConfigured: false,
    pythonAvailable: false,
    fasterWhisperAvailable: false,
    piperConfigured: false,
    coquiConfigured: false,
    gttsServerAvailable: false,
  });
  const [geminiConfigured, setGeminiConfigured] = useState<boolean | null>(null);
  const [showIOSInstallModal, setShowIOSInstallModal] = useState(false);

  const isOnline = useOnlineStatus();
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();

  const currentSessionIdRef = useRef(currentSessionId);
  currentSessionIdRef.current = currentSessionId;

  useEffect(() => {
    void fetchProviderCapabilities().then((caps) => {
      setCapabilities(caps);
      if (caps.ok) {
        setGeminiConfigured(caps.geminiConfigured);
      }
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = {...prev, ...patch};
      saveSettings(next);
      return next;
    });
  }, []);

  // Persist current conversation into sessions list when saveHistoryLocally is enabled
  useEffect(() => {
    if (!settings.saveHistoryLocally || messages.length === 0) return;

    const fraudDetected = messages.some(
      (m) => m.fraudCategory && m.fraudCategory !== 'none',
    );
    const title = deriveTitle(messages);

    setSessions((prev) => {
      const idx = prev.findIndex((s) => s.id === currentSessionIdRef.current);
      const updatedSession: ConversationSession = {
        id: currentSessionIdRef.current,
        title,
        updatedAt: Date.now(),
        language: settings.language,
        fraudDetected,
        messages,
      };
      const next =
        idx >= 0
          ? [updatedSession, ...prev.filter((s) => s.id !== currentSessionIdRef.current)]
          : [updatedSession, ...prev];
      saveSessions(next);
      return next;
    });
  }, [messages, settings.language, settings.saveHistoryLocally]);

  const handleUpdateRagDocuments = useCallback((docs: RagDocument[]) => {
    setRagDocuments(docs);
    saveRagDocuments(docs);
  }, []);

  const handleUpdateFacts = useCallback((facts: UserFact[]) => {
    setUserFacts(facts);
    saveUserFacts(facts);
  }, []);

  const handleUpdateNotes = useCallback((notes: ReferenceNote[]) => {
    setReferenceNotes(notes);
    saveReferenceNotes(notes);
  }, []);

  const handleRecordLatency = useCallback((record: LatencyMetricRecord) => {
    setLatencyRecords((prev) => {
      const next = [record, ...prev].slice(0, 50);
      saveLatencyMetrics(next);
      return next;
    });
  }, []);

  const handleClearLatency = useCallback(() => {
    clearLatencyMetrics();
    setLatencyRecords([]);
  }, []);

  const {
    voiceState,
    interimTranscript,
    streamingAssistantText,
    errorMessage,
    sensitiveWarning,
    isMuted,
    voiceLevel,
    activeFraudAssessment,
    activeTtsSource,
    speechSupported,
    startListening,
    stopAll,
    toggleMute,
    replayLastAssistant,
    sendUserMessage,
    resetFraudBanner,
    clearError,
  } = useVoiceAgent({
    settings,
    messages,
    demoBankState,
    ragDocuments,
    userFacts,
    referenceNotes,
    onMessagesChange: setMessages,
    onDemoBankStateChange: setDemoBankState,
    onUserFactsChange: handleUpdateFacts,
    onRecordLatency: handleRecordLatency,
  });

  const handleNewConversation = useCallback(() => {
    stopAll();
    resetFraudBanner();
    setCurrentSessionId(makeSessionId());
    setMessages([]);
  }, [resetFraudBanner, stopAll]);

  const handleResumeSession = useCallback(
    (session: ConversationSession) => {
      stopAll();
      resetFraudBanner();
      setCurrentSessionId(session.id);
      setMessages(session.messages);
      setActiveView('assistant');
    },
    [resetFraudBanner, stopAll],
  );

  const handleDeleteSession = useCallback((id: string) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      saveSessions(next);
      return next;
    });
    if (currentSessionIdRef.current === id) {
      setCurrentSessionId(makeSessionId());
      setMessages([]);
    }
  }, []);

  const handleClearAllHistory = useCallback(() => {
    clearAllLocalData();
    clearMemoryStores();
    setSessions([]);
    setUserFacts([]);
    setLatencyRecords([]);
    setCurrentSessionId(makeSessionId());
    setMessages([]);
  }, []);

  const handleInstallClick = useCallback(() => {
    if (isIOS) {
      setShowIOSInstallModal(true);
    } else {
      void install();
    }
  }, [install, isIOS]);

  const handleLanguageChange = useCallback(
    (lang: LanguageMode) => {
      updateSettings({language: lang});
    },
    [updateSettings],
  );

  const handleSelectDemoBank = useCallback((bankId: DemoBankId) => {
    setDemoBankState((prev) => createInitialBankDemoState(bankId, prev.enabled));
  }, []);

  const handleToggleDemoEnabled = useCallback(() => {
    setDemoBankState((prev) => ({
      ...prev,
      enabled: !prev.enabled,
      pendingFreeze: false,
    }));
  }, []);

  const handleConfirmDemoFreeze = useCallback(() => {
    setDemoBankState((prev) => executeDemoFreeze(prev));
  }, []);

  const handleCancelDemoFreeze = useCallback(() => {
    setDemoBankState((prev) => cancelDemoPendingFreeze(prev));
  }, []);

  const handleResetDemoBank = useCallback(() => {
    setDemoBankState((prev) => createInitialBankDemoState(prev.bankId, true));
  }, []);

  return (
    <div className="min-h-screen app-canvas text-slate-900 flex flex-col">
      <TopBar
        activeView={activeView}
        onNavigate={setActiveView}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        onInstallClick={handleInstallClick}
      />

      <main className="flex-1">
        {activeView === 'assistant' && (
          <AssistantView
            messages={messages}
            language={settings.language}
            voiceState={voiceState}
            interimTranscript={interimTranscript}
            streamingAssistantText={streamingAssistantText}
            errorMessage={errorMessage}
            sensitiveWarning={sensitiveWarning}
            isMuted={isMuted}
            voiceLevel={voiceLevel}
            bargeInEnabled={settings.bargeInEnabled}
            voiceInterruptEnabled={settings.voiceInterruptEnabled}
            speechSupported={speechSupported}
            activeTtsSource={activeTtsSource}
            activeFraudAssessment={activeFraudAssessment}
            demoBankState={demoBankState}
            isOnline={isOnline}
            geminiConfigured={geminiConfigured}
            onLanguageChange={handleLanguageChange}
            onOrbPress={startListening}
            onStopAll={stopAll}
            onToggleMute={toggleMute}
            onReplay={replayLastAssistant}
            onSendMessage={(txt) => void sendUserMessage(txt)}
            onNewConversation={handleNewConversation}
            onOpenFraudGuidance={() => setActiveView('fraud-help')}
            onDismissError={clearError}
            onSelectDemoBank={handleSelectDemoBank}
            onToggleDemoEnabled={handleToggleDemoEnabled}
            onConfirmDemoFreeze={handleConfirmDemoFreeze}
            onCancelDemoFreeze={handleCancelDemoFreeze}
            onResetDemoBank={handleResetDemoBank}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            sessions={sessions}
            activeMessages={messages}
            historyWindowTurns={settings.historyWindowTurns}
            userFacts={userFacts}
            referenceNotes={referenceNotes}
            saveHistoryLocally={settings.saveHistoryLocally}
            onResumeSession={handleResumeSession}
            onDeleteSession={handleDeleteSession}
            onClearAll={handleClearAllHistory}
            onUpdateFacts={handleUpdateFacts}
            onUpdateNotes={handleUpdateNotes}
            onGoToAssistant={() => setActiveView('assistant')}
          />
        )}

        {activeView === 'fraud-help' && (
          <FraudGuidanceView
            language={settings.language}
            initialCategory={activeFraudAssessment.category}
            onStartVoice={() => setActiveView('assistant')}
          />
        )}

        {activeView === 'studio' && (
          <StudioView
            settings={settings}
            ragDocuments={ragDocuments}
            onUpdateRagDocuments={handleUpdateRagDocuments}
            latencyRecords={latencyRecords}
            onClearLatency={handleClearLatency}
          />
        )}

        {activeView === 'safety' && (
          <SafetyHelpView onStartVoice={() => setActiveView('assistant')} />
        )}

        {activeView === 'settings' && (
          <SettingsView
            settings={settings}
            capabilities={capabilities}
            onUpdateSettings={updateSettings}
            onClearLocalData={handleClearAllHistory}
            isInstallable={isInstallable}
            isInstalled={isInstalled}
            isIOS={isIOS}
            onInstallClick={handleInstallClick}
            savedCount={sessions.length}
          />
        )}
      </main>

      <MobileBottomNav activeView={activeView} onNavigate={setActiveView} />

      {/* iOS Safari Install Instructions Dialog */}
      {showIOSInstallModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-sm rounded-3xl border border-white/80 glass-surface p-6 shadow-xl">
            <h2 id="ios-install-title" className="font-display text-lg font-semibold text-slate-900">
              Install SurakshaVoice on iOS
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Tap the Share icon in Safari’s toolbar, then scroll down and choose Add to Home Screen for instant full-screen voice access.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSInstallModal(false)}
              className="mt-5 min-h-[44px] w-full rounded-xl bg-slate-900 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
````

#### File: `src/hooks/useVoiceAgent.ts`

````ts
import {useCallback, useEffect, useRef, useState} from 'react';
import {arrayBufferToBase64Chunked} from '../lib/audioDsp';
import {processBankDemoTurn} from '../lib/bankDemoEngine';
import {assessFraudIntent} from '../lib/fraudWorkflow';
import {
  buildMemoryContextString,
  extractUserFactsFromTurn,
  get_history_window,
  summarizeOverflowTurns,
} from '../lib/memoryStore';
import {
  call_llm,
  call_llm_stream,
  selectBrowserVoice,
  transcribeAudioClip,
} from '../lib/providers';
import {
  buildRagPromptContext,
  searchAndRerankRag,
  toRagCitations,
} from '../lib/ragEngine';
import {transitionVoiceState, type VoiceEvent} from '../lib/voiceStateMachine';
import {
  computeRmsEnergy,
  detectSensitiveInput,
  normalizeIndianSpeechText,
  shouldTriggerVoiceBargeIn,
  splitForSpeechChunks,
  voice_analysis,
  word_count,
} from '../lib/voiceUtils';
import type {
  AppSettings,
  ChatMessage,
  DemoBankState,
  FraudAssessment,
  LanguageMode,
  LatencyMetricRecord,
  RagCitation,
  RagDocument,
  ReferenceNote,
  UserFact,
  VoiceState,
} from '../types';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface UseVoiceAgentOptions {
  settings: AppSettings;
  messages: ChatMessage[];
  demoBankState?: DemoBankState;
  ragDocuments: RagDocument[];
  userFacts: UserFact[];
  referenceNotes: ReferenceNote[];
  onMessagesChange: (updater: (prev: ChatMessage[]) => ChatMessage[]) => void;
  onDemoBankStateChange?: (next: DemoBankState) => void;
  onUserFactsChange?: (facts: UserFact[]) => void;
  onRecordLatency?: (record: LatencyMetricRecord) => void;
}

function getSpeechRecognitionConstructor(): (new () => SpeechRecognitionInstanceLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstanceLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstanceLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function hasMediaRecorderSupport(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'
  );
}

/**
 * Unlock HTML5 Audio / WebAudio synchronously inside a tap gesture so mobile Chrome
 * allows TTS playback after an async LLM round-trip.
 */
function unlockAudioPlayback(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      const buffer = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(ctx.destination);
      src.start(0);
      setTimeout(() => {
        void ctx.close().catch(() => {});
      }, 150);
    }
  } catch {
    // Ignore unlock failure
  }
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.resume?.();
    }
  } catch {
    // Ignore
  }
}

export function useVoiceAgent({
  settings,
  messages,
  demoBankState,
  ragDocuments,
  userFacts,
  referenceNotes,
  onMessagesChange,
  onDemoBankStateChange,
  onUserFactsChange,
  onRecordLatency,
}: UseVoiceAgentOptions) {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [streamingAssistantText, setStreamingAssistantText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sensitiveWarning, setSensitiveWarning] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [voiceLevel, setVoiceLevel] = useState(0);
  const [activeFraudAssessment, setActiveFraudAssessment] = useState<FraudAssessment>({
    isFraud: false,
    category: 'none',
    urgency: 'none',
    matchedSignals: [],
  });
  const [activeTtsSource, setActiveTtsSource] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [micMode, setMicMode] = useState<'browser-asr' | 'audio-recorder'>('browser-asr');

  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const speechTokenRef = useRef(0);
  const sttStartTimeRef = useRef<number>(0);

  const messagesRef = useRef(messages);
  const settingsRef = useRef(settings);
  const demoBankRef = useRef(demoBankState);
  const ragDocsRef = useRef(ragDocuments);
  const factsRef = useRef(userFacts);
  const notesRef = useRef(referenceNotes);
  const isMutedRef = useRef(isMuted);
  const voiceStateRef = useRef(voiceState);
  const startListeningRef = useRef<(() => void) | null>(null);
  const stopMonitorRef = useRef<(() => void) | null>(null);

  messagesRef.current = messages;
  settingsRef.current = settings;
  demoBankRef.current = demoBankState;
  ragDocsRef.current = ragDocuments;
  factsRef.current = userFacts;
  notesRef.current = referenceNotes;
  isMutedRef.current = isMuted;
  voiceStateRef.current = voiceState;

  const dispatchState = useCallback((event: VoiceEvent) => {
    setVoiceState((curr) => {
      const next = transitionVoiceState(curr, event);
      voiceStateRef.current = next;
      return next;
    });
  }, []);

  useEffect(() => {
    const hasAsr = Boolean(getSpeechRecognitionConstructor());
    const hasMediaRecorder = hasMediaRecorderSupport();

    if (hasAsr) {
      setMicMode('browser-asr');
      setSpeechSupported(true);
    } else if (hasMediaRecorder) {
      setMicMode('audio-recorder');
      setSpeechSupported(true);
    } else {
      setSpeechSupported(false);
    }
  }, []);

  const stopSpeechOutput = useCallback(() => {
    speechTokenRef.current += 1;
    stopMonitorRef.current?.();
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.src = '';
      audioElRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setActiveTtsSource(null);
    setVoiceLevel(0);
  }, []);

  const stopListeningHardware = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch {
        // Ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore
      }
    }
    mediaRecorderRef.current = null;
    if (audioStreamRef.current) {
      audioStreamRef.current.getTracks().forEach((t) => t.stop());
      audioStreamRef.current = null;
    }
  }, []);

  const stopAll = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    stopListeningHardware();
    stopSpeechOutput();
    setInterimTranscript('');
    setStreamingAssistantText('');
    setVoiceLevel(0);
    dispatchState('RESET');
  }, [dispatchState, stopListeningHardware, stopSpeechOutput]);

  useEffect(() => {
    return () => {
      stopAll();
    };
  }, [stopAll]);

  // Hands-free Speak-to-Interrupt (Voice Barge-in) VAD monitor while speaking
  useEffect(() => {
    if (voiceState !== 'speaking' || !settings.voiceInterruptEnabled || isMuted) {
      stopMonitorRef.current?.();
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      return;
    }

    let cancelled = false;
    let monitorStream: MediaStream | null = null;
    let audioCtx: AudioContext | null = null;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    const cleanup = () => {
      cancelled = true;
      if (pollTimer) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
      if (monitorStream) {
        monitorStream.getTracks().forEach((t) => t.stop());
        monitorStream = null;
      }
      if (audioCtx && audioCtx.state !== 'closed') {
        void audioCtx.close().catch(() => {});
        audioCtx = null;
      }
      setVoiceLevel(0);
    };

    stopMonitorRef.current = cleanup;

    void navigator.mediaDevices
      .getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      })
      .then((stream) => {
        if (cancelled || voiceStateRef.current !== 'speaking') {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        monitorStream = stream;
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
        if (!AudioCtx) return;

        audioCtx = new AudioCtx();
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 512;
        source.connect(analyser);

        const buffer = new Uint8Array(analyser.fftSize);
        const startedAt = performance.now();
        let hits = 0;

        pollTimer = setInterval(() => {
          if (cancelled || voiceStateRef.current !== 'speaking') return;
          analyser.getByteTimeDomainData(buffer);
          const rms = computeRmsEnergy(buffer);
          setVoiceLevel(Math.min(1, rms * 5));

          const check = shouldTriggerVoiceBargeIn(rms, performance.now() - startedAt, hits);
          hits = check.nextHits;

          if (check.triggered) {
            cleanup();
            if (abortControllerRef.current) {
              abortControllerRef.current.abort();
              abortControllerRef.current = null;
            }
            stopSpeechOutput();
            dispatchState('BARGE_IN');
            setInterimTranscript('Interrupted — listening…');
            setTimeout(() => {
              startListeningRef.current?.();
            }, 45);
          }
        }, 65);
      })
      .catch(() => {
        // Silent fallback if mic permission is not active
      });

    return () => {
      if (stopMonitorRef.current === cleanup) {
        stopMonitorRef.current = null;
      }
      cleanup();
    };
  }, [dispatchState, isMuted, settings.voiceInterruptEnabled, stopSpeechOutput, voiceState]);

  const speakSingleChunk = useCallback(
    async (
      chunkText: string,
      token: number,
      activeSettings: AppSettings,
    ): Promise<{ttfbMs: number; engineUsed: string}> => {
      const start = performance.now();
      const speakable = normalizeIndianSpeechText(chunkText);
      if (!speakable || speechTokenRef.current !== token || isMutedRef.current) {
        return {ttfbMs: 0, engineUsed: 'skipped'};
      }

      const tryServer =
        activeSettings.ttsMode !== 'browser' &&
        (typeof navigator === 'undefined' || navigator.onLine) &&
        speakable.length <= 700;

      if (tryServer) {
        const ttsAbort = new AbortController();
        const fetchTimeout = setTimeout(() => ttsAbort.abort(), 3500);
        try {
          setActiveTtsSource(activeSettings.ttsMode === 'auto' ? 'neural' : activeSettings.ttsMode);
          const res = await fetch('/api/tts', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
              text: speakable,
              language: activeSettings.language,
              engine: activeSettings.ttsMode,
              coquiConsentGranted: activeSettings.coquiConsentGranted,
            }),
            signal: ttsAbort.signal,
          });
          clearTimeout(fetchTimeout);

          if (speechTokenRef.current !== token || isMutedRef.current) {
            return {ttfbMs: 0, engineUsed: 'cancelled'};
          }
          if (res.ok) {
            const data = (await res.json()) as {
              audioBase64?: string;
              mimeType?: string;
              engineUsed?: string;
            };
            if (data.audioBase64) {
              const ttfbMs = Math.round(performance.now() - start);
              dispatchState('FIRST_AUDIO_BYTE');
              const audioUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
              const audio = new Audio(audioUrl);
              audio.playbackRate = activeSettings.speechRate;
              audio.volume = activeSettings.speechVolume;
              audioElRef.current = audio;

              const played = await new Promise<boolean>((resolve) => {
                let settled = false;
                let startedPlaying = false;
                const finish = (ok: boolean) => {
                  if (settled) return;
                  settled = true;
                  clearTimeout(startGuard);
                  clearTimeout(maxPlayGuard);
                  resolve(ok);
                };

                // Guard against mobile autoplay stalls or silent hangs
                const startGuard = setTimeout(() => {
                  if (!startedPlaying) {
                    try {
                      audio.pause();
                    } catch {
                      // Ignore
                    }
                    finish(false);
                  }
                }, 2000);

                const maxPlayGuard = setTimeout(
                  () => finish(true),
                  Math.max(8000, speakable.length * 140),
                );

                audio.onplaying = () => {
                  startedPlaying = true;
                  clearTimeout(startGuard);
                };
                audio.onended = () => finish(true);
                audio.onerror = () => finish(false);
                audio.play().catch(() => finish(false));
              });

              if (speechTokenRef.current === token) {
                audioElRef.current = null;
              }
              if (played) {
                return {ttfbMs, engineUsed: data.engineUsed || activeSettings.ttsMode};
              }
              // Autoplay blocked or errored -> fall through to device SpeechSynthesis cleanly
            }
          }
        } catch {
          clearTimeout(fetchTimeout);
          // Smooth device fallback below
        }
      }

      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return {ttfbMs: 0, engineUsed: 'unavailable'};
      }

      const pieces = splitForSpeechChunks(speakable, 175);
      setActiveTtsSource('device');
      dispatchState('FIRST_AUDIO_BYTE');
      let ttfbMs = 0;

      for (const piece of pieces) {
        if (speechTokenRef.current !== token || isMutedRef.current) {
          window.speechSynthesis.cancel();
          return {ttfbMs, engineUsed: 'browser'};
        }
        await new Promise<void>((resolve) => {
          let settled = false;
          const finish = () => {
            if (settled) return;
            settled = true;
            clearTimeout(safetyTimer);
            resolve();
          };
          const safetyTimer = setTimeout(finish, Math.max(4000, piece.length * 110));
          const utterance = new SpeechSynthesisUtterance(piece);
          const voices = window.speechSynthesis.getVoices();
          const voice = selectBrowserVoice(
            voices,
            activeSettings.language,
            activeSettings.browserVoiceName,
          );
          if (voice) utterance.voice = voice;
          utterance.lang = voice?.lang || (activeSettings.language === 'hi-IN' ? 'hi-IN' : 'en-IN');
          utterance.rate = activeSettings.speechRate;
          utterance.pitch = activeSettings.speechPitch;
          utterance.volume = activeSettings.speechVolume;
          utterance.onstart = () => {
            if (ttfbMs === 0) ttfbMs = Math.round(performance.now() - start);
          };
          utterance.onend = finish;
          utterance.onerror = finish;
          try {
            window.speechSynthesis.speak(utterance);
          } catch {
            finish();
          }
        });
      }

      return {
        ttfbMs: ttfbMs || Math.round(performance.now() - start),
        engineUsed: 'browser-speech',
      };
    },
    [dispatchState],
  );

  const speakFullText = useCallback(
    async (rawText: string, langOverride?: LanguageMode) => {
      if (!rawText.trim() || isMutedRef.current) {
        dispatchState('PLAYBACK_COMPLETE');
        return {ttfbMs: 0, engineUsed: 'muted'};
      }
      stopSpeechOutput();
      const token = ++speechTokenRef.current;
      const activeSettings = langOverride
        ? {...settingsRef.current, language: langOverride}
        : settingsRef.current;

      dispatchState('FIRST_AUDIO_BYTE');
      const res = await speakSingleChunk(rawText, token, activeSettings);
      if (speechTokenRef.current === token) {
        setActiveTtsSource(null);
        dispatchState('PLAYBACK_COMPLETE');
      }
      return res;
    },
    [dispatchState, speakSingleChunk, stopSpeechOutput],
  );

  const sendUserMessage = useCallback(
    async (rawInput: string, measuredSttMs = 0) => {
      const trimmed = rawInput.trim();
      if (!trimmed) return;

      unlockAudioPlayback();

      const turnStart = performance.now();
      setErrorMessage(null);
      setInterimTranscript('');
      setStreamingAssistantText('');

      const safetyCheck = detectSensitiveInput(trimmed);
      setSensitiveWarning(safetyCheck.hasSensitive ? safetyCheck.warning : null);
      const safeText = safetyCheck.redactedText;
      const fraudAssessment = assessFraudIntent(safeText);

      // Extract long-term Tier 3 User Facts automatically
      const nextFacts = extractUserFactsFromTurn(safeText, factsRef.current);
      if (nextFacts.length !== factsRef.current.length || nextFacts.some((f, i) => f.value !== factsRef.current[i]?.value)) {
        factsRef.current = nextFacts;
        onUserFactsChange?.(nextFacts);
      }

      // Deterministic simulated Indian bank workflow
      let bankDemoContext: string | undefined;
      if (demoBankRef.current) {
        const demoOutcome = processBankDemoTurn(demoBankRef.current, safeText);
        if (demoOutcome.nextState !== demoBankRef.current) {
          demoBankRef.current = demoOutcome.nextState;
          onDemoBankStateChange?.(demoOutcome.nextState);
        }
        if (demoOutcome.demoContextNote) bankDemoContext = demoOutcome.demoContextNote;
        if (
          (demoOutcome.actionTaken === 'pending_confirmation' || demoOutcome.actionTaken === 'frozen') &&
          !fraudAssessment.isFraud
        ) {
          setActiveFraudAssessment({
            isFraud: true,
            category: 'unauthorized_upi',
            urgency: 'immediate',
            matchedSignals: ['bank-demo'],
          });
        }
      }

      if (fraudAssessment.isFraud) {
        setActiveFraudAssessment(fraudAssessment);
      }

      const userMessage: ChatMessage = {
        id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'user',
        text: safeText,
        timestamp: Date.now(),
        language: settingsRef.current.language,
        fraudCategory: fraudAssessment.category,
        sanitized: safetyCheck.hasSensitive,
      };

      const priorMessages = messagesRef.current;
      onMessagesChange((prev) => [...prev, userMessage]);

      dispatchState('TRANSCRIPT_READY');
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;
      const turnWatchdog = setTimeout(() => controller.abort(), 20000);

      const activeSettings = settingsRef.current;

      try {
        // 4-Tier Memory assembly
        const windowRes = get_history_window(
          priorMessages,
          activeSettings.historyWindowTurns,
          activeSettings.historyWindowTurns > 0,
        );
        const overflowSummary = summarizeOverflowTurns(windowRes.overflowMessages);
        const memoryContext = buildMemoryContextString({
          summary: overflowSummary,
          facts: factsRef.current,
          notes: notesRef.current,
        });

        // 10-Step RAG Retrieval
        let ragContext = '';
        let citations: RagCitation[] = [];
        if (activeSettings.useRagGrounding && ragDocsRef.current.length > 0) {
          const hits = await searchAndRerankRag(safeText, ragDocsRef.current, 3);
          if (hits.length > 0) {
            ragContext = buildRagPromptContext(hits);
            citations = toRagCitations(hits);
          }
        }

        const llmParams = {
          message: safeText,
          history: windowRes.windowMessages,
          language: activeSettings.language,
          llmProvider: activeSettings.llmProvider,
          temperature: activeSettings.temperature,
          maxTokens: activeSettings.maxTokens,
          systemPrompt: activeSettings.customSystemPrompt.trim() || undefined,
          memoryContext: memoryContext || undefined,
          ragContext: ragContext || undefined,
          useTools: activeSettings.useToolCalling,
          fraudContext: {
            isFraud: fraudAssessment.isFraud,
            category: fraudAssessment.category,
          },
          bankDemoContext,
        };

        let reply = '';
        let ttftMs = 0;
        let llmTotalMs = 0;
        let providerLabel: string = activeSettings.llmProvider;
        let toolTrace = [] as NonNullable<ChatMessage['toolTrace']>;
        let ttsTtfbMs = 0;
        let ttsEngineUsed = 'none';

        if (activeSettings.streamingEnabled) {
          stopSpeechOutput();
          const token = ++speechTokenRef.current;
          const queuedSentences: string[] = [];
          let sentenceCursor = 0;
          let playbackChain = Promise.resolve();

          const enqueueSentence = (sentence: string) => {
            const clean = sentence.trim();
            if (!clean || !activeSettings.autoSpeak || isMutedRef.current) return;
            queuedSentences.push(clean);
            playbackChain = playbackChain
              .then(async () => {
                if (speechTokenRef.current !== token || isMutedRef.current) return;
                const res = await speakSingleChunk(clean, token, activeSettings);
                if (ttsTtfbMs === 0 && res.ttfbMs > 0) {
                  ttsTtfbMs = res.ttfbMs;
                }
                ttsEngineUsed = res.engineUsed;
              })
              .catch(() => {
                // Never stall the turn if a chunk fails
              });
          };

          const streamResult = await call_llm_stream(
            llmParams,
            (partialText) => {
              setStreamingAssistantText(partialText);
              const unseen = partialText.slice(sentenceCursor);
              const boundaryMatch = unseen.match(/^([\s\S]*?[.!?।])(?:\s+|$)/);
              if (boundaryMatch?.[1]) {
                enqueueSentence(boundaryMatch[1]);
                sentenceCursor += boundaryMatch[0].length;
              }
            },
            controller.signal,
          );

          reply = streamResult.reply;
          ttftMs = streamResult.ttftMs;
          llmTotalMs = streamResult.latencyMs;
          providerLabel = streamResult.providerLabel;
          toolTrace = streamResult.toolTrace;

          const remainder = reply.slice(sentenceCursor).trim();
          if (remainder) {
            enqueueSentence(remainder);
          }

          const quality = voice_analysis(reply);
          const assistantMessage: ChatMessage = {
            id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            role: 'assistant',
            text: reply,
            timestamp: Date.now(),
            language: activeSettings.language,
            fraudCategory: fraudAssessment.isFraud ? fraudAssessment.category : 'none',
            latencyMs: llmTotalMs,
            ttftMs,
            ttsTtfbMs: ttsTtfbMs || undefined,
            providerLabel,
            toolTrace: toolTrace.length > 0 ? toolTrace : undefined,
            citations: citations.length > 0 ? citations : undefined,
            voiceQualityNote: quality.summary,
          };

          setStreamingAssistantText('');
          onMessagesChange((prev) => [...prev, assistantMessage]);

          // Immediately exit 'thinking' as soon as the reply is committed
          if (activeSettings.autoSpeak && !isMutedRef.current) {
            dispatchState('FIRST_AUDIO_BYTE');
            await playbackChain;
            if (speechTokenRef.current === token) {
              setActiveTtsSource(null);
              dispatchState('PLAYBACK_COMPLETE');
            }
          } else {
            dispatchState('PLAYBACK_COMPLETE');
          }
        } else {
          const result = await call_llm(llmParams, controller.signal);
          reply = result.reply;
          ttftMs = result.ttftMs;
          llmTotalMs = result.latencyMs;
          providerLabel = result.providerLabel;
          toolTrace = result.toolTrace;

          const quality = voice_analysis(reply);
          const assistantMessage: ChatMessage = {
            id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            role: 'assistant',
            text: reply,
            timestamp: Date.now(),
            language: activeSettings.language,
            fraudCategory: fraudAssessment.isFraud ? fraudAssessment.category : 'none',
            latencyMs: llmTotalMs,
            ttftMs,
            providerLabel,
            toolTrace: toolTrace.length > 0 ? toolTrace : undefined,
            citations: citations.length > 0 ? citations : undefined,
            voiceQualityNote: quality.summary,
          };

          onMessagesChange((prev) => [...prev, assistantMessage]);

          // Immediately exit 'thinking' as soon as the reply is committed
          if (activeSettings.autoSpeak && !isMutedRef.current) {
            dispatchState('FIRST_AUDIO_BYTE');
            const ttsRes = await speakFullText(reply, activeSettings.language);
            ttsTtfbMs = ttsRes.ttfbMs;
            ttsEngineUsed = ttsRes.engineUsed;
          } else {
            dispatchState('PLAYBACK_COMPLETE');
          }
        }

        const e2eMs = Math.round(performance.now() - turnStart + measuredSttMs);
        onRecordLatency?.({
          id: `lat-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          timestamp: Date.now(),
          sttProvider: measuredSttMs > 0 ? activeSettings.sttProvider : 'typed-input',
          llmProvider: providerLabel,
          ttsProvider: ttsEngineUsed,
          sttMs: measuredSttMs,
          llmTtftMs: ttftMs,
          llmTotalMs,
          ttsTtfbMs,
          e2eMs,
          wordCount: word_count(reply),
        });
      } catch (err) {
        setStreamingAssistantText('');
        if ((err as Error)?.name === 'AbortError') {
          setErrorMessage('Response took too long and was reset. Please try again.');
          dispatchState('RESET');
          return;
        }
        const msg = err instanceof Error ? err.message : 'Something went wrong reaching the assistant.';
        setErrorMessage(msg);
        const errorMsg: ChatMessage = {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: msg,
          timestamp: Date.now(),
          error: true,
        };
        onMessagesChange((prev) => [...prev, errorMsg]);
        dispatchState('FAIL');
      } finally {
        clearTimeout(turnWatchdog);
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        // Hard invariant: never leak a stuck thinking/transcribing state
        if (voiceStateRef.current === 'thinking' || voiceStateRef.current === 'transcribing') {
          dispatchState('PLAYBACK_COMPLETE');
        }
      }
    },
    [
      dispatchState,
      onDemoBankStateChange,
      onMessagesChange,
      onRecordLatency,
      onUserFactsChange,
      speakFullText,
      speakSingleChunk,
      stopSpeechOutput,
    ],
  );

  const startMediaRecorderCapture = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({audio: true});
      audioStreamRef.current = stream;
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const recorder = new MediaRecorder(stream, {mimeType});
      mediaRecorderRef.current = recorder;
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      sttStartTimeRef.current = performance.now();

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        audioStreamRef.current = null;
        mediaRecorderRef.current = null;

        if (!chunks.length) {
          dispatchState('RESET');
          return;
        }

        const blob = new Blob(chunks, {type: mimeType});
        const buffer = await blob.arrayBuffer();
        const base64 = arrayBufferToBase64Chunked(buffer);

        dispatchState('SPEECH_ENDED');
        setInterimTranscript('Transcribing audio clip…');

        try {
          const activeSettings = settingsRef.current;
          const sttProvider =
            activeSettings.sttProvider === 'browser-speech'
              ? 'gemini-transcribe'
              : activeSettings.sttProvider;

          const res = await transcribeAudioClip({
            audioBase64: base64,
            mimeType,
            provider: sttProvider,
            whisperModelSize: activeSettings.whisperModelSize,
            language: activeSettings.language,
          });
          if (res.fallbackNotice) {
            setErrorMessage(res.fallbackNotice);
          }
          if (!res.transcript) {
            setErrorMessage('Could not catch speech in audio clip. Please try again or type below.');
            setInterimTranscript('');
            dispatchState('FAIL');
            return;
          }
          const sttMs = Math.round(performance.now() - sttStartTimeRef.current);
          await sendUserMessage(res.transcript, sttMs);
        } catch (err) {
          setErrorMessage(err instanceof Error ? err.message : 'Unable to transcribe audio.');
          setInterimTranscript('');
          dispatchState('FAIL');
        }
      };

      dispatchState('START_RECORDING');
      setInterimTranscript('Recording audio… tap orb again when done speaking.');
      recorder.start();
    } catch {
      setErrorMessage('Microphone permission denied or unavailable. Type your question below.');
      dispatchState('FAIL');
    }
  }, [dispatchState, sendUserMessage]);

  const startListening = useCallback(() => {
    setErrorMessage(null);
    unlockAudioPlayback();

    if (voiceStateRef.current === 'speaking') {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      stopSpeechOutput();
      dispatchState('BARGE_IN');
      if (!settingsRef.current.bargeInEnabled && !settingsRef.current.voiceInterruptEnabled) {
        dispatchState('RESET');
        return;
      }
    }

    if (voiceStateRef.current === 'listening' || voiceStateRef.current === 'recording') {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          stopListeningHardware();
          dispatchState('RESET');
        }
      } else if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      return;
    }

    if (voiceStateRef.current === 'transcribing' || voiceStateRef.current === 'thinking') {
      return;
    }

    const activeSettings = settingsRef.current;
    const RecognitionCtor = getSpeechRecognitionConstructor();
    const wantsMediaRecorder = activeSettings.sttProvider !== 'browser-speech';

    if (wantsMediaRecorder || !RecognitionCtor) {
      if (micMode === 'audio-recorder' || hasMediaRecorderSupport()) {
        void startMediaRecorderCapture();
      } else {
        setErrorMessage('Voice capture is unavailable in this browser. Type your message below.');
        dispatchState('FAIL');
      }
      return;
    }

    try {
      const recognition = new RecognitionCtor();
      recognitionRef.current = recognition;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;
      recognition.lang = activeSettings.language === 'en-IN' ? 'en-IN' : 'hi-IN';

      let finalTranscript = '';
      let latestInterim = '';
      let switchedToRecorder = false;
      sttStartTimeRef.current = performance.now();

      recognition.onstart = () => {
        dispatchState('START_LISTENING');
        setInterimTranscript('');
      };

      recognition.onresult = (event) => {
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const text = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalTranscript += (finalTranscript ? ' ' : '') + text;
          } else {
            interim += text;
          }
        }
        latestInterim = interim.trim();
        setInterimTranscript((finalTranscript + (latestInterim ? ' ' + latestInterim : '')).trim());
      };

      recognition.onerror = (event) => {
        recognitionRef.current = null;
        if (event.error === 'aborted') {
          dispatchState('RESET');
          return;
        }
        // In mobile preview iframes, Web Speech often fires service-not-allowed/network.
        // Automatically switch to MediaRecorder -> /api/transcribe when supported.
        if (
          (event.error === 'network' ||
            event.error === 'service-not-allowed' ||
            event.error === 'language-not-supported') &&
          hasMediaRecorderSupport()
        ) {
          switchedToRecorder = true;
          setMicMode('audio-recorder');
          setInterimTranscript('');
          void startMediaRecorderCapture();
          return;
        }
        if (event.error === 'no-speech') {
          setErrorMessage('No speech heard. Tap the orb and speak clearly, or type below.');
        } else if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setErrorMessage('Microphone access is blocked in this preview frame. Tap Type below or open in a standalone tab.');
        } else {
          setErrorMessage(`Voice recognition error (${event.error}). Use the text box below.`);
        }
        setInterimTranscript('');
        dispatchState('FAIL');
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        if (switchedToRecorder) return;
        const combined = (finalTranscript || latestInterim).trim();
        if (combined) {
          const sttMs = Math.round(performance.now() - sttStartTimeRef.current);
          void sendUserMessage(combined, sttMs);
        } else {
          if (voiceStateRef.current === 'listening') {
            dispatchState('RESET');
          }
          setInterimTranscript('');
        }
      };

      recognition.start();
    } catch {
      if (hasMediaRecorderSupport()) {
        void startMediaRecorderCapture();
      } else {
        setErrorMessage('Microphone unavailable. Please type your message below.');
        dispatchState('FAIL');
      }
    }
  }, [dispatchState, micMode, sendUserMessage, startMediaRecorderCapture, stopListeningHardware, stopSpeechOutput]);

  startListeningRef.current = startListening;

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (next) {
        stopSpeechOutput();
        if (voiceStateRef.current === 'speaking') {
          dispatchState('PLAYBACK_COMPLETE');
        }
      }
      return next;
    });
  }, [dispatchState, stopSpeechOutput]);

  const replayLastAssistant = useCallback(
    (specificText?: string) => {
      unlockAudioPlayback();
      if (isMutedRef.current) {
        setIsMuted(false);
        isMutedRef.current = false;
      }
      if (specificText) {
        void speakFullText(specificText);
        return;
      }
      const lastAssistant = [...messagesRef.current].reverse().find((m) => m.role === 'assistant' && !m.error);
      if (lastAssistant) {
        void speakFullText(lastAssistant.text, lastAssistant.language);
      }
    },
    [speakFullText],
  );

  const resetFraudBanner = useCallback(() => {
    setActiveFraudAssessment({
      isFraud: false,
      category: 'none',
      urgency: 'none',
      matchedSignals: [],
    });
    setSensitiveWarning(null);
    setErrorMessage(null);
  }, []);

  return {
    voiceState,
    interimTranscript,
    streamingAssistantText,
    errorMessage,
    sensitiveWarning,
    isMuted,
    voiceLevel,
    activeFraudAssessment,
    activeTtsSource,
    speechSupported,
    micMode,
    startListening,
    stopAll,
    toggleMute,
    replayLastAssistant,
    sendUserMessage,
    resetFraudBanner,
    clearError: () => {
      setErrorMessage(null);
      if (voiceState === 'error') dispatchState('RESET');
    },
  };
}
````

#### File: `src/hooks/useOnlineStatus.ts`

````ts
import {useEffect, useState} from 'react';

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return isOnline;
}
````

#### File: `src/hooks/usePWAInstall.ts`

````ts
import {useEffect, useState} from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{outcome: 'accepted' | 'dismissed'; platform: string}>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as {standalone?: boolean}).standalone === true;
    setIsInstalled(isStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const {outcome} = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}
````


---

### 4. Pure Core Engines & Helpers (`src/lib/*.ts`)

#### File: `src/lib/audioDsp.ts`

````ts
export interface RecordedAudioClip {
  blob: Blob;
  base64: string;
  mimeType: string;
  durationSec: number;
  pcmSamples: Float32Array;
  sampleRate: number;
}

export interface VadSegment {
  startSec: number;
  endSec: number;
  rmsDb: number;
  isSpeech: boolean;
}

export interface AudioAnalysisResult {
  sampleRate: number;
  resampledRate: number;
  durationSec: number;
  sampleCount: number;
  rms: number;
  peak: number;
  zeroCrossingRate: number;
  silenceRatio: number;
  speechSegments: VadSegment[];
  nMels: number;
  nFrames: number;
  melSpectrogramDb: number[][]; // [melBand][frame]
  fftSize: number;
  hopLength: number;
}

export function arrayBufferToBase64Chunked(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export async function recordOnce(seconds = 5): Promise<RecordedAudioClip> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    throw new Error('Microphone recording API is unavailable in this browser.');
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    },
  });

  const mimeCandidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
  const supportedMime =
    typeof MediaRecorder !== 'undefined'
      ? mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? ''
      : '';

  const recorder = supportedMime
    ? new MediaRecorder(stream, {mimeType: supportedMime})
    : new MediaRecorder(stream);

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) chunks.push(event.data);
  };

  recorder.start(100);
  await new Promise((resolve) => setTimeout(resolve, Math.max(500, seconds * 1000)));

  await new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
    if (recorder.state !== 'inactive') {
      recorder.stop();
    } else {
      resolve();
    }
  });

  stream.getTracks().forEach((track) => track.stop());

  const mimeType = recorder.mimeType || supportedMime || 'audio/webm';
  const blob = new Blob(chunks, {type: mimeType});
  const arrayBuffer = await blob.arrayBuffer();
  const base64 = arrayBufferToBase64Chunked(arrayBuffer);

  let sampleRate = 16000;
  let pcmSamples = new Float32Array(0);
  let durationSec = seconds;

  if (typeof window !== 'undefined') {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      try {
        const decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
        sampleRate = decoded.sampleRate;
        durationSec = decoded.duration;
        pcmSamples = new Float32Array(decoded.getChannelData(0));
      } finally {
        await ctx.close().catch(() => {});
      }
    }
  }

  return {
    blob,
    base64,
    mimeType,
    durationSec,
    pcmSamples,
    sampleRate,
  };
}

export function resamplePcm(samples: Float32Array, fromRate: number, toRate: number): Float32Array {
  if (!samples.length || fromRate <= 0 || toRate <= 0 || fromRate === toRate) {
    return samples;
  }
  const ratio = fromRate / toRate;
  const outLength = Math.max(1, Math.floor(samples.length / ratio));
  const out = new Float32Array(outLength);
  for (let i = 0; i < outLength; i++) {
    const srcIdx = i * ratio;
    const low = Math.floor(srcIdx);
    const high = Math.min(samples.length - 1, low + 1);
    const frac = srcIdx - low;
    out[i] = samples[low] * (1 - frac) + samples[high] * frac;
  }
  return out;
}

function hannWindow(size: number): Float32Array {
  const win = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    win[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (size - 1)));
  }
  return win;
}

function fftMagnitudeSq(frame: Float32Array): Float32Array {
  const n = frame.length;
  const real = new Float32Array(n);
  const imag = new Float32Array(n);
  real.set(frame);

  let j = 0;
  for (let i = 0; i < n; i++) {
    if (i < j) {
      const tr = real[i];
      real[i] = real[j];
      real[j] = tr;
    }
    let m = n >> 1;
    while (m >= 1 && j >= m) {
      j -= m;
      m >>= 1;
    }
    j += m;
  }

  for (let size = 2; size <= n; size <<= 1) {
    const half = size >> 1;
    const step = (-2 * Math.PI) / size;
    for (let i = 0; i < n; i += size) {
      for (let k = 0; k < half; k++) {
        const angle = k * step;
        const wr = Math.cos(angle);
        const wi = Math.sin(angle);
        const idx = i + k + half;
        const tr = wr * real[idx] - wi * imag[idx];
        const ti = wr * imag[idx] + wi * real[idx];
        real[idx] = real[i + k] - tr;
        imag[idx] = imag[i + k] - ti;
        real[i + k] += tr;
        imag[i + k] += ti;
      }
    }
  }

  const bins = n / 2 + 1;
  const magSq = new Float32Array(bins);
  for (let i = 0; i < bins; i++) {
    magSq[i] = real[i] * real[i] + imag[i] * imag[i];
  }
  return magSq;
}

function hzToMel(hz: number): number {
  return 2595 * Math.log10(1 + hz / 700);
}

function melToHz(mel: number): number {
  return 700 * (10 ** (mel / 2595) - 1);
}

function buildMelFilterbank(sampleRate: number, nFft: number, nMels: number): number[][] {
  const bins = nFft / 2 + 1;
  const lowMel = hzToMel(0);
  const highMel = hzToMel(sampleRate / 2);
  const melPoints: number[] = [];
  for (let i = 0; i < nMels + 2; i++) {
    melPoints.push(lowMel + ((highMel - lowMel) * i) / (nMels + 1));
  }
  const hzPoints = melPoints.map(melToHz);
  const fftBins = hzPoints.map((hz) => Math.floor(((nFft + 1) * hz) / sampleRate));

  const bank: number[][] = [];
  for (let m = 1; m <= nMels; m++) {
    const filter = new Array<number>(bins).fill(0);
    const left = fftBins[m - 1];
    const center = fftBins[m];
    const right = fftBins[m + 1];

    for (let k = left; k < center; k++) {
      if (k >= 0 && k < bins && center > left) {
        filter[k] = (k - left) / (center - left);
      }
    }
    for (let k = center; k <= right; k++) {
      if (k >= 0 && k < bins && right > center) {
        filter[k] = (right - k) / (right - center);
      }
    }
    bank.push(filter);
  }
  return bank;
}

export function powerToDb(power: number[][]): number[][] {
  let maxVal = 1e-10;
  for (const row of power) {
    for (const v of row) {
      if (v > maxVal) maxVal = v;
    }
  }
  return power.map((row) =>
    row.map((val) => {
      const db = 10 * Math.log10(Math.max(1e-10, val) / maxVal);
      return Math.max(-80, Math.min(0, db));
    }),
  );
}

export function detectSpeechSegments(
  samples: Float32Array,
  sampleRate: number,
  frameDurationMs = 30,
  energyThreshold = 0.018,
): VadSegment[] {
  if (!samples.length || sampleRate <= 0) return [];
  const step = Math.max(1, Math.floor((sampleRate * frameDurationMs) / 1000));
  const rawFrames: Array<{startSec: number; endSec: number; rms: number; isSpeech: boolean}> = [];

  for (let i = 0; i < samples.length; i += step) {
    const end = Math.min(samples.length, i + step);
    let sq = 0;
    for (let j = i; j < end; j++) {
      sq += samples[j] * samples[j];
    }
    const rms = Math.sqrt(sq / Math.max(1, end - i));
    rawFrames.push({
      startSec: i / sampleRate,
      endSec: end / sampleRate,
      rms,
      isSpeech: rms >= energyThreshold,
    });
  }

  const merged: VadSegment[] = [];
  for (const f of rawFrames) {
    const db = 20 * Math.log10(Math.max(1e-5, f.rms));
    const prev = merged[merged.length - 1];
    if (prev && prev.isSpeech === f.isSpeech) {
      prev.endSec = f.endSec;
      prev.rmsDb = (prev.rmsDb + db) / 2;
    } else {
      merged.push({
        startSec: f.startSec,
        endSec: f.endSec,
        rmsDb: db,
        isSpeech: f.isSpeech,
      });
    }
  }
  return merged;
}

export function analyzePcmAudio(
  rawSamples: Float32Array,
  sampleRate: number,
  options: {targetRate?: number; nFft?: number; hopLength?: number; nMels?: number} = {},
): AudioAnalysisResult {
  const targetRate = options.targetRate ?? 16000;
  const nFft = options.nFft ?? 1024;
  const hopLength = options.hopLength ?? 256;
  const nMels = options.nMels ?? 80;

  const samples = resamplePcm(rawSamples, sampleRate, targetRate);
  const length = samples.length;
  const durationSec = length / targetRate;

  let sqSum = 0;
  let peak = 0;
  let zcrCount = 0;
  for (let i = 0; i < length; i++) {
    const s = samples[i];
    sqSum += s * s;
    const absS = Math.abs(s);
    if (absS > peak) peak = absS;
    if (i > 0 && ((samples[i - 1] >= 0 && s < 0) || (samples[i - 1] < 0 && s >= 0))) {
      zcrCount++;
    }
  }

  const rms = Math.sqrt(sqSum / Math.max(1, length));
  const zeroCrossingRate = zcrCount / Math.max(1, length - 1);
  const speechSegments = detectSpeechSegments(samples, targetRate);
  const silenceDur = speechSegments
    .filter((s) => !s.isSpeech)
    .reduce((acc, s) => acc + (s.endSec - s.startSec), 0);
  const silenceRatio = durationSec > 0 ? Math.min(1, silenceDur / durationSec) : 1;

  // Frame into nFft windows with centered reflection/zero padding like librosa
  const pad = Math.floor(nFft / 2);
  const padded = new Float32Array(length + pad * 2);
  padded.set(samples, pad);

  const nFrames = Math.max(1, Math.floor((padded.length - nFft) / hopLength) + 1);
  const window = hannWindow(nFft);
  const filterbank = buildMelFilterbank(targetRate, nFft, nMels);

  const melPower: number[][] = Array.from({length: nMels}, () => new Array<number>(nFrames).fill(0));
  const frameBuf = new Float32Array(nFft);

  for (let f = 0; f < nFrames; f++) {
    const start = f * hopLength;
    for (let k = 0; k < nFft; k++) {
      frameBuf[k] = (padded[start + k] ?? 0) * window[k];
    }
    const powerSpec = fftMagnitudeSq(frameBuf);
    for (let m = 0; m < nMels; m++) {
      const weights = filterbank[m];
      let sum = 0;
      for (let k = 0; k < weights.length; k++) {
        if (weights[k] > 0) sum += powerSpec[k] * weights[k];
      }
      melPower[m][f] = sum;
    }
  }

  const melSpectrogramDb = powerToDb(melPower);

  return {
    sampleRate,
    resampledRate: targetRate,
    durationSec,
    sampleCount: length,
    rms,
    peak,
    zeroCrossingRate,
    silenceRatio,
    speechSegments,
    nMels,
    nFrames,
    melSpectrogramDb,
    fftSize: nFft,
    hopLength,
  };
}

export function generateSyntheticSpeechSample(durationSec = 2.4, sampleRate = 16000): Float32Array {
  const count = Math.floor(durationSec * sampleRate);
  const out = new Float32Array(count);

  // Two simulated voiced syllables separated by quiet VAD gaps (realistic harmonic stacks for F0 + F1 + F2)
  for (let i = 0; i < count; i++) {
    const t = i / sampleRate;
    let envelope = 0;
    if (t >= 0.2 && t <= 0.95) {
      envelope = Math.sin(((t - 0.2) / 0.75) * Math.PI);
    } else if (t >= 1.25 && t <= 2.15) {
      envelope = Math.sin(((t - 1.25) / 0.9) * Math.PI);
    }

    const f0 = 150 + 28 * Math.sin(2 * Math.PI * 1.4 * t);
    const harmonics =
      0.5 * Math.sin(2 * Math.PI * f0 * t) +
      0.32 * Math.sin(2 * Math.PI * f0 * 3 * t) +
      0.22 * Math.sin(2 * Math.PI * f0 * 6 * t) +
      0.12 * Math.sin(2 * Math.PI * f0 * 11 * t);

    out[i] = envelope * harmonics * 0.65;
  }
  return out;
}
````

#### File: `src/lib/bankDemoEngine.ts`

````ts
import type {DemoBankId, DemoBankState, DemoTransaction} from '../types';

export interface DemoBankProfile {
  id: DemoBankId;
  bankName: string;
  shortCode: string;
  accountMask: string;
  transactions: DemoTransaction[];
}

export const DEMO_BANK_PROFILES: Record<DemoBankId, DemoBankProfile> = {
  sbi: {
    id: 'sbi',
    bankName: 'State Bank of India',
    shortCode: 'SBI',
    accountMask: 'XXXX 8921',
    transactions: [
      {
        id: 'txn-sbi-1',
        merchantOrVpa: 'helpdesk.verify98@payupi',
        amount: 45000,
        timeLabel: '4 mins ago',
        channel: 'UPI',
        suspicious: true,
        status: 'COMPLETED',
      },
      {
        id: 'txn-sbi-2',
        merchantOrVpa: 'Metro Milk & Grocery',
        amount: 340,
        timeLabel: 'Yesterday',
        channel: 'UPI',
        suspicious: false,
        status: 'COMPLETED',
      },
    ],
  },
  hdfc: {
    id: 'hdfc',
    bankName: 'HDFC Bank',
    shortCode: 'HDFC',
    accountMask: 'XXXX 4109',
    transactions: [
      {
        id: 'txn-hdfc-1',
        merchantOrVpa: 'kyc.refund77@okicici',
        amount: 28500,
        timeLabel: '6 mins ago',
        channel: 'UPI',
        suspicious: true,
        status: 'COMPLETED',
      },
      {
        id: 'txn-hdfc-2',
        merchantOrVpa: 'Indian Oil Fuel Pump',
        amount: 1200,
        timeLabel: 'Yesterday',
        channel: 'UPI',
        suspicious: false,
        status: 'COMPLETED',
      },
    ],
  },
  icici: {
    id: 'icici',
    bankName: 'ICICI Bank',
    shortCode: 'ICICI',
    accountMask: 'XXXX 6732',
    transactions: [
      {
        id: 'txn-icici-1',
        merchantOrVpa: 'parcel.customs19@ybl',
        amount: 19990,
        timeLabel: '9 mins ago',
        channel: 'UPI',
        suspicious: true,
        status: 'COMPLETED',
      },
      {
        id: 'txn-icici-2',
        merchantOrVpa: 'JioMart Digital',
        amount: 650,
        timeLabel: '2 days ago',
        channel: 'UPI',
        suspicious: false,
        status: 'COMPLETED',
      },
    ],
  },
  suraksha: {
    id: 'suraksha',
    bankName: 'Suraksha Voice of UPI',
    shortCode: 'UPI',
    accountMask: 'XXXX 5510',
    transactions: [
      {
        id: 'txn-upi-1',
        merchantOrVpa: 'reward.cashback@payupi',
        amount: 32000,
        timeLabel: '3 mins ago',
        channel: 'UPI',
        suspicious: true,
        status: 'COMPLETED',
      },
      {
        id: 'txn-upi-2',
        merchantOrVpa: 'Sharma Medical Store',
        amount: 480,
        timeLabel: 'Yesterday',
        channel: 'UPI',
        suspicious: false,
        status: 'COMPLETED',
      },
    ],
  },
};

export function createInitialBankDemoState(
  bankId: DemoBankId = 'sbi',
  enabled = true,
): DemoBankState {
  const profile = DEMO_BANK_PROFILES[bankId];
  return {
    enabled,
    bankId: profile.id,
    bankName: profile.bankName,
    shortCode: profile.shortCode,
    accountMask: profile.accountMask,
    accountStatus: 'ACTIVE',
    upiStatus: 'ACTIVE',
    pendingFreeze: false,
    demoReferenceId: null,
    transactions: profile.transactions.map((t) => ({...t})),
    auditLog: [
      {
        id: `log-init-${Date.now()}`,
        label: 'Demo Bank Linked',
        detail: `${profile.shortCode} ${profile.accountMask} ready (Simulated Sandbox)`,
        timeLabel: 'Just now',
        tone: 'neutral',
      },
    ],
  };
}

export function executeDemoFreeze(state: DemoBankState): DemoBankState {
  const nowLabel = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  const refId = state.demoReferenceId || `DEMO-SV-${suffix}`;

  return {
    ...state,
    accountStatus: 'FROZEN',
    upiStatus: 'BLOCKED',
    pendingFreeze: false,
    demoReferenceId: refId,
    transactions: state.transactions.map((t) =>
      t.suspicious ? {...t, status: 'DISPUTED'} : t,
    ),
    auditLog: [
      {
        id: `log-freeze-${Date.now()}`,
        label: 'Account Frozen & UPI Blocked (Demo)',
        detail: `${state.shortCode} ${state.accountMask} locked · Ref ${refId}`,
        timeLabel: nowLabel,
        tone: 'critical',
      },
      ...state.auditLog,
    ],
  };
}

export function cancelDemoPendingFreeze(state: DemoBankState): DemoBankState {
  const nowLabel = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return {
    ...state,
    pendingFreeze: false,
    auditLog: [
      {
        id: `log-cancel-${Date.now()}`,
        label: 'Freeze Cancelled',
        detail: `${state.shortCode} ${state.accountMask} kept active`,
        timeLabel: nowLabel,
        tone: 'neutral',
      },
      ...state.auditLog,
    ],
  };
}

function includesAny(text: string, terms: string[]): boolean {
  return terms.some((t) => text.includes(t));
}

export interface BankDemoTurnOutcome {
  nextState: DemoBankState;
  actionTaken: 'pending_confirmation' | 'frozen' | 'cancelled' | 'status_checked' | 'none';
  demoContextNote: string | null;
}

/**
 * Deterministic simulated bank-integration state machine for live voice demos.
 * Strictly guards account freeze behind an explicit two-step voice or button confirmation.
 */
export function processBankDemoTurn(state: DemoBankState, rawText: string): BankDemoTurnOutcome {
  if (!state.enabled) {
    return {nextState: state, actionTaken: 'none', demoContextNote: null};
  }

  const text = rawText.toLowerCase().trim();
  const suspiciousTxn = state.transactions.find((t) => t.suspicious) ?? state.transactions[0];
  const nowLabel = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  // Step 2: Handle confirmation or abort when a freeze request is pending
  if (state.pendingFreeze) {
    const confirmed = includesAny(text, [
      'haan',
      'han',
      'ha ',
      'yes',
      'freeze',
      'block',
      'karo',
      'kardo',
      'kar do',
      'confirm',
      'bilkul',
      'turant',
      'do it',
      'proceed',
      'हां',
      'हाँ',
      'फ्रीज',
      'ब्लॉक',
    ]);
    const aborted = includesAny(text, [
      'nahi',
      'no ',
      'no,',
      'cancel',
      'mat karo',
      'mat ',
      'ruko',
      'abort',
      'rehne do',
      'don\'t',
      'do not',
      'नहीं',
      'मत',
      'रुक',
    ]) || text === 'no';

    if (aborted) {
      const nextState = cancelDemoPendingFreeze(state);
      return {
        nextState,
        actionTaken: 'cancelled',
        demoContextNote: `DEMO SANDBOX: User cancelled the pending freeze on ${nextState.bankName} (${nextState.accountMask}). Account remains ACTIVE.`,
      };
    }

    if (confirmed) {
      const nextState = executeDemoFreeze(state);
      return {
        nextState,
        actionTaken: 'frozen',
        demoContextNote: `DEMO SANDBOX EXECUTED: Simulated ${nextState.bankName} (${nextState.accountMask}) is now FROZEN, UPI is BLOCKED, and the ₹${suspiciousTxn.amount.toLocaleString('en-IN')} transaction to ${suspiciousTxn.merchantOrVpa} is marked DISPUTED with simulated reference ${nextState.demoReferenceId}. Clearly mention this is a simulated demo action and remind the user to call 1930 in real life.`,
      };
    }
  }

  // Step 1: Detect freeze / block / unauthorized debit intent
  const wantsFreezeOrFraudHelp = includesAny(text, [
    'freeze',
    'block',
    'upi fraud',
    'fraud',
    'scam',
    'anjaan',
    'unknown',
    'unauthorized',
    'unauthorised',
    'paise kat',
    'paise cut',
    'paise chale',
    'paise gaye',
    'chale gaye',
    'kat gaye',
    'debit',
    'dispute',
    'hacked',
    'band karo',
    'बंद करो',
    'फ्रीज',
    'ब्लॉक',
    'पैसे',
  ]);

  if (wantsFreezeOrFraudHelp) {
    if (state.accountStatus === 'FROZEN') {
      return {
        nextState: state,
        actionTaken: 'status_checked',
        demoContextNote: `DEMO SANDBOX: Simulated ${state.bankName} (${state.accountMask}) is ALREADY FROZEN and UPI is BLOCKED (Ref ${state.demoReferenceId}). Remind them that in a real fraud case they should call 1930 immediately.`,
      };
    }

    const nextState: DemoBankState = {
      ...state,
      pendingFreeze: true,
      auditLog: [
        {
          id: `log-flagged-${Date.now()}`,
          label: 'Flagged Recent UPI Debit — Confirm Freeze',
          detail: `₹${suspiciousTxn.amount.toLocaleString('en-IN')} to ${suspiciousTxn.merchantOrVpa} awaiting user confirmation`,
          timeLabel: nowLabel,
          tone: 'warning',
        },
        ...state.auditLog,
      ],
    };

    return {
      nextState,
      actionTaken: 'pending_confirmation',
      demoContextNote: `DEMO SANDBOX AWAITING CONFIRMATION: Found a simulated recent ₹${suspiciousTxn.amount.toLocaleString('en-IN')} UPI debit to ${suspiciousTxn.merchantOrVpa} (${suspiciousTxn.timeLabel}) on ${state.bankName} (${state.accountMask}). Ask the user in 1-2 short spoken sentences to confirm freezing the demo account and blocking UPI by saying "Haan freeze karo" or tapping Confirm.`,
    };
  }

  // Optional recent transactions / account status check
  const wantsStatus = includesAny(text, [
    'recent transaction',
    'transactions',
    'account status',
    'statement',
    'last debit',
    'check account',
  ]);

  if (wantsStatus) {
    return {
      nextState: state,
      actionTaken: 'status_checked',
      demoContextNote: `DEMO SANDBOX STATUS: ${state.bankName} (${state.accountMask}) is ${state.accountStatus}, UPI is ${state.upiStatus}. Most recent simulated transaction is ₹${suspiciousTxn.amount.toLocaleString('en-IN')} to ${suspiciousTxn.merchantOrVpa} (${suspiciousTxn.timeLabel}).`,
    };
  }

  return {nextState: state, actionTaken: 'none', demoContextNote: null};
}
````

#### File: `src/lib/beginnerGuide.ts`

````ts
export interface BeginnerParameterNote {
  name: string;
  rangeAndDefault: string;
  whatItDoes: string;
}

export interface BeginnerGuideTopic {
  id: string;
  number: string;
  category:
    | 'Core & Security'
    | 'Listening (STT)'
    | 'LLM Brain & Prompts'
    | 'RAG & Memory'
    | 'Tools & Fraud Safety'
    | 'Speaking (TTS & DSP)'
    | 'State Machine & Cloud';
  term: string;
  shortTag: string;
  plainDefinition: string;
  analogy: string;
  howAppUsesIt: string;
  parameters?: BeginnerParameterNote[];
  example: string;
}

export const BEGINNER_GUIDE_META = {
  title: "SurakshaVoice — Beginner's Complete Technical & Parameter Guide",
  subtitle:
    'Every AI, voice, RAG, security, and parameter term built into SurakshaVoice explained in plain English with definitions, real settings, and concrete examples.',
  audienceNote:
    'Written for complete beginners (no prior AI, machine learning, or coding background required).',
  institution: 'Madhav Institute of Technology & Science (MITS), Gwalior (M.P.)',
  department: 'Department of Internet of Things (IoT) · SIP 2026',
  author: 'Raghav Parashar (BTAI25O1104)',
};

export const BEGINNER_GUIDE_CATEGORIES: Array<BeginnerGuideTopic['category']> = [
  'Core & Security',
  'Listening (STT)',
  'LLM Brain & Prompts',
  'RAG & Memory',
  'Tools & Fraud Safety',
  'Speaking (TTS & DSP)',
  'State Machine & Cloud',
];

export const BEGINNER_GUIDE_TOPICS: BeginnerGuideTopic[] = [
  {
    id: 'voice-agent-cascaded-pipeline',
    number: '1',
    category: 'Core & Security',
    term: 'Voice Agent & Cascaded Pipeline (Audio -> ASR -> LLM -> TTS -> Audio)',
    shortTag: 'Architecture',
    plainDefinition:
      'A chatbot waits for you to type and replies with text on a screen. A Voice Agent listens through a microphone, converts speech into text (ASR), thinks about a reply (LLM), and speaks the answer back aloud (TTS). A "cascaded pipeline" connects these three separate blocks one after another instead of using a single mystery black box.',
    analogy:
      'Think of a relay race with three specialists: Runner 1 is a fast stenographer (writes down what you spoke), Runner 2 is a calm advisor (decides the helpful answer), and Runner 3 is a newsreader (reads that answer aloud cleanly). Because they hand off written text at each baton pass, engineers can inspect or stop any mistake before it reaches your ears.',
    howAppUsesIt:
      'SurakshaVoice follows a strict 4-step cascaded chain on every tap of the Voice Orb: Mic Capture -> Speech-to-Text -> Gemini / GPT Reasoning + Fraud Rules -> Text-to-Speech. Splitting the stages lets us block dangerous bank actions and read transcripts live on screen.',
    parameters: [
      {
        name: 'language',
        rangeAndDefault: '"hinglish" (default) | "hi-IN" | "en-IN"',
        whatItDoes:
          'Tells both the listener (STT) and speaker (TTS) which language accent and script to expect and respond in.',
      },
    ],
    example:
      'You speak: "Mere Rs. 45,000 cut gaye, block karo." -> ASR turns it into text -> Guardrails detect UPI fraud -> LLM writes a 25-word Hinglish reply -> TTS speaks it in ~200 ms.',
  },
  {
    id: 'api-keys-and-env-secrets',
    number: '2',
    category: 'Core & Security',
    term: 'API Keys & Environment Variables (Secrets)',
    shortTag: 'Security',
    plainDefinition:
      'An API (Application Programming Interface) lets one program talk to another program over the internet—for example, our app talking to Google Gemini. An API Key is the secret password card that proves our app is allowed to use that service and tracks usage or billing.',
    analogy:
      'An API Key is like your ATM debit card plus PIN. You never stick your ATM PIN on the front window of a shop where strangers can copy it; you keep it locked inside a bank vault behind the counter.',
    howAppUsesIt:
      'Keys such as GEMINI_API_KEY, OPENAI_API_KEY, and ELEVENLABS_API_KEY are stored in hidden server environment variables (never inside browser React code and never typed into Settings). The Settings page only shows green/grey capability badges (for example, "Configured on server") so visitors cannot steal or expose secret keys.',
    parameters: [
      {
        name: 'GEMINI_API_KEY (Server Env)',
        rangeAndDefault: 'Server-side secret string (never sent to browser)',
        whatItDoes:
          'Authorises the Express backend to call Google Gemini models for chat, audio transcription, embeddings, and neural TTS.',
      },
      {
        name: 'OPENAI_API_KEY / ELEVENLABS_API_KEY',
        rangeAndDefault: 'Optional server-side secrets',
        whatItDoes:
          'Unlocks optional GPT-4o-mini, Whisper-1, OpenAI TTS-1, or ElevenLabs voices when added by the server owner.',
      },
    ],
    example:
      'Bad (unsafe): putting "AIzaSy..." inside browser code where any user pressing F12 Inspect can steal it. Safe (SurakshaVoice): browser sends your question to /api/chat on our own Express server, and the server attaches GEMINI_API_KEY securely before calling Google.',
  },
  {
    id: 'frontend-backend-proxy-sse',
    number: '3',
    category: 'Core & Security',
    term: 'Frontend, Express Backend Proxy & REST / SSE Routes',
    shortTag: 'Web Stack',
    plainDefinition:
      'The Frontend (React + Tailwind) is everything you see and tap on your phone or laptop screen. The Backend (Node.js + Express on port 3000) runs safely on the server, holding secret API keys and talking to Google, OpenAI, or Google Translate TTS on the frontend’s behalf.',
    analogy:
      'The Frontend is the dining table where you sit and order. The Backend is the kitchen behind closed doors—customers do not walk into the stove area to handle ingredients directly.',
    howAppUsesIt:
      'Our React frontend calls simple internal routes: /api/health (checks which AI engines are active), /api/chat and /api/chat/stream (gets AI replies), /api/transcribe (converts recorded audio), /api/tts (generates Indian voice audio), and /api/embed (creates search vectors for RAG).',
    parameters: [
      {
        name: 'streamingEnabled',
        rangeAndDefault: 'true (default) | false',
        whatItDoes:
          'When ON, /api/chat/stream uses Server-Sent Events (SSE) so sentences arrive piece by piece as Gemini thinks, instead of waiting for the whole answer.',
      },
    ],
    example:
      'With streamingEnabled = true, sentence 1 ("Turant 1930 par call karein.") starts speaking as soon as it arrives (~500 ms) while sentence 2 is still being written.',
  },
  {
    id: 'pii-credential-redaction-firewall',
    number: '4',
    category: 'Core & Security',
    term: 'PII & Credential Redaction Firewall',
    shortTag: 'Privacy Guard',
    plainDefinition:
      'PII stands for Personally Identifiable Information—sensitive numbers like Aadhaar numbers, 16-digit bank card numbers, CVVs, ATM PINs, or 6-digit OTP codes. A Redaction Firewall automatically scans user text and masks those numbers before sending anything to an external AI server.',
    analogy:
      'It works like a black marker censoring sensitive account digits on a photocopy before you hand the paper to an outside consultant.',
    howAppUsesIt:
      'Every spoken or typed message passes through detectSensitiveInput() in our fraud guardrails before calling Gemini or OpenAI. If someone panics and speaks their OTP or card number aloud, SurakshaVoice replaces it with safe tags like [REDACTED_OTP] or [REDACTED_CARD] and immediately warns them never to share secrets.',
    parameters: [
      {
        name: 'detectSensitiveInput(text)',
        rangeAndDefault: 'Always enabled (cannot be turned off)',
        whatItDoes:
          'Matches 12-digit Aadhaar patterns, 16-digit card numbers, 3-digit CVVs, 4-to-6-digit PIN/OTP sequences, and replaces them locally in browser/server memory.',
      },
    ],
    example:
      'User accidentally says: "My card 4532 8810 2231 9901 and OTP 847291". Redacted text sent to LLM: "My card [REDACTED_CARD] and OTP [REDACTED_OTP]". Your real numbers never leave your screen.',
  },
  {
    id: 'stt-asr-and-providers',
    number: '5',
    category: 'Listening (STT)',
    term: 'Speech-to-Text (STT / ASR) & sttProvider',
    shortTag: 'Listening',
    plainDefinition:
      'STT (Speech-to-Text), also called ASR (Automatic Speech Recognition), converts sound waves from your microphone into written words. Different engines trade off speed, offline privacy, Hindi/Hinglish accuracy, and browser compatibility.',
    analogy:
      'Think of court stenographers or WhatsApp voice-note transcription: you speak aloud once, and text appears so the rest of the computer can read and search it.',
    howAppUsesIt:
      'SurakshaVoice primarily uses the browser’s free Web Speech API for live word-by-word captions. Inside restricted mobile iframes or WebViews where browser speech fails, it automatically switches to MediaRecorder audio capture and sends a short compressed clip to /api/transcribe (Gemini or Whisper).',
    parameters: [
      {
        name: 'sttProvider',
        rangeAndDefault:
          '"browser-speech" (default) | "gemini-transcribe" | "openai-whisper" | "faster-whisper"',
        whatItDoes:
          'Selects whether speech is transcribed directly inside Chrome/Safari ("browser-speech"), via Gemini multimodal audio ("gemini-transcribe"), OpenAI Whisper cloud ("openai-whisper"), or local Python CPU/GPU ("faster-whisper").',
      },
      {
        name: 'interimResults',
        rangeAndDefault: 'true (in live app UI) vs false (batch mode)',
        whatItDoes:
          'When true, shows partial words live on screen as you speak so the mic feels responsive instead of stalling for 20+ seconds.',
      },
    ],
    example:
      'While speaking "Mere SBI account se..." you see grey live partial words appear immediately, then turn into solid final text the moment you pause.',
  },
  {
    id: 'whisper-and-model-sizes',
    number: '6',
    category: 'Listening (STT)',
    term: 'Whisper Model, whisperModelSize & beam_size',
    shortTag: 'Model Sizing',
    plainDefinition:
      'Whisper is OpenAI’s open-source speech recognition AI model, and "faster-whisper" is a compressed, 4x faster version built to run on ordinary laptops without expensive graphics cards. "Model size" chooses how big its brain file is—smaller files load and run quickly, while bigger files understand thick accents and noisy rooms better.',
    analogy:
      'tiny.en is a pocket travel dictionary (fast to carry, knows common words), whereas small.en or medium is a thick unabridged encyclopedia (takes longer to open, rarely mishears an unusual regional name).',
    howAppUsesIt:
      'Both our Settings view and the SIP 2026 Python Voice Lab let you test Whisper sizes and beam search width. In Python lab mode, we also use _patched_av_open() so PyAV decodes browser WebM audio cleanly.',
    parameters: [
      {
        name: 'whisperModelSize',
        rangeAndDefault: '"tiny.en" (~75 MB) | "base.en" (~150 MB, default) | "small.en" (~500 MB) | "medium" (~1.5 GB)',
        whatItDoes:
          'Sets file download size and accuracy: tiny.en is fastest on CPU, base.en is the balanced default, small.en improves Indian accent accuracy, and medium adds strong multilingual Hindi support.',
      },
      {
        name: 'beam_size',
        rangeAndDefault: '1 (greedy) to 5 (default in faster-whisper)',
        whatItDoes:
          'Instead of committing to the single first guess for a word (greedy = 1), beam search tracks the top 5 possible word paths in parallel and picks the sentence that makes the best grammatical sense.',
      },
    ],
    example:
      'With whisperModelSize="base.en" and compute_type="int8" on CPU, a 4-second clip transcribes locally with zero cloud fees; switching to "medium" helps transcribe mixed Hindi words like "mera paisa atak gaya".',
  },
  {
    id: 'audio-sampling-webm-vad',
    number: '7',
    category: 'Listening (STT)',
    term: 'Sample Rate (16 kHz / 24 kHz), WebM Recording & VAD',
    shortTag: 'Audio Signal',
    plainDefinition:
      'Sound is a continuous wave. "Sample Rate" (measured in Hz) means how many tiny volume snapshots per second the computer takes—16,000 snapshots/sec (16 kHz) is standard for human speech, while 24 kHz sounds crisper for TTS playback. VAD (Voice Activity Detection) detects which parts of a recording contain real speech versus background fan noise or silence.',
    analogy:
      'Sample rate is like camera frames-per-second: higher FPS captures smoother detail. VAD is like a motion-sensor light that only turns on when a person walks into the room—saving battery and ignoring empty silence.',
    howAppUsesIt:
      'In VAD-trimmed recording (vad_filter=True), silence is cut out before Whisper decodes so Whisper does not hallucinate fake words during quiet pauses. Inside the browser, recordOnce() captures audio/webm;codecs=opus clips and computes RMS energy + silence ratio inside the Audio & Mel DSP Lab.',
    parameters: [
      {
        name: 'resampleTo16kHz',
        rangeAndDefault: '16,000 Hz (ASR input) | 24,000 Hz (gTTS output)',
        whatItDoes:
          'Matches the exact speed Whisper expects (16 kHz) while keeping crisp high frequencies for spoken gTTS MP3 audio (24 kHz).',
      },
      {
        name: 'vad_filter / RMS Threshold',
        rangeAndDefault: 'true / ~0.015 RMS speech floor',
        whatItDoes:
          'Ignores background hiss below the RMS threshold so quiet breathing or room noise is not sent as fake speech.',
      },
    ],
    example:
      'If you record 5 seconds of audio where 2 seconds are silent before you say "Hello", VAD trims those 2 silent seconds first, cutting transcription work by 40%.',
  },
  {
    id: 'llm-and-provider-selection',
    number: '8',
    category: 'LLM Brain & Prompts',
    term: 'Large Language Model (LLM) & llmProvider',
    shortTag: 'AI Brain',
    plainDefinition:
      'An LLM (Large Language Model) is an AI engine trained on vast amounts of text so it can understand questions in natural Hindi, Hinglish, or English and write helpful replies. It predicts the most helpful next words based on your question, conversation history, and rules.',
    analogy:
      'Think of a remarkably well-read advisor who has studied thousands of customer manuals and Indian banking guides, and can answer your question conversationally in whatever language you speak.',
    howAppUsesIt:
      'SurakshaVoice separates the AI brain from the voice pipeline through a shared provider interface. You can swap between Google Gemini Flash Lite (ultra-fast default for real-time voice), Gemini 4 Hydrogen, or OpenAI GPT-4o-mini without changing a single button in the voice screen.',
    parameters: [
      {
        name: 'llmProvider',
        rangeAndDefault: '"gemini-flash-lite" (default) | "gemini-hydrogen" | "openai-gpt4o-mini"',
        whatItDoes:
          'Selects which cloud brain writes replies: Flash Lite optimizes for <1 second voice speed; Hydrogen handles deeper reasoning; GPT-4o-mini lets you benchmark OpenAI against Gemini.',
      },
    ],
    example:
      'Ask "Digital arrest scam kaise hota hai?" -> Gemini Flash Lite responds in ~750 ms with a 2-sentence Hinglish warning explaining that real police or CBI never arrest anyone over video call.',
  },
  {
    id: 'system-prompt-ab-and-voice-linter',
    number: '9',
    category: 'LLM Brain & Prompts',
    term: 'System Prompt, Prompt A/B Testing & Voice-Friendliness Linter',
    shortTag: 'Prompt Craft',
    plainDefinition:
      'A System Prompt is the hidden instruction card given to the AI before the user says anything—it defines the AI’s role, language, tone, and reply length. Prompt A/B Testing runs the exact same user question against two different system prompts side by side to measure which works better for voice.',
    analogy:
      'Before an actor walks onto a stage, the director whispers: "Speak warmly, keep every line under 2 sentences, and never read bullet numbers." That backstage instruction is the System Prompt.',
    howAppUsesIt:
      'Generic chatbot prompts output 90-to-180 words filled with Markdown stars (**bold**) and numbered lists—when read aloud by Text-to-Speech, it literally says "asterisk asterisk Step 1" for 75 seconds! SurakshaVoice uses a voice-optimized prompt plus customSystemPrompt override, and tests every reply using voice_analysis() (checking word count <= 40, no Markdown, no bullet lists, no parentheses).',
    parameters: [
      {
        name: 'customSystemPrompt',
        rangeAndDefault: 'Optional text (blank = built-in SurakshaVoice spoken prompt)',
        whatItDoes:
          'Lets students or testers override the assistant’s personality (for example, strict Hindi-only mode) right from Settings or the Prompt Lab.',
      },
      {
        name: 'Voice Linter Target',
        rangeAndDefault: '<= 40 words, 0 Markdown symbols (*, _, #), 0 bullet lists',
        whatItDoes:
          'Flags robotic visual formatting inside Prompt Lab A/B runs so replies stay natural for ears (~7 seconds spoken vs ~75 seconds for generic text).',
      },
    ],
    example:
      'Lab 1 Benchmark on "I need to cancel my reservation": Generic Prompt A wrote 91 words (1,278 ms, bullet points); Voice Prompt B wrote 35 clean words (485 ms, zero Markdown)—2.6x shorter and 2.6x faster!',
  },
  {
    id: 'temperature-parameter',
    number: '10',
    category: 'LLM Brain & Prompts',
    term: 'temperature (Creativity vs. Consistency Dial)',
    shortTag: 'LLM Dial',
    plainDefinition:
      'When an LLM picks its next word, it assigns probabilities to thousands of candidate words. "temperature" scales those probabilities before choosing: low temperature makes the AI stick strictly to the safest, most factual word; high temperature flattens the odds so creative or surprising words get picked more often.',
    analogy:
      'At temperature 0.0–0.3, a chef follows an exact medical diet recipe step-by-step every time. At temperature 1.0–1.5, the chef starts improvising bold new spices—great for poetry, dangerous for banking instructions.',
    howAppUsesIt:
      'SurakshaVoice defaults temperature to 0.3 because fraud safety and helpline instructions must stay calm, factual, and accurate. Note from our SIP 2026 Lab 2 experiment: even at temperature = 0.0 on hosted cloud GPUs, parallel hardware rounding still causes slight phrasing variations ("hosted serving is not bit-deterministic").',
    parameters: [
      {
        name: 'temperature',
        rangeAndDefault: '0.0 to 1.5 (step 0.1, default 0.3)',
        whatItDoes:
          '0.0–0.3 = focused, factual safety replies; 0.5–0.7 = balanced conversation; 1.0–1.5 = creative/high-variance (risky for serious fraud triage).',
      },
    ],
    example:
      'Asking "What should I order?" 3 times at T=0.3 produces minor variations on pizza/curry; turning T up to 1.5 produces wildly varied, longer suggestions and risky wording.',
  },
  {
    id: 'tokens-and-max-tokens',
    number: '11',
    category: 'LLM Brain & Prompts',
    term: 'Tokens & maxTokens (Word Budget)',
    shortTag: 'LLM Dial',
    plainDefinition:
      'AI models do not read letters or whole words—they slice text into common chunks called "tokens". Roughly 1 token equals about 3/4 of an English word (so 100 tokens is ~75 words). "maxTokens" puts a hard ceiling on how many tokens the AI is allowed to write in a single reply.',
    analogy:
      'Tokens are like SMS character credits: every word you send IN (your prompt + chat history) and every word the AI sends OUT uses tokens, costing both milliseconds and quota.',
    howAppUsesIt:
      'Settings lets you adjust maxTokens between 120 and 600 (default 280). Keeping maxTokens near 200–280 ensures voice replies stay tight and finish fast, without letting the AI ramble for a whole minute.',
    parameters: [
      {
        name: 'maxTokens',
        rangeAndDefault: '120 to 600 in Settings slider (validated 80–1024, default 280)',
        whatItDoes:
          'Caps the maximum generated output length per turn. Setting it too low (<80) can cut off sentences mid-thought; setting it too high allows slow, essay-length monologues.',
      },
    ],
    example:
      '"SurakshaVoice helps UPI victims" splits into roughly 6 tokens. With maxTokens = 280, replies easily finish within 2–3 crisp sentences (~40–60 words) without overflowing.',
  },
  {
    id: 'streaming-ttft-and-ttfb',
    number: '12',
    category: 'LLM Brain & Prompts',
    term: 'Streaming, TTFT & TTFB (Latency Metrics)',
    shortTag: 'Speed Metrics',
    plainDefinition:
      'Latency is the delay between you finishing your sentence and hearing the assistant respond, measured in milliseconds (1,000 ms = 1 second). TTFT (Time-To-First-Token) is how fast the AI starts writing word #1; TTFB (Time-To-First-Byte) is how fast the first audio packet arrives to start speaking.',
    analogy:
      'Non-streaming is waiting for an entire book to be printed before reading page 1. Streaming is reading each sentence the moment the printer finishes that line.',
    howAppUsesIt:
      'SurakshaVoice tracks STT, LLM (TTFT), and TTS (TTFB) timings on every turn inside the Latency Lab. Turning on streamingEnabled pipes Gemini tokens directly over Server-Sent Events (/api/chat/stream) and begins fetching sentence-1 audio while sentence 2 is still generating.',
    parameters: [
      {
        name: 'streamingEnabled',
        rangeAndDefault: 'true (default) | false',
        whatItDoes:
          'Enables incremental token streaming + sentence chunking instead of waiting for full-paragraph generation.',
      },
      {
        name: 'Client TTS Abort Timeout',
        rangeAndDefault: '3,500 ms (server proxy ~206 ms)',
        whatItDoes:
          'Prevents the UI from ever getting stuck in "Thinking" if an upstream voice API hangs: falls back instantly to device SpeechSynthesis.',
      },
    ],
    example:
      'Live observed timing: server gTTS proxy delivers first audio bytes in ~206 ms, whereas unguarded cloud TTS timeouts previously froze for 22,024 ms.',
  },
  {
    id: 'rag-retrieval-augmented-generation',
    number: '13',
    category: 'RAG & Memory',
    term: 'RAG (Retrieval-Augmented Generation) & useRagGrounding',
    shortTag: 'Knowledge',
    plainDefinition:
      'An LLM only remembers what it learned during training months ago, and sometimes guesses confidently when unsure (called "hallucination"). RAG fixes this by searching your trusted reference documents FIRST, pulling out the exact relevant paragraphs, and handing them to the LLM as open-book notes before it answers.',
    analogy:
      'Instead of making a student answer tough banking law questions from memory alone (closed-book exam), RAG gives them the official RBI & 1930 handbook opened right to the exact page (open-book exam) with citations.',
    howAppUsesIt:
      'SurakshaVoice ships with verified built-in RBI Zero Liability, I4C 1930 Golden Hour, and NPCI UPI Safety guides—plus lets you upload your own .txt, .md, or .json notes inside Report & Lab -> RAG Knowledge. When useRagGrounding is ON, answers include real source citations rather than guesses.',
    parameters: [
      {
        name: 'useRagGrounding',
        rangeAndDefault: 'true (default) | false',
        whatItDoes:
          'Attaches top matching knowledge chunks as grounded context before the LLM generates a reply. Turning it OFF lets you compare ungrounded vs cited answers.',
      },
      {
        name: 'Top-K Retrieval Count',
        rangeAndDefault: 'Top 3 highest-scoring chunks per query',
        whatItDoes:
          'Keeps context short and fast while feeding only the most relevant paragraphs into the prompt.',
      },
    ],
    example:
      'Question: "How many working days for RBI zero liability reporting?" -> RAG retrieves chunk from "RBI Zero Liability Guide" ("notify the bank within three working days") and cites it inline.',
  },
  {
    id: 'chunking-embeddings-cosine-similarity',
    number: '14',
    category: 'RAG & Memory',
    term: 'Document Chunking, Embeddings & Cosine Similarity',
    shortTag: 'Search Math',
    plainDefinition:
      'Long PDFs or guides are too big to paste whole into every prompt, so we slice them into overlapping pieces called "Chunks". Each chunk is converted into a list of numbers called an "Embedding" (a GPS coordinate representing its meaning). "Cosine Similarity" measures the angle between your question’s coordinates and every chunk’s coordinates to find the closest meaning match.',
    analogy:
      'Think of organizing books in a huge library by topic coordinates: "UPI scam", "cyber fraud", and "1930 helpline" sit right next to each other on the map, even if they use slightly different wording.',
    howAppUsesIt:
      'src/lib/ragEngine.ts slices documents using chunkDocumentText(text, chunkSize=360, overlap=60), generates either 96-dimension local character-trigram vectors or Gemini Embeddings via /api/embed, and ranks results using hybrid vector similarity + keyword overlap.',
    parameters: [
      {
        name: 'chunkSize',
        rangeAndDefault: '80 to 2,000 chars (default 360 characters)',
        whatItDoes:
          'Size of each searchable snippet. Too small loses context; too large bloats LLM token count.',
      },
      {
        name: 'overlap',
        rangeAndDefault: '0 to 50% of chunkSize (default 60 characters)',
        whatItDoes:
          'Repeats the last ~60 characters of chunk #1 at the start of chunk #2 so sentences split across boundaries never lose meaning.',
      },
    ],
    example:
      'A 1,000-character RBI guide splits into 3 overlapping chunks (~360 chars each). Searching "unauthorized debit within 3 days" scores high cosine similarity (>0.70) against Chunk 1.',
  },
  {
    id: 'conversation-memory-and-window',
    number: '15',
    category: 'RAG & Memory',
    term: 'Stateless LLMs, historyWindowTurns & 4-Tier Memory',
    shortTag: 'Memory',
    plainDefinition:
      'Cloud LLMs are "stateless"—they have total amnesia after every single request and forget your name immediately unless the app sends previous messages back along with your new question. Sending ALL past messages slows replies down, so a "Sliding Window" keeps only the most recent N conversation turns.',
    analogy:
      'Like speaking to a busy doctor who starts fresh on every phone call unless the receptionist hands over a sticky note with the last 4 things you discussed plus key facts (your bank name and preferred language).',
    howAppUsesIt:
      'SurakshaVoice implements 4 tiers inside src/lib/memoryStore.ts: (1) Sliding Window (last k turn pairs = k*2 messages + system prompt), (2) Overflow Summary of older evicted turns, (3) Auto-Extracted User Facts (name, bank, city, preferred language), and (4) Pinned Reference Notes.',
    parameters: [
      {
        name: 'historyWindowTurns',
        rangeAndDefault: '0 to 10 in Settings slider (validated 0–12, default 4 turn pairs)',
        whatItDoes:
          '0 turns = total amnesia (zero history sent, fastest); 4 turns = sends last 4 user+assistant pairs (9 total messages including system prompt), matching SIP 2026 Session 4 Lab 4.',
      },
    ],
    example:
      'In SIP Lab 4 (Foxglove Books): at WINDOW=2, Turn 5 forgot "Alex likes mystery"; at WINDOW=4 (default), the agent remembered cleanly while staying ~1,826 ms faster than bloated long prompts.',
  },
  {
    id: 'tool-calling-function-calling',
    number: '16',
    category: 'Tools & Fraud Safety',
    term: 'Tool Calling (Function Calling) & useToolCalling',
    shortTag: 'Actions',
    plainDefinition:
      'An LLM on its own can only write words—it cannot check exact arithmetic, query a live checklist, or inspect an account status. Tool Calling lets the AI emit a structured command (like calling a verified calculator or looking up the 1930 checklist), receive the exact deterministic answer, and explain it naturally.',
    analogy:
      'Even a smart human reaches for a calculator for exact tax percentages instead of guessing in their head. Tool Calling gives the AI a safe calculator and lookup desk.',
    howAppUsesIt:
      'When useToolCalling is enabled, SurakshaVoice selectively runs deterministic tools—such as safe arithmetic calculation, open-meteo weather lookup, lookup_1930_sop, and fraud_risk_checklist—for high-risk or utility turns, showing every tool trace transparently in the Studio panel.',
    parameters: [
      {
        name: 'useToolCalling',
        rangeAndDefault: 'true (default) | false',
        whatItDoes:
          'Allows deterministic helper tools and SOP lookups during applicable turns while leaving casual everyday chat as a single fast streamed LLM call.',
      },
    ],
    example:
      'Ask "What is 45000 minus 12500?" -> invokes safe math evaluator -> returns exact deterministic 32500, avoiding any LLM arithmetic slip.',
  },
  {
    id: 'fraud-triage-and-1930-golden-hour',
    number: '17',
    category: 'Tools & Fraud Safety',
    term: 'Deterministic Fraud Triage, Scam Signals & 1930 Golden Hour',
    shortTag: 'Fraud Engine',
    plainDefinition:
      'Instead of letting a generative AI improvise crisis advice randomly, Deterministic Fraud Triage uses transparent, rule-based checks (`assessFraudIntent()`) to spot urgent Indian cyber fraud patterns—UPI debit scams, QR collect tricks, AnyDesk remote access, OTP phishing, and "Digital Arrest" coercion—and prioritize the 1930 Golden Hour.',
    analogy:
      'An emergency triage nurse does not guess casually when a patient mentions chest pain—a strict checklist immediately triggers priority cardiac care.',
    howAppUsesIt:
      'The first 60 minutes ("Golden Hour") after fraud give banks the best chance to freeze stolen money before scammers move it through mule accounts. SurakshaVoice detects Hindi/Hinglish/English distress phrases ("mere paise chale gaye", "scam hua", "remote app") deterministically, surfaces an instant "Call 1930" button and cybercrime.gov.in checklist, and logs an inspectable audit trail.',
    parameters: [
      {
        name: 'assessFraudIntent() Categories',
        rangeAndDefault: '6 categories: unauthorized_upi, qr_collect, otp_pin_phish, remote_access, fake_helpline, digital_arrest',
        whatItDoes:
          'Classifies the scam type and urgency ("critical" vs "standard") reliably in <1 ms with zero hallucination.',
      },
    ],
    example:
      'Saying "Someone told me to install AnyDesk to update KYC and Rs. 45,000 got debited" scores critical urgency, advises uninstalling AnyDesk immediately, disconnecting internet, freezing the demo account, and dialing 1930.',
  },
  {
    id: 'two-step-confirmation-guardrail',
    number: '18',
    category: 'Tools & Fraud Safety',
    term: 'Two-Step Confirmation Guardrail & Bank Sandbox',
    shortTag: 'Banking Safety',
    plainDefinition:
      'Freezing a bank account or blocking UPI payments is an irreversible, high-impact action. A Two-Step Confirmation Guardrail guarantees the AI NEVER executes a destructive action on the first ambiguous request—it first enters a "pending confirmation" state and requires explicit approval ("Haan freeze karo" or tapping Confirm Freeze) before acting.',
    analogy:
      'Like a missile launch key or nuclear button cover: saying "freeze" once lifts the safety cap and asks "Are you sure you want to freeze SBI ending in 8921?"; only a second deliberate "Yes, freeze it" flips the switch.',
    howAppUsesIt:
      'SurakshaVoice’s Simulated Bank Card (SBI, HDFC, ICICI, Suraksha UPI—strictly educational synthetic demo data, never touching real bank servers) starts ACTIVE. Asking to block moves it to pendingFreeze (auto-expanding the bank card); only confirming moves it to FROZEN and creates a local reference tag (DEMO-SV-...)—or saying "Cancel" aborts cleanly.',
    parameters: [
      {
        name: 'bankDemoEngine State',
        rangeAndDefault: '"ACTIVE" -> "pendingFreeze" -> "FROZEN" (Resettable anytime)',
        whatItDoes:
          'Ensures accidental background words or noisy ASR never silently lock an account without clear second-turn user consent.',
      },
    ],
    example:
      'Turn 1: "Freeze my account" -> Agent asks confirmation & highlights pending suspicious txn Rs. 45,000. Turn 2: "Haan freeze karo" -> Account switches to FROZEN and generates DEMO-SV ticket.',
  },
  {
    id: 'text-normalisation-and-g2p',
    number: '19',
    category: 'Speaking (TTS & DSP)',
    term: 'Text Normalisation & Grapheme-to-Phoneme (G2P)',
    shortTag: 'Pronunciation',
    plainDefinition:
      'Written text is full of shortcuts—like "Rs. 45,000", "5pm", "1930", "12/3/2025", or "Dr."—that speech engines can mispronounce as gibberish. Text Normalisation rewrites symbols into full spoken words BEFORE speaking. G2P (Grapheme-to-Phoneme) then converts written letters ("graphemes") into exact sound units ("phonemes") like /N AY T/ for "knight".',
    analogy:
      'Written English spelling is deceptive ("knight" has 6 letters but only 3 sounds). Text normalisation and G2P act like phonetic Hindi/English spelling guides written underneath tough words for a radio announcer.',
    howAppUsesIt:
      'Before audio synthesis, src/lib/textNormaliser.ts runs normalizeIndianSpeechText(), turning "Rs. 45,000" -> "45 thousand rupees", "1930" -> "nineteen thirty", and "5pm" -> "five P M". Inside Report & Lab -> Text & Phonemes, you can test both normaliser stages and our CMU-style ARPAbet G2P dictionary (which cleanly flags heuristic guesses like "NASA -> N AE S AE").',
    parameters: [
      {
        name: 'Phoneme Source Tag',
        rangeAndDefault: '"dict" (known word) vs "heuristic (guessed)"',
        whatItDoes:
          'Marks words missing from the core pronunciation dictionary so engineers know which acronyms or Indian names need custom phoneme rules.',
      },
    ],
    example:
      'Raw: "Order #42 cost $9.99 on 12/3/2025. Dr. Smith from NASA called at 5pm." -> Normalised: "Order number forty two cost nine dollars and ninety nine cents on December third twenty twenty five. Doctor Smith from NASA called at five P-M."',
  },
  {
    id: 'tts-engines-and-consent',
    number: '20',
    category: 'Speaking (TTS & DSP)',
    term: 'Text-to-Speech (TTS), ttsMode & Voice Cloning Consent',
    shortTag: 'Speaking',
    plainDefinition:
      'TTS (Text-to-Speech) turns written text back into spoken human-sounding audio waves. Modern engines use either a built-in device voice (works offline everywhere) or neural cloud/local voices (warmer, natural Indian English and Hindi pronunciation).',
    analogy:
      'TTS is the digital voice actor reading the AI’s script aloud at the end of the pipeline.',
    howAppUsesIt:
      'Our "auto" mode prioritizes the ~206 ms server Google Translate TTS proxy (chunked cleanly into <=175-character sentences with a strict 3.5-second abort guard) and falls back seamlessly to browser SpeechSynthesis so audio never freezes. Optional adapters also support OpenAI TTS-1, ElevenLabs, Piper ONNX, and Coqui XTTS (which enforces an explicit speaker-consent checkbox before running).',
    parameters: [
      {
        name: 'ttsMode',
        rangeAndDefault:
          '"auto" (default) | "browser" | "gtts" | "openai-tts" | "elevenlabs" | "piper" | "coqui-xtts"',
        whatItDoes:
          '"auto" picks fast Indian neural proxy first and drops cleanly to device voice offline. "browser" uses zero network.',
      },
      {
        name: 'coquiConsentGranted',
        rangeAndDefault: 'false (default) | true (explicit checkbox)',
        whatItDoes:
          'Ethical safeguard blocking Coqui voice-cloning calls unless explicit speaker owner permission is confirmed.',
      },
    ],
    example:
      'Setting ttsMode = "browser" makes SurakshaVoice speak completely offline using Android/Windows built-in voices, ideal when mobile data drops.',
  },
  {
    id: 'speech-rate-pitch-volume-autospeak',
    number: '21',
    category: 'Speaking (TTS & DSP)',
    term: 'speechRate, speechPitch, speechVolume & autoSpeak',
    shortTag: 'Voice Tuning',
    plainDefinition:
      'These four sliders tune how the assistant sounds on your ears—how fast it talks (Rate), how deep or high the voice tone is (Pitch), how loud it plays (Volume), and whether answers play automatically without tapping Replay.',
    analogy:
      'Just like playback controls on YouTube or a podcast player: 1.0x is normal conversation pace, 0.9x slows down slightly for elderly users or noisy buses, and 1.25x speeds up for power users.',
    howAppUsesIt:
      'Applied dynamically across both neural audio elements (playbackRate & volume) and device SpeechSynthesis utterances so changing a slider takes effect on the very next sentence.',
    parameters: [
      {
        name: 'speechRate',
        rangeAndDefault: '0.7x to 1.6x (preset buttons: 0.9, 1.0 default, 1.1, 1.25)',
        whatItDoes:
          'Controls speaking speed without turning the voice squeaky.',
      },
      {
        name: 'speechPitch',
        rangeAndDefault: '0.70 to 1.40 (step 0.05, default 1.00)',
        whatItDoes:
          'Shifts device SpeechSynthesis tonal frequency lower (calmer) or higher (brighter).',
      },
      {
        name: 'speechVolume',
        rangeAndDefault: '0.20 to 1.00 (20% to 100%, default 100%)',
        whatItDoes:
          'Scales playback loudness safely inside the app independently of system mute.',
      },
      {
        name: 'autoSpeak',
        rangeAndDefault: 'true (default) | false',
        whatItDoes:
          'Automatically speaks assistant replies aloud; switch OFF (or tap Mute) for silent library/office reading.',
      },
    ],
    example:
      'When helping an anxious grandparent after a scam SMS, choosing speechRate = 0.9x gives slower, clearer instructions to read the 1930 steps comfortably.',
  },
  {
    id: 'mel-spectrogram-and-barge-in',
    number: '22',
    category: 'Speaking (TTS & DSP)',
    term: 'Mel-Spectrogram (n_fft, hop_length, n_mels) & Barge-In',
    shortTag: 'Audio & Interrupt',
    plainDefinition:
      'A raw sound waveform only shows loudness over time. A Mel-Spectrogram turns sound into a colour heat-map showing low bass to high treble frequencies scaled the way human ears hear ("Mel" scale). "Barge-In" means interrupting the assistant mid-sentence simply by speaking or tapping—just like interrupting a real person on a phone call.',
    analogy:
      'A waveform is like measuring how hard rain hits a roof; a Mel-Spectrogram is like sheet music showing which high and low piano notes are playing at each millisecond. Barge-in is saying "Wait, pause!" mid-reply so you do not have to listen to a 10-second answer when you already got your answer in 2 seconds.',
    howAppUsesIt:
      'Both our Python Lab (librosa) and browser Audio & Mel DSP Lab compute real FFT heat-maps using n_fft=1024, hop_length=256, and n_mels=80 (producing shapes like 80 x 1013 frames for 10.8 s at 24 kHz). During playback, Web Audio RMS monitoring checks your microphone with hardware echo cancellation so speaking loudly cancels TTS and jumps straight back to listening.',
    parameters: [
      {
        name: 'n_fft / hop_length / n_mels',
        rangeAndDefault: '1024 samples / 256 samples / 80 Mel bands',
        whatItDoes:
          '1024 is the analysis window width, 256 is how far the window slides each frame, and 80 compresses frequencies into 80 ear-friendly pitch rows.',
      },
      {
        name: 'voiceInterruptEnabled & bargeInEnabled',
        rangeAndDefault: 'true (default) | false',
        whatItDoes:
          'voiceInterruptEnabled turns on hands-free speak-to-interrupt using mic energy; bargeInEnabled lets you tap the pulsing Voice Orb while it talks to cut in immediately.',
      },
    ],
    example:
      'As SurakshaVoice begins reading long steps, you say "Stop, 1930 number batao" -> RMS energy triggers BARGE_IN -> speech stops instantly -> agent answers with 1930.',
  },
  {
    id: 'eight-state-turn-machine',
    number: '23',
    category: 'State Machine & Cloud',
    term: '8-State Turn Machine, Watchdogs & Exponential Backoff Retries',
    shortTag: 'Reliability',
    plainDefinition:
      'A voice assistant cannot listen to its own speaker voice by mistake, nor stay frozen if the internet blips. A Finite State Machine tracks exact allowed states (`idle`, `listening`, `recording`, `transcribing`, `thinking`, `speaking`, `interrupted`, `error`) so every button and timer behaves predictably. Exponential Backoff retries temporary server errors by waiting 1s, then 2s, then 4s instead of hammering the server.',
    analogy:
      'Think of a traffic light controller at a busy crossroads: North-South green and East-West green can never turn on simultaneously, and a safety timer resets stuck lights automatically.',
    howAppUsesIt:
      'src/lib/voiceStateMachine.ts enforces valid turn transitions and prevents the old "stuck on Thinking" bug by dispatching FIRST_AUDIO_BYTE immediately upon response commit alongside an 18-second SSE stream watchdog and 3.5-second TTS timeout.',
    parameters: [
      {
        name: 'Voice States (8)',
        rangeAndDefault: 'idle -> listening/recording -> transcribing -> thinking -> speaking / interrupted / error',
        whatItDoes:
          'Drives the central Voice Orb animation, color, caption text, and disables accidental duplicate taps during transitions.',
      },
      {
        name: 'Retry Backoff (_call_llm_with_retry)',
        rangeAndDefault: 'Wait 1s -> 2s -> 4s on HTTP 429 / 503 transient errors',
        whatItDoes:
          'Recovers gracefully from momentary API rate limits without failing on the user.',
      },
    ],
    example:
      'If mobile Wi-Fi drops while fetching neural voice, the 3.5 s TTS watchdog aborts the stalled request, transitions from thinking -> speaking, and plays the reply via offline browser voice.',
  },
  {
    id: 'localstorage-pwa-and-google-drive-oauth',
    number: '24',
    category: 'State Machine & Cloud',
    term: 'localStorage, PWA Install & Google Drive OAuth (drive.file)',
    shortTag: 'Storage & Cloud',
    plainDefinition:
      'localStorage is a tiny private notebook inside your own phone/laptop browser—your conversation history and settings stay on your device without needing an account. PWA (Progressive Web App) lets you install this webpage onto your home screen like a real app. OAuth 2.0 is Google’s official permission popup that grants temporary, strictly scoped access—like `drive.file`, which only allows saving files THIS app creates, without ever seeing your other Drive folders.',
    analogy:
      'localStorage is your personal pocket diary at home. OAuth `drive.file` is giving a courier a one-time pass to place one labeled folder onto an empty shelf in your locker—without letting them read any of your private files already inside.',
    howAppUsesIt:
      'When saveHistoryLocally is ON, chat history and latency logs stay purely inside browser localStorage (deletable in 1 tap from Settings). When you tap "Sign in with Google" in Report & Lab, Firebase Auth requests ONLY the drive.file permission, keeps the short-lived token in RAM (never saved to disk), asks you to confirm in a modal, and uploads a formatted Google Doc directly to your Drive.',
    parameters: [
      {
        name: 'saveHistoryLocally',
        rangeAndDefault: 'true (default) | false',
        whatItDoes:
          'Controls whether chats persist in browser localStorage across refreshes or clear immediately when closed.',
      },
      {
        name: 'OAuth Scope',
        rangeAndDefault: 'https://www.googleapis.com/auth/drive.file (least-privilege)',
        whatItDoes:
          'Cannot read, list, or delete your personal Drive files—only creates the project report or beginner guide Doc you explicitly confirm.',
      },
    ],
    example:
      'Clicking "Download Beginner Guide (.pdf)" saves a real multi-page PDF directly to your phone/laptop Downloads folder (even offline), while "Upload to Google Drive" saves a Google Doc after you confirm.',
  },
];

export function filterBeginnerGuideTopics(
  query: string,
  category: BeginnerGuideTopic['category'] | 'All' = 'All',
): BeginnerGuideTopic[] {
  const q = query.trim().toLowerCase();
  return BEGINNER_GUIDE_TOPICS.filter((topic) => {
    if (category !== 'All' && topic.category !== category) return false;
    if (!q) return true;
    const paramText = (topic.parameters || [])
      .map((p) => `${p.name} ${p.rangeAndDefault} ${p.whatItDoes}`)
      .join(' ');
    const haystack = [
      topic.term,
      topic.category,
      topic.shortTag,
      topic.plainDefinition,
      topic.analogy,
      topic.howAppUsesIt,
      topic.example,
      paramText,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function renderBeginnerGuideMarkdown(): string {
  const lines: string[] = [
    `# ${BEGINNER_GUIDE_META.title}`,
    `**${BEGINNER_GUIDE_META.subtitle}**`,
    '',
    `- **Audience:** ${BEGINNER_GUIDE_META.audienceNote}`,
    `- **Institution:** ${BEGINNER_GUIDE_META.institution}`,
    `- **Programme:** ${BEGINNER_GUIDE_META.department}`,
    `- **Author:** ${BEGINNER_GUIDE_META.author}`,
    '',
    '---',
    '',
  ];

  for (const t of BEGINNER_GUIDE_TOPICS) {
    lines.push(`## ${t.number}. ${t.term}`);
    lines.push(`*Category: ${t.category} (${t.shortTag})*`);
    lines.push('');
    lines.push(`**What It Means (Plain English):** ${t.plainDefinition}`);
    lines.push('');
    lines.push(`**Simple Analogy:** ${t.analogy}`);
    lines.push('');
    lines.push(`**How SurakshaVoice Uses It:** ${t.howAppUsesIt}`);
    lines.push('');
    if (t.parameters && t.parameters.length > 0) {
      lines.push('**Parameters & Knobs:**');
      for (const p of t.parameters) {
        lines.push(`- \`${p.name}\` (${p.rangeAndDefault}): ${p.whatItDoes}`);
      }
      lines.push('');
    }
    lines.push(`**Example:** ${t.example}`);
    lines.push('');
  }

  return lines.join('\n');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderBeginnerGuideHtml(): string {
  const cards = BEGINNER_GUIDE_TOPICS.map((t) => {
    const paramsHtml =
      t.parameters && t.parameters.length > 0
        ? `<div style="margin:8px 0 10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px;">
            <strong style="font-size:12px;color:#0f172a;display:block;margin-bottom:6px;">Parameters & Settings:</strong>
            <ul style="margin:0 0 0 18px;padding:0;font-size:12px;color:#334155;">
              ${t.parameters
                .map(
                  (p) =>
                    `<li style="margin-bottom:4px;"><code><strong>${escapeHtml(p.name)}</strong></code> (${escapeHtml(p.rangeAndDefault)}): ${escapeHtml(p.whatItDoes)}</li>`,
                )
                .join('')}
            </ul>
          </div>`
        : '';

    return `<section style="margin-bottom:20px;padding-bottom:14px;border-bottom:1px solid #e2e8f0;">
      <p style="margin:0 0 2px;font-size:11px;text-transform:uppercase;color:#1d4ed8;font-weight:bold;">${escapeHtml(t.category)} · ${escapeHtml(t.shortTag)}</p>
      <h2 style="margin:0 0 8px;font-size:17px;color:#0f172a;">${escapeHtml(t.number)}. ${escapeHtml(t.term)}</h2>
      <p style="margin:0 0 6px;line-height:1.6;color:#1e293b;"><strong>Definition:</strong> ${escapeHtml(t.plainDefinition)}</p>
      <p style="margin:0 0 6px;line-height:1.6;color:#334155;"><strong>Analogy:</strong> ${escapeHtml(t.analogy)}</p>
      <p style="margin:0 0 6px;line-height:1.6;color:#334155;"><strong>How SurakshaVoice Uses It:</strong> ${escapeHtml(t.howAppUsesIt)}</p>
      ${paramsHtml}
      <p style="margin:6px 0 0;line-height:1.55;color:#0f172a;background:#eff6ff;padding:8px 10px;border-left:3px solid #1d4ed8;"><strong>Example:</strong> ${escapeHtml(t.example)}</p>
    </section>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(BEGINNER_GUIDE_META.title)}</title>
</head>
<body style="font-family:Arial,Helvetica,sans-serif;max-width:820px;margin:0 auto;padding:28px;color:#0f172a;">
  <header style="border-bottom:2px solid #1d4ed8;padding-bottom:14px;margin-bottom:22px;">
    <p style="margin:0;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#1d4ed8;font-weight:bold;">${escapeHtml(BEGINNER_GUIDE_META.institution)}</p>
    <h1 style="margin:8px 0 6px;font-size:24px;color:#0f172a;">${escapeHtml(BEGINNER_GUIDE_META.title)}</h1>
    <p style="margin:0 0 8px;font-size:13px;color:#475569;">${escapeHtml(BEGINNER_GUIDE_META.subtitle)}</p>
    <p style="margin:0;font-size:12px;color:#334155;">${escapeHtml(BEGINNER_GUIDE_META.department)} · ${escapeHtml(BEGINNER_GUIDE_META.author)}</p>
  </header>
  ${cards}
</body>
</html>`;
}
````

#### File: `src/lib/evalSuite.ts`

````ts
import {analyzePcmAudio, generateSyntheticSpeechSample} from './audioDsp';
import {
  extractUserFactsFromTurn,
  get_history_window,
  summarizeOverflowTurns,
} from './memoryStore';
import {
  buildRagPromptContext,
  chunkDocumentText,
  createSeedRagDocumentsSync,
  searchAndRerankRag,
} from './ragEngine';
import {normalise, text_to_phonemes} from './textNormaliser';
import {transitionVoiceState} from './voiceStateMachine';
import {has_lists, has_markdown, voice_analysis, word_count} from './voiceUtils';
import type {ChatMessage} from '../types';

export interface EvalCaseResult {
  id: string;
  category: string;
  name: string;
  passed: boolean;
  durationMs: number;
  detail: string;
}

export async function runInAppEvalSuite(): Promise<EvalCaseResult[]> {
  const results: EvalCaseResult[] = [];

  const runCase = async (
    id: string,
    category: string,
    name: string,
    fn: () => Promise<string> | string,
  ) => {
    const start = performance.now();
    try {
      const detail = await fn();
      results.push({
        id,
        category,
        name,
        passed: true,
        durationMs: Math.round(performance.now() - start),
        detail,
      });
    } catch (err) {
      results.push({
        id,
        category,
        name,
        passed: false,
        durationMs: Math.round(performance.now() - start),
        detail: err instanceof Error ? err.message : String(err),
      });
    }
  };

  await runCase('eval-norm', 'TTS Normaliser', 'Expand dates, money, #IDs, acronyms, time', () => {
    const input = 'Order #42 cost $9.99 on 12/3/2025. Dr. Smith from NASA called at 5pm.';
    const out = normalise(input);
    const expected =
      'Order number forty two cost nine dollars and ninety nine cents on December third twenty twenty five. Doctor Smith from NASA called at five P-M.';
    if (out !== expected) {
      throw new Error(`Expected "${expected}", got "${out}"`);
    }
    return `Exact match (${out.length} chars)`;
  });

  await runCase('eval-g2p', 'Phonemes & G2P', 'CMU dict hits + flagged heuristic on NASA', () => {
    const rows = text_to_phonemes(
      normalise('Order #42 cost $9.99 on 12/3/2025. Dr. Smith from NASA called at 5pm.'),
    );
    const nasa = rows.find((r) => r.word === 'NASA');
    if (!nasa || nasa.source !== 'heuristic') {
      throw new Error('NASA should fall back cleanly to flagged heuristic');
    }
    return `${rows.length} words converted (${rows.filter((r) => r.source === 'dict').length} dict, 1 heuristic)`;
  });

  await runCase('eval-dsp', 'Audio DSP', 'Mel-spectrogram shape & VAD silence detection', () => {
    const pcm = generateSyntheticSpeechSample(2.0, 16000);
    const analysis = analyzePcmAudio(pcm, 16000, {targetRate: 16000, nFft: 1024, hopLength: 256, nMels: 80});
    if (analysis.nMels !== 80 || analysis.nFrames < 100) {
      throw new Error(`Unexpected mel shape (${analysis.nMels}, ${analysis.nFrames})`);
    }
    if (analysis.speechSegments.length < 2) {
      throw new Error('Expected voiced + silence VAD segments');
    }
    return `Shape (80, ${analysis.nFrames}) · ${analysis.speechSegments.length} VAD segments · Silence ${(analysis.silenceRatio * 100).toFixed(0)}%`;
  });

  await runCase('eval-rag', 'RAG Pipeline', 'Chunk, search, re-rank & cite RBI/1930 docs', async () => {
    const docs = createSeedRagDocumentsSync();
    const chunks = chunkDocumentText(docs[0].rawText, 240, 40);
    if (chunks.length === 0) throw new Error('Chunking failed');
    const hits = await searchAndRerankRag('golden hour 1930 cybercrime complaint UTR', docs, 2);
    if (hits.length === 0) throw new Error('No RAG hits returned');
    const ctx = buildRagPromptContext(hits);
    if (!ctx.includes('1930')) throw new Error('Prompt injection missing citation text');
    return `Retrieved ${hits.length} ranked chunks (top score ${hits[0].combinedScore.toFixed(2)})`;
  });

  await runCase('eval-mem', '4-Tier Memory', 'Sliding window eviction, summary & fact extraction', () => {
    const msgs: ChatMessage[] = Array.from({length: 12}, (_, i) => ({
      id: `m-${i}`,
      role: i % 2 === 0 ? 'user' : 'assistant',
      text: i === 0 ? 'My name is Raghav and my bank is SBI' : `Turn message ${i}`,
      timestamp: Date.now() + i,
    }));
    const win = get_history_window(msgs, 4, true);
    if (win.windowMessages.length !== 8 || win.overflowMessages.length !== 4) {
      throw new Error(`Expected 8 in-window / 4 overflow, got ${win.windowMessages.length}/${win.overflowMessages.length}`);
    }
    const summary = summarizeOverflowTurns(win.overflowMessages);
    const facts = extractUserFactsFromTurn('My name is Raghav and my bank is SBI in Gwalior', []);
    if (!summary || facts.length < 2) throw new Error('Failed summary or fact extraction');
    return `Window=8 msgs · Overflow=4 · Extracted ${facts.length} facts`;
  });

  await runCase('eval-quality', 'Voice Linter', 'Detect markdown/lists and verify concise reply', () => {
    const bad = '1. **Check** updates\n- Item (extra)';
    const good = 'Please call 1930 immediately and keep your UTR number ready.';
    if (!has_markdown(bad) || !has_lists(bad)) throw new Error('Failed markdown/list detection');
    const report = voice_analysis(good);
    if (!report.voiceFriendly || word_count(good) > 20) throw new Error('Clean sentence failed check');
    return report.summary;
  });

  await runCase('eval-sm', 'State Machine', '8-state continuous turn transitions & barge-in', () => {
    let s = transitionVoiceState('idle', 'START_LISTENING');
    s = transitionVoiceState(s, 'SPEECH_ENDED');
    s = transitionVoiceState(s, 'TRANSCRIPT_READY');
    s = transitionVoiceState(s, 'FIRST_AUDIO_BYTE');
    if (s !== 'speaking') throw new Error(`Expected speaking, got ${s}`);
    s = transitionVoiceState(s, 'BARGE_IN');
    if (s !== 'interrupted') throw new Error(`Expected interrupted, got ${s}`);
    s = transitionVoiceState(s, 'START_LISTENING');
    if (s !== 'listening') throw new Error(`Expected listening after barge-in, got ${s}`);
    return 'idle -> listening -> transcribing -> thinking -> speaking -> interrupted -> listening';
  });

  await runCase('eval-tools', 'Server Tools & API', 'Execute safe calculator & check server health', async () => {
    const calcRes = await fetch('/api/tools/execute', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({name: 'calculator', args: {expression: '45000 - 12500 + 300'}}),
    });
    const data = (await calcRes.json()) as {status?: string; result?: string; error?: string};
    if (!calcRes.ok || data.status !== 'ok') {
      throw new Error(data.error || 'Tool call failed');
    }
    return `calculator => ${data.result}`;
  });

  return results;
}
````

#### File: `src/lib/fraudWorkflow.ts`

````ts
import type {
  BankDirectoryEntry,
  FraudAssessment,
  FraudCategory,
  IncidentBriefInput,
  LanguageMode,
} from '../types';

export const INDEPENDENT_DISCLOSURE =
  'SurakshaVoice is an independent AI voice assistant and safety guide. It is not affiliated with RBI, NPCI, cybercrime.gov.in, or any bank, and it cannot directly freeze accounts, reverse transactions, or file official police/bank complaints on your behalf.';

export const INDIAN_BANKS_AND_APPS: BankDirectoryEntry[] = [
  {
    id: 'sbi',
    name: 'State Bank of India (SBI)',
    shortCode: 'SBI',
    category: 'bank',
    tollFree: '1800 1234',
    alternateNumber: '1800 2100',
    officialPortal: 'https://sbi.co.in',
    fraudActionNote:
      'Use official SBI toll-free numbers or YONO / net-banking card & UPI block options directly. Never dial numbers found in search ads.',
    accentColor: '#1D4ED8',
  },
  {
    id: 'hdfc',
    name: 'HDFC Bank',
    shortCode: 'HDFC',
    category: 'bank',
    tollFree: '1800 1600',
    alternateNumber: '1800 2600',
    officialPortal: 'https://www.hdfcbank.com',
    fraudActionNote:
      'Report unauthorised debit immediately via HDFC PhoneBanking or NetBanking / MobileBanking app to hotlist cards and block UPI.',
    accentColor: '#0F3D7A',
  },
  {
    id: 'icici',
    name: 'ICICI Bank',
    shortCode: 'ICICI',
    category: 'bank',
    tollFree: '1800 1080',
    officialPortal: 'https://www.icicibank.com',
    fraudActionNote:
      'Call 1800 1080 or use iMobile Pay to block your UPI ID, debit card, or net banking immediately.',
    accentColor: '#B45309',
  },
  {
    id: 'axis',
    name: 'Axis Bank',
    shortCode: 'AXIS',
    category: 'bank',
    tollFree: '1800 103 5577',
    alternateNumber: '1800 209 5577',
    officialPortal: 'https://www.axisbank.com',
    fraudActionNote:
      'Use the Axis Mobile app or official helpline to freeze UPI/card channels and obtain a bank reference number.',
    accentColor: '#9F1239',
  },
  {
    id: 'kotak',
    name: 'Kotak Mahindra Bank',
    shortCode: 'KOTAK',
    category: 'bank',
    tollFree: '1860 266 2666',
    officialPortal: 'https://www.kotak.com',
    fraudActionNote:
      'Report unauthorised UPI/card activity immediately inside the Kotak811 / Kotak Mobile Banking app or via official phone banking.',
    accentColor: '#DC2626',
  },
  {
    id: 'pnb',
    name: 'Punjab National Bank (PNB)',
    shortCode: 'PNB',
    category: 'bank',
    tollFree: '1800 180 2222',
    alternateNumber: '1800 103 2222',
    officialPortal: 'https://www.pnbindia.in',
    fraudActionNote:
      'Call PNB 24×7 helpline or use PNB One app to temporarily disable UPI / debit card channels.',
    accentColor: '#881337',
  },
  {
    id: 'bob',
    name: 'Bank of Baroda',
    shortCode: 'BOB',
    category: 'bank',
    tollFree: '1800 5700',
    officialPortal: 'https://www.bankofbaroda.in',
    fraudActionNote:
      'Disable UPI or debit card from bob World app and call 1800 5700 alongside 1930 cybercrime reporting.',
    accentColor: '#EA580C',
  },
  {
    id: 'canara',
    name: 'Canara Bank',
    shortCode: 'CANARA',
    category: 'bank',
    tollFree: '1800 1030',
    officialPortal: 'https://canarabank.com',
    fraudActionNote:
      'Contact Canara Bank toll-free 1800 1030 and file on 1930 / cybercrime.gov.in with the UTR number.',
    accentColor: '#0369A1',
  },
  {
    id: 'upi_apps',
    name: 'PhonePe · Google Pay · Paytm · BHIM (NPCI)',
    shortCode: 'NPCI / UPI',
    category: 'upi_app',
    tollFree: '1930 (Cyber Crime) · 14440 (RBI)',
    officialPortal: 'https://www.npci.org.in/what-we-do/upi/dispute-redressal-mechanism',
    fraudActionNote:
      'Raise a dispute inside the specific UPI app transaction history AND call 1930 + your linked bank immediately.',
    accentColor: '#047857',
  },
];

const CATEGORY_SIGNALS: Array<{category: FraudCategory; keywords: string[]}> = [
  {
    category: 'digital_arrest',
    keywords: [
      'digital arrest',
      'डिजिटल अरेस्ट',
      'cbi call',
      'police video call',
      'customs parcel',
      'fedex scam',
      'trai disconnect',
      'aadhaar block',
      'narcotics',
      'money laundering call',
    ],
  },
  {
    category: 'remote_access_scam',
    keywords: [
      'anydesk',
      'teamviewer',
      'quicksupport',
      'quick support',
      'rustdesk',
      'screen share',
      'screen sharing',
      'apk download',
      'remote app',
    ],
  },
  {
    category: 'qr_collect_scam',
    keywords: [
      'qr code',
      'scan qr',
      'receive money',
      'collect request',
      'paise lene ke liye',
      'olx scam',
      'approve request',
      'upi request',
    ],
  },
  {
    category: 'otp_pin_phishing',
    keywords: [
      'shared otp',
      'otp de diya',
      'otp bata diya',
      'pin bata diya',
      'kyc update',
      'kyc link',
      'pan update',
      'sim block',
      'phishing',
      'fake link',
    ],
  },
  {
    category: 'fake_helpline',
    keywords: [
      'fake customer care',
      'google number',
      'helpline scam',
      'refund agent',
      'customer care number',
      'farzi helpline',
    ],
  },
  {
    category: 'unauthorized_upi',
    keywords: [
      'fraud',
      'scam',
      'dhokha',
      'धोखा',
      'फ्रॉड',
      'स्कैम',
      'anjaan upi',
      'unknown upi',
      'upi debit',
      'debit ho gaya',
      'anjaan transaction',
      'unknown transaction',
      'paise kat',
      'paise cut',
      'paise chale',
      'paise gaye',
      'chale gaye',
      'kat gaye',
      'पैसे कट',
      'पैसे चले गए',
      'unauthorized',
      'unauthorised',
      'hacked',
      'upi fraud',
      'money deducted',
      'money stolen',
      'account block',
      'freeze account',
      'freeze my account',
      'block account',
      'transaction dispute',
      '1930',
      'cybercrime',
      'cyber crime',
    ],
  },
];

/**
 * Deterministic rule-based fraud intent classifier across English, Hindi, and Hinglish.
 * Kept strictly separate from generative LLM responses so protective triage is predictable.
 */
export function assessFraudIntent(text: string): FraudAssessment {
  const normalized = text.toLowerCase().trim();
  if (!normalized) {
    return {isFraud: false, category: 'none', urgency: 'none', matchedSignals: []};
  }

  for (const group of CATEGORY_SIGNALS) {
    const matched = group.keywords.filter((kw) => normalized.includes(kw));
    if (matched.length > 0) {
      return {
        isFraud: true,
        category: group.category,
        urgency: 'immediate',
        matchedSignals: matched,
      };
    }
  }

  return {isFraud: false, category: 'none', urgency: 'none', matchedSignals: []};
}

export interface DeterministicGuidance {
  title: string;
  goldenHourSummary: string;
  immediateSteps: string[];
  officialChannels: Array<{label: string; value: string; actionHref?: string}>;
  whatWeCannotDo: string;
}

export function getDeterministicGuidance(
  category: FraudCategory,
  language: LanguageMode = 'hinglish',
): DeterministicGuidance {
  const isHindi = language === 'hi-IN';

  const baseStepsEn = [
    'Call 1930 (National Cyber Crime Helpline) immediately — reporting within the first 60 minutes ("Golden Hour") gives banks the best chance to put suspected funds on hold.',
    'File an online complaint at cybercrime.gov.in (NCRP) and save your official acknowledgement number from that portal.',
    'Call your bank using ONLY the official toll-free number printed on your debit card, passbook, or official bank website — request to block UPI / cards / net-banking.',
    'Never share any OTP, UPI PIN, CVV, or password with anyone, and never install screen-sharing apps like AnyDesk or TeamViewer.',
  ];

  const baseStepsHi = [
    'तुरंत 1930 (राष्ट्रीय साइबर क्राइम हेल्पलाइन) पर कॉल करें — पहले 60 मिनट ("गोल्डन आवर") में रिपोर्ट करने पर बैंक संदिग्ध राशि होल्ड कर सकते हैं।',
    'cybercrime.gov.in (NCRP) पर ऑनलाइन शिकायत दर्ज करें और पोर्टल से मिलने वाला आधिकारिक एकनॉलेजमेंट नंबर सुरक्षित रखें।',
    'केवल अपने डेबिट कार्ड, पासबुक या बैंक की आधिकारिक वेबसाइट पर दिए गए नंबर पर कॉल करके UPI, कार्ड और नेट बैंकिंग ब्लॉक करवाएं।',
    'किसी को भी OTP, UPI PIN, CVV या पासवर्ड न बताएं, और AnyDesk या TeamViewer जैसे स्क्रीन-शेयरिंग ऐप तुरंत हटाएं।',
  ];

  const steps = isHindi ? [...baseStepsHi] : [...baseStepsEn];

  if (category === 'remote_access_scam') {
    steps.unshift(
      isHindi
        ? 'तुरंत फोन का इंटरनेट (Wi-Fi / मोबाइल डेटा) बंद करें और AnyDesk / TeamViewer / अज्ञात APK ऐप अनइंस्टॉल करें।'
        : 'Immediately turn off mobile data / Wi-Fi on the affected phone and uninstall AnyDesk, TeamViewer, QuickSupport, or unknown APK apps.',
    );
  } else if (category === 'digital_arrest') {
    steps.unshift(
      isHindi
        ? 'वीडियो कॉल तुरंत काट दें — भारतीय पुलिस, CBI या कस्टम कभी वीडियो कॉल पर "डिजिटल अरेस्ट" नहीं करती और न ही पैसे मांगती है।'
        : 'Disconnect the video call immediately — Indian police, CBI, or customs never conduct "digital arrests" or demand money transfers over video calls.',
    );
  } else if (category === 'qr_collect_scam') {
    steps.unshift(
      isHindi
        ? 'ध्यान रखें: पैसे प्राप्त करने (receive) के लिए कभी QR कोड स्कैन नहीं करना पड़ता और न ही UPI PIN डालना पड़ता है।'
        : 'Stop scanning any QR code or approving collect requests — you NEVER enter a UPI PIN or scan a QR code to receive money.',
    );
  }

  return {
    title:
      category === 'digital_arrest'
        ? 'Digital Arrest Scam Alert — Disconnect & Verify'
        : category === 'remote_access_scam'
          ? 'Remote Screen-Share Alert — Cut Access Now'
          : 'Golden Hour UPI Fraud Action Plan',
    goldenHourSummary: isHindi
      ? 'पहले 60 मिनट सबसे महत्वपूर्ण हैं। तुरंत 1930 पर कॉल करें और अपने बैंक से संपर्क करें।'
      : 'The first 60 minutes are critical. Call 1930 and your official bank helpline right away.',
    immediateSteps: steps,
    officialChannels: [
      {label: 'National Cyber Crime Helpline (24×7)', value: '1930', actionHref: 'tel:1930'},
      {label: 'National Cyber Crime Portal (NCRP)', value: 'cybercrime.gov.in', actionHref: 'https://cybercrime.gov.in'},
      {label: 'RBI Integrated Ombudsman (Sachet / CMS)', value: 'cms.rbi.org.in', actionHref: 'https://cms.rbi.org.in'},
      {label: 'Chakshu (Report Fraud Calls / SMS)', value: 'sancharsaathi.gov.in', actionHref: 'https://sancharsaathi.gov.in'},
    ],
    whatWeCannotDo:
      'SurakshaVoice does NOT have direct banking or NPCI API access. It cannot freeze your bank account, reverse a UPI transaction, or submit a 1930/NCRP complaint automatically. You must call 1930 or your bank directly.',
  };
}

export const FRAUD_CATEGORY_LABELS: Record<FraudCategory, string> = {
  none: 'General / Unspecified',
  unauthorized_upi: 'Unauthorized UPI Debit',
  otp_pin_phishing: 'OTP / KYC Phishing Link',
  remote_access_scam: 'Screen-Sharing / Remote App Scam',
  qr_collect_scam: 'QR Scan / Collect Request Scam',
  digital_arrest: 'Fake Police / Digital Arrest Call',
  fake_helpline: 'Fake Customer Care Number',
};

/**
 * Generates an accurate, user-provided plain-text incident brief for speaking on 1930
 * or pasting into cybercrime.gov.in. Never invents fake IDs, balances, or risk scores.
 */
export function buildIncidentBrief(input: IncidentBriefInput): string {
  const lines = [
    'INCIDENT READINESS BRIEF (USER-PROVIDED DETAILS)',
    `Suspected Scam Type: ${FRAUD_CATEGORY_LABELS[input.category] || 'UPI / Financial Fraud'}`,
    `Bank / UPI App: ${input.institutionName.trim() || 'Not specified yet'}`,
    `Approximate Amount: ${input.approximateAmount.trim() || 'Not specified yet'}`,
    `Approximate Date & Time: ${input.incidentTime.trim() || 'Not specified yet'}`,
    `Transaction Reference / UTR: ${input.utrOrRef.trim() || 'Check bank SMS / UPI app history'}`,
    `Remote Screen-Sharing App Used: ${input.screenShareUsed ? 'Yes — disconnect network & uninstall immediately' : 'No / Unknown'}`,
    `OTP / PIN / Link Shared: ${input.sharedCredential ? 'Yes — request immediate bank channel block (do NOT enter credentials here)' : 'No / Unknown'}`,
    '',
    'Next Official Actions:',
    '1. Call 1930 immediately with the details above.',
    '2. Submit official complaint at https://cybercrime.gov.in.',
    '3. Call your bank’s verified toll-free helpline to block compromised channels.',
  ];
  return lines.join('\n');
}
````

#### File: `src/lib/googleDrive.ts`

````ts
import {getApps, initializeApp} from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const SCOPES = ['https://www.googleapis.com/auth/drive.file'] as const;

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}

// Keep OAuth access token strictly in memory — never persist in localStorage or sessionStorage
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export class DriveApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'DriveApiError';
    this.status = status;
  }
}

export function initDriveAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void,
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user && cachedAccessToken) {
      onAuthSuccess?.(user, cachedAccessToken);
    } else if (!isSigningIn) {
      cachedAccessToken = null;
      onAuthFailure?.();
    }
  });
}

export async function googleSignIn(): Promise<{user: User; accessToken: string}> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain Google Drive permission token. Please try again.');
    }
    cachedAccessToken = credential.accessToken;
    return {user: result.user, accessToken: cachedAccessToken};
  } finally {
    isSigningIn = false;
  }
}

export function getCachedAccessToken(): string | null {
  return cachedAccessToken;
}

export function clearCachedAccessToken(): void {
  cachedAccessToken = null;
}

export async function logoutDrive(): Promise<void> {
  cachedAccessToken = null;
  await auth.signOut();
}

export interface UploadedDriveFile {
  id: string;
  name: string;
  webViewLink?: string;
  mimeType?: string;
}

/**
 * Uploads the HTML report via Drive v3 multipart API and converts it directly into a Google Doc.
 */
export async function uploadReportToGoogleDrive(params: {
  title: string;
  htmlContent: string;
  accessToken: string;
}): Promise<UploadedDriveFile> {
  const boundary = `surakshavoice_report_${Date.now()}`;
  const metadata = JSON.stringify({
    name: params.title,
    mimeType: 'application/vnd.google-apps.document',
    description: 'SurakshaVoice Final Project Report (SIP 2026 · MITS Gwalior IoT Department)',
  });

  const multipartBody = [
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    metadata,
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    '',
    params.htmlContent,
    `--${boundary}--`,
  ].join('\r\n');

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink,mimeType',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    },
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    if (res.status === 401 || res.status === 403) {
      cachedAccessToken = null;
    }
    throw new DriveApiError(
      res.status,
      errText || `Google Drive upload failed with HTTP ${res.status}`,
    );
  }

  return (await res.json()) as UploadedDriveFile;
}
````

#### File: `src/lib/memoryStore.ts`

````ts
import type {ChatMessage, ReferenceNote, UserFact} from '../types';

const FACTS_KEY = 'surakshavoice.memory.facts.v1';
const NOTES_KEY = 'surakshavoice.memory.notes.v1';

export interface HistoryWindowEntry {
  index: number;
  role: 'user' | 'assistant';
  content: string;
  latencyMs?: number;
  inWindow: boolean;
}

export interface ConversationWindowResult {
  turnCount: number;
  windowSize: number;
  historyEnabled: boolean;
  messagesInPromptCount: number;
  windowMessages: Array<{role: 'user' | 'assistant'; content: string}>;
  overflowMessages: ChatMessage[];
  entries: HistoryWindowEntry[];
}

/**
 * Tier 1: Short-term sliding window (mirrors SIP Lab get_history_window()).
 */
export function get_history_window(
  conversation: ChatMessage[],
  windowSize = 4,
  historyEnabled = true,
): ConversationWindowResult {
  const clean = conversation.filter((m) => !m.error && m.text.trim().length > 0);
  const maxMessages = Math.max(0, windowSize * 2);
  const startIdx = historyEnabled ? Math.max(0, clean.length - maxMessages) : clean.length;

  const entries: HistoryWindowEntry[] = clean.map((m, idx) => ({
    index: idx,
    role: m.role,
    content: m.text,
    latencyMs: m.latencyMs,
    inWindow: historyEnabled && idx >= startIdx,
  }));

  const windowMessages = entries
    .filter((e) => e.inWindow)
    .map((e) => ({role: e.role, content: e.content}));

  const overflowMessages = clean.slice(0, startIdx);

  return {
    turnCount: Math.floor(clean.length / 2),
    windowSize,
    historyEnabled,
    messagesInPromptCount: windowMessages.length + 1,
    windowMessages,
    overflowMessages,
    entries,
  };
}

/**
 * Tier 2: Conversation summarization over messages evicted from the sliding window.
 */
export function summarizeOverflowTurns(overflowMessages: ChatMessage[], existingSummary = ''): string {
  if (overflowMessages.length === 0) return existingSummary.trim();
  const userPoints = overflowMessages
    .filter((m) => m.role === 'user')
    .map((m) => m.text.trim())
    .slice(-4);
  const assistantActions = overflowMessages
    .filter((m) => m.role === 'assistant')
    .map((m) => m.text.trim().split(/[.!?।]/)[0])
    .filter(Boolean)
    .slice(-3);

  const parts: string[] = [];
  if (existingSummary.trim()) parts.push(existingSummary.trim());
  if (userPoints.length > 0) parts.push(`User mentioned: ${userPoints.join(' | ')}`);
  if (assistantActions.length > 0) parts.push(`Assistant guided: ${assistantActions.join(' | ')}`);

  return parts.join(' ').slice(0, 600);
}

/**
 * Tier 3: Automatic long-term user fact extractor from natural spoken utterances.
 */
export function extractUserFactsFromTurn(userText: string, existing: UserFact[]): UserFact[] {
  const next = [...existing];
  const now = Date.now();
  const upsert = (key: string, value: string) => {
    const cleanVal = value.trim();
    if (!cleanVal) return;
    const idx = next.findIndex((f) => f.key.toLowerCase() === key.toLowerCase());
    if (idx >= 0) {
      next[idx] = {...next[idx], value: cleanVal, updatedAt: now};
    } else {
      next.unshift({
        id: `fact-${now}-${Math.random().toString(36).slice(2, 6)}`,
        key,
        value: cleanVal,
        source: 'extracted',
        updatedAt: now,
      });
    }
  };

  const nameMatch = userText.match(/(?:my name is|mera naam|i am|this is)\s+([A-Z][a-zA-Z]{2,20})/i);
  if (nameMatch?.[1] && !['calling', 'facing', 'reporting', 'asking'].includes(nameMatch[1].toLowerCase())) {
    upsert('Caller Name', nameMatch[1]);
  }

  const cityMatch = userText.match(/(?:i live in|i am in|from)\s+(Mumbai|Delhi|Bengaluru|Bangalore|Hyderabad|Chennai|Pune|Kolkata|Jaipur|Gwalior|Lucknow|Noida|Gurugram)\b/i);
  if (cityMatch?.[1]) {
    upsert('City', cityMatch[1]);
  }

  const bankMatch = userText.match(/\b(SBI|HDFC|ICICI|Axis|Kotak|PNB|Canara|Bank of Baroda|PhonePe|Google Pay|Paytm|BHIM)\b/i);
  if (bankMatch?.[1]) {
    upsert('Primary Bank or App', bankMatch[1]);
  }

  if (/\b(hindi only|hindi me|hindi mein)\b/i.test(userText)) {
    upsert('Language Preference', 'Hindi');
  } else if (/\bhinglish\b/i.test(userText)) {
    upsert('Language Preference', 'Hinglish');
  }

  return next.slice(0, 30);
}

/**
 *Tier 4: Permanent reference notes (seeded cleanly + full CRUD).
 */
export const DEFAULT_REFERENCE_NOTES: ReferenceNote[] = [
  {
    id: 'note-1930-checklist',
    title: 'Golden Hour 1930 Checklist',
    content: 'Keep UTR reference number, bank name, debited amount, exact timestamp, and suspect VPA ready before dialing 1930 or filing on cybercrime.gov.in.',
    pinned: true,
    updatedAt: Date.now(),
  },
  {
    id: 'note-never-share',
    title: 'Zero-Share Security Rule',
    content: 'No bank officer, RBI, NPCI, or police agency ever asks for OTP, UPI PIN, ATM PIN, CVV, or remote screen-share access to reverse or verify a payment.',
    pinned: true,
    updatedAt: Date.now(),
  },
];

export function loadUserFacts(): UserFact[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FACTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as UserFact[]) : [];
  } catch {
    return [];
  }
}

export function saveUserFacts(facts: UserFact[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FACTS_KEY, JSON.stringify(facts.slice(0, 40)));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadReferenceNotes(): ReferenceNote[] {
  if (typeof window === 'undefined') return DEFAULT_REFERENCE_NOTES;
  try {
    const raw = window.localStorage.getItem(NOTES_KEY);
    if (!raw) {
      window.localStorage.setItem(NOTES_KEY, JSON.stringify(DEFAULT_REFERENCE_NOTES));
      return DEFAULT_REFERENCE_NOTES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as ReferenceNote[]) : DEFAULT_REFERENCE_NOTES;
  } catch {
    return DEFAULT_REFERENCE_NOTES;
  }
}

export function saveReferenceNotes(notes: ReferenceNote[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearMemoryStores(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(FACTS_KEY);
  } catch {
    // Ignore
  }
}

export function buildMemoryContextString(params: {
  summary?: string;
  facts: UserFact[];
  notes: ReferenceNote[];
}): string {
  const sections: string[] = [];
  if (params.summary?.trim()) {
    sections.push(`Earlier conversation summary: ${params.summary.trim()}`);
  }
  if (params.facts.length > 0) {
    sections.push(
      `Known user facts: ${params.facts.map((f) => `${f.key}=${f.value}`).join('; ')}`,
    );
  }
  const pinnedNotes = params.notes.filter((n) => n.pinned);
  if (pinnedNotes.length > 0) {
    sections.push(
      `Pinned reference notes: ${pinnedNotes.map((n) => `${n.title}: ${n.content}`).join(' | ')}`,
    );
  }
  return sections.join('\n');
}

export function show_conversation(
  conversation: ChatMessage[],
  windowSize = 4,
  historyEnabled = true,
): string {
  const win = get_history_window(conversation, windowSize, historyEnabled);
  const header = `Turn ${win.turnCount} | History: ${historyEnabled ? 'ON' : 'OFF'} | Window: ${windowSize} turns | Messages in prompt: ${win.messagesInPromptCount} (incl. system)`;
  const lines = win.entries.map((e) => {
    const tag = e.inWindow ? '' : ' (outside window)';
    const lat = e.role === 'assistant' && e.latencyMs !== undefined ? ` (${e.latencyMs} ms)` : '';
    return `${e.role === 'user' ? 'You' : 'SurakshaVoice'}: ${e.content}${lat}${tag}`;
  });
  return `${header}\n---\n${lines.join('\n')}`;
}
````

#### File: `src/lib/pdfExport.ts`

````ts
import {jsPDF} from 'jspdf';
import {
  BEGINNER_GUIDE_CATEGORIES,
  BEGINNER_GUIDE_META,
  BEGINNER_GUIDE_TOPICS,
} from './beginnerGuide';
import {PROJECT_REPORT_META, PROJECT_REPORT_SECTIONS} from './projectReport';

const PAGE_W = 210; // A4 width in mm
const PAGE_H = 297; // A4 height in mm
const MARGIN_X = 16;
const MARGIN_TOP = 18;
const MARGIN_BOTTOM = 18;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const BOTTOM_Y = PAGE_H - MARGIN_BOTTOM;

/**
 * Normalises Unicode punctuation/symbols so built-in jsPDF Helvetica fonts render every glyph cleanly.
 */
export function toPdfSafeText(input: string): string {
  return input
    .replace(/₹/g, 'Rs. ')
    .replace(/→/g, '->')
    .replace(/←/g, '<-')
    .replace(/—/g, '--')
    .replace(/–/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/×/g, 'x')
    .replace(/·/g, '|')
    .replace(/…/g, '...')
    .replace(/•/g, '*')
    .replace(/।/g, '.')
    .replace(/\u00a0/g, ' ')
    .replace(/[^\x20-\x7E\n]/g, '');
}

interface Cursor {
  y: number;
}

function ensureSpace(doc: jsPDF, cursor: Cursor, neededMm: number): void {
  if (cursor.y + neededMm > BOTTOM_Y) {
    doc.addPage();
    cursor.y = MARGIN_TOP;
  }
}

function writeWrappedParagraph(
  doc: jsPDF,
  cursor: Cursor,
  text: string,
  options: {
    x?: number;
    width?: number;
    fontSize?: number;
    lineHeight?: number;
    style?: 'normal' | 'bold' | 'italic';
    color?: [number, number, number];
    gapAfter?: number;
  } = {},
): void {
  const x = options.x ?? MARGIN_X;
  const width = options.width ?? CONTENT_W;
  const fontSize = options.fontSize ?? 10;
  const lineHeight = options.lineHeight ?? 4.8;
  const style = options.style ?? 'normal';
  const color = options.color ?? [30, 41, 59];
  const gapAfter = options.gapAfter ?? 2.5;

  doc.setFont('helvetica', style);
  doc.setFontSize(fontSize);
  doc.setTextColor(color[0], color[1], color[2]);

  const safe = toPdfSafeText(text);
  const lines = doc.splitTextToSize(safe, width) as string[];

  for (const line of lines) {
    ensureSpace(doc, cursor, lineHeight + 1);
    doc.text(line, x, cursor.y);
    cursor.y += lineHeight;
  }
  cursor.y += gapAfter;
}

function writeLabeledBlock(
  doc: jsPDF,
  cursor: Cursor,
  label: string,
  body: string,
  options: {
    x?: number;
    width?: number;
    labelColor?: [number, number, number];
    gapAfter?: number;
  } = {},
): void {
  const x = options.x ?? MARGIN_X;
  const width = options.width ?? CONTENT_W;
  const labelColor = options.labelColor ?? [29, 78, 216];
  const safeBody = toPdfSafeText(body);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  const labelText = `${toPdfSafeText(label)}: `;
  const labelW = doc.getTextWidth(labelText);

  doc.setFont('helvetica', 'normal');
  const firstLineAvail = Math.max(30, width - labelW);
  const firstSplit = doc.splitTextToSize(safeBody, firstLineAvail) as string[];
  const firstLine = firstSplit[0] ?? '';
  const remainingText = safeBody.slice(firstLine.length).trimStart();
  const restLines = remainingText ? (doc.splitTextToSize(remainingText, width) as string[]) : [];

  ensureSpace(doc, cursor, 10);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(labelColor[0], labelColor[1], labelColor[2]);
  doc.text(labelText, x, cursor.y);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 41, 59);
  doc.text(firstLine, x + labelW, cursor.y);
  cursor.y += 4.6;

  for (const line of restLines) {
    ensureSpace(doc, cursor, 5.2);
    doc.text(line, x, cursor.y);
    cursor.y += 4.6;
  }
  cursor.y += options.gapAfter ?? 2.2;
}

function stampFooters(doc: jsPDF, footerTitle: string): void {
  const totalPages = doc.getNumberOfPages();
  const safeTitle = toPdfSafeText(footerTitle);
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.line(MARGIN_X, PAGE_H - 13, PAGE_W - MARGIN_X, PAGE_H - 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(safeTitle, MARGIN_X, PAGE_H - 8.5);
    const pageLabel = `Page ${p} of ${totalPages}`;
    const labelW = doc.getTextWidth(pageLabel);
    doc.text(pageLabel, PAGE_W - MARGIN_X - labelW, PAGE_H - 8.5);
  }
}

export function buildBeginnerGuidePdfDoc(): jsPDF {
  const doc = new jsPDF({orientation: 'portrait', unit: 'mm', format: 'a4'});
  const cursor: Cursor = {y: MARGIN_TOP};

  // Top banner
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(29, 78, 216);
  doc.text(
    toPdfSafeText(`${BEGINNER_GUIDE_META.institution} | ${BEGINNER_GUIDE_META.department}`),
    MARGIN_X,
    cursor.y,
  );
  cursor.y += 6.5;

  writeWrappedParagraph(doc, cursor, BEGINNER_GUIDE_META.title, {
    fontSize: 18,
    lineHeight: 7.2,
    style: 'bold',
    color: [15, 23, 42],
    gapAfter: 2,
  });

  writeWrappedParagraph(doc, cursor, BEGINNER_GUIDE_META.subtitle, {
    fontSize: 10.5,
    lineHeight: 4.8,
    color: [71, 85, 105],
    gapAfter: 3,
  });

  // Beginner Welcome Box
  const introBoxText = toPdfSafeText(
    `${BEGINNER_GUIDE_META.audienceNote} Author: ${BEGINNER_GUIDE_META.author}. Use this reference whenever you see an unfamiliar word or slider in Settings or Report & Lab.`,
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.2);
  const introLines = doc.splitTextToSize(introBoxText, CONTENT_W - 8) as string[];
  const introBoxH = introLines.length * 4.4 + 6;
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(MARGIN_X, cursor.y, CONTENT_W, introBoxH, 2, 2, 'FD');
  doc.setTextColor(30, 58, 138);
  let boxY = cursor.y + 5.2;
  for (const line of introLines) {
    doc.text(line, MARGIN_X + 4, boxY);
    boxY += 4.4;
  }
  cursor.y += introBoxH + 6;

  // Quick Index Overview
  writeWrappedParagraph(doc, cursor, 'Contents at a Glance (24 Terms & Parameters)', {
    fontSize: 11.5,
    lineHeight: 5.2,
    style: 'bold',
    color: [15, 23, 42],
    gapAfter: 2,
  });

  for (const cat of BEGINNER_GUIDE_CATEGORIES) {
    const items = BEGINNER_GUIDE_TOPICS.filter((t) => t.category === cat);
    const summaryLine = `${cat}: ${items.map((t) => `${t.number}. ${t.term.split('(')[0].trim()}`).join(' | ')}`;
    writeWrappedParagraph(doc, cursor, summaryLine, {
      fontSize: 8.5,
      lineHeight: 4.1,
      color: [51, 65, 85],
      gapAfter: 1.5,
    });
  }

  cursor.y += 3;
  doc.setDrawColor(203, 213, 225);
  doc.line(MARGIN_X, cursor.y, PAGE_W - MARGIN_X, cursor.y);
  cursor.y += 6;

  let activeCategory = '';

  for (const topic of BEGINNER_GUIDE_TOPICS) {
    if (topic.category !== activeCategory) {
      activeCategory = topic.category;
      ensureSpace(doc, cursor, 18);
      doc.setFillColor(15, 23, 42);
      doc.roundedRect(MARGIN_X, cursor.y, CONTENT_W, 8.5, 1.5, 1.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(255, 255, 255);
      doc.text(toPdfSafeText(`SECTION: ${activeCategory.toUpperCase()}`), MARGIN_X + 3.5, cursor.y + 5.7);
      cursor.y += 12.5;
    }

    ensureSpace(doc, cursor, 32);

    // Topic heading + tag
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(29, 78, 216);
    doc.text(toPdfSafeText(`${topic.category.toUpperCase()} | ${topic.shortTag.toUpperCase()}`), MARGIN_X, cursor.y);
    cursor.y += 4.3;

    writeWrappedParagraph(doc, cursor, `${topic.number}. ${topic.term}`, {
      fontSize: 12,
      lineHeight: 5.4,
      style: 'bold',
      color: [15, 23, 42],
      gapAfter: 2,
    });

    writeLabeledBlock(doc, cursor, 'Plain Definition', topic.plainDefinition, {
      labelColor: [15, 23, 42],
    });
    writeLabeledBlock(doc, cursor, 'Simple Analogy', topic.analogy, {
      labelColor: [3, 105, 161],
    });
    writeLabeledBlock(doc, cursor, 'How SurakshaVoice Uses It', topic.howAppUsesIt, {
      labelColor: [29, 78, 216],
    });

    if (topic.parameters && topic.parameters.length > 0) {
      const paramLines: string[] = [];
      for (const p of topic.parameters) {
        const line = `* ${p.name} [${p.rangeAndDefault}]: ${p.whatItDoes}`;
        const split = doc.splitTextToSize(toPdfSafeText(line), CONTENT_W - 8) as string[];
        paramLines.push(...split);
      }
      const boxHeight = paramLines.length * 4.3 + 9;
      ensureSpace(doc, cursor, boxHeight + 2);
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(MARGIN_X, cursor.y, CONTENT_W, boxHeight, 1.5, 1.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(15, 23, 42);
      doc.text('Parameters & Settings Inside This Feature:', MARGIN_X + 3.5, cursor.y + 4.8);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.6);
      doc.setTextColor(51, 65, 85);
      let py = cursor.y + 9.2;
      for (const pl of paramLines) {
        doc.text(pl, MARGIN_X + 4, py);
        py += 4.3;
      }
      cursor.y += boxHeight + 2.8;
    }

    // Concrete Example Box
    const exLines = doc.splitTextToSize(
      toPdfSafeText(`Example: ${topic.example}`),
      CONTENT_W - 9,
    ) as string[];
    const exHeight = exLines.length * 4.4 + 5;
    ensureSpace(doc, cursor, exHeight + 4);
    doc.setFillColor(239, 246, 255);
    doc.rect(MARGIN_X, cursor.y, CONTENT_W, exHeight, 'F');
    doc.setFillColor(29, 78, 216);
    doc.rect(MARGIN_X, cursor.y, 1.4, exHeight, 'F');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.9);
    doc.setTextColor(15, 23, 42);
    let ey = cursor.y + 4.6;
    for (const el of exLines) {
      doc.text(el, MARGIN_X + 4.2, ey);
      ey += 4.4;
    }
    cursor.y += exHeight + 4.5;

    doc.setDrawColor(226, 232, 240);
    doc.line(MARGIN_X, cursor.y, PAGE_W - MARGIN_X, cursor.y);
    cursor.y += 5;
  }

  stampFooters(doc, "SurakshaVoice -- Beginner's Complete Technical & Parameter Guide");
  return doc;
}

export function downloadBeginnerGuidePdf(): void {
  const doc = buildBeginnerGuidePdfDoc();
  doc.save('SurakshaVoice_Beginner_Explained_Guide.pdf');
}

function drawTable(
  doc: jsPDF,
  cursor: Cursor,
  headers: string[],
  rows: string[][],
): void {
  const colCount = Math.max(1, headers.length);
  const colW = CONTENT_W / colCount;

  const renderRow = (cells: string[], isHeader: boolean) => {
    doc.setFont('helvetica', isHeader ? 'bold' : 'normal');
    doc.setFontSize(8.3);
    const wrappedCells = cells.map(
      (cell) => doc.splitTextToSize(toPdfSafeText(cell), colW - 4) as string[],
    );
    const maxLines = Math.max(1, ...wrappedCells.map((l) => l.length));
    const rowH = maxLines * 4.0 + 4.2;

    ensureSpace(doc, cursor, rowH + 2);

    if (isHeader) {
      doc.setFillColor(241, 245, 249);
      doc.rect(MARGIN_X, cursor.y, CONTENT_W, rowH, 'F');
    }

    doc.setDrawColor(203, 213, 225);
    for (let c = 0; c < colCount; c++) {
      const cx = MARGIN_X + c * colW;
      doc.rect(cx, cursor.y, colW, rowH, 'S');
      doc.setTextColor(isHeader ? 15 : 51, isHeader ? 23 : 65, isHeader ? 42 : 85);
      let ty = cursor.y + 4.3;
      for (const line of wrappedCells[c] || []) {
        doc.text(line, cx + 2, ty);
        ty += 4.0;
      }
    }
    cursor.y += rowH;
  };

  renderRow(headers, true);
  for (const row of rows) {
    renderRow(row, false);
  }
  cursor.y += 4;
}

export function buildFinalReportPdfDoc(): jsPDF {
  const doc = new jsPDF({orientation: 'portrait', unit: 'mm', format: 'a4'});
  const cursor: Cursor = {y: MARGIN_TOP};

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(29, 78, 216);
  doc.text(
    toPdfSafeText(`${PROJECT_REPORT_META.institution} | ${PROJECT_REPORT_META.department}`),
    MARGIN_X,
    cursor.y,
  );
  cursor.y += 6.5;

  writeWrappedParagraph(doc, cursor, PROJECT_REPORT_META.title, {
    fontSize: 18,
    lineHeight: 7.2,
    style: 'bold',
    color: [15, 23, 42],
    gapAfter: 2,
  });

  writeWrappedParagraph(doc, cursor, PROJECT_REPORT_META.subtitle, {
    fontSize: 10.5,
    lineHeight: 4.8,
    color: [71, 85, 105],
    gapAfter: 3,
  });

  const metaLines = [
    `Programme: ${PROJECT_REPORT_META.programme}`,
    `Submitted By: ${PROJECT_REPORT_META.submittedBy} | Date: ${PROJECT_REPORT_META.dateLabel}`,
    `Faculty Mentor: ${PROJECT_REPORT_META.facultyMentor} | Student Mentors: ${PROJECT_REPORT_META.studentMentors}`,
  ];
  for (const m of metaLines) {
    writeWrappedParagraph(doc, cursor, m, {
      fontSize: 8.8,
      lineHeight: 4.2,
      color: [51, 65, 85],
      gapAfter: 1,
    });
  }

  cursor.y += 2;
  doc.setDrawColor(29, 78, 216);
  doc.setLineWidth(0.5);
  doc.line(MARGIN_X, cursor.y, PAGE_W - MARGIN_X, cursor.y);
  doc.setLineWidth(0.2);
  cursor.y += 6;

  for (const sec of PROJECT_REPORT_SECTIONS) {
    ensureSpace(doc, cursor, 16);
    writeWrappedParagraph(doc, cursor, `${sec.number}. ${sec.title}`, {
      fontSize: 13,
      lineHeight: 5.8,
      style: 'bold',
      color: [15, 23, 42],
      gapAfter: 1.5,
    });

    for (const p of sec.paragraphs) {
      writeWrappedParagraph(doc, cursor, p, {
        fontSize: 9.6,
        lineHeight: 4.6,
        color: [30, 41, 59],
        gapAfter: 2.2,
      });
    }

    if (sec.bullets && sec.bullets.length > 0) {
      for (const b of sec.bullets) {
        writeWrappedParagraph(doc, cursor, `* ${b}`, {
          x: MARGIN_X + 3,
          width: CONTENT_W - 3,
          fontSize: 9.3,
          lineHeight: 4.5,
          color: [30, 41, 59],
          gapAfter: 1.8,
        });
      }
      cursor.y += 1.5;
    }

    if (sec.table) {
      drawTable(doc, cursor, sec.table.headers, sec.table.rows);
    }

    cursor.y += 2;
  }

  stampFooters(doc, 'SurakshaVoice -- Final Project Report (MITS Gwalior | SIP 2026)');
  return doc;
}

export function downloadFinalReportPdf(): void {
  const doc = buildFinalReportPdfDoc();
  doc.save('SurakshaVoice_Final_Project_Report.pdf');
}
````

#### File: `src/lib/projectReport.ts`

````ts
export interface ReportSection {
  id: string;
  number: string;
  title: string;
  summary: string;
  paragraphs: string[];
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export const PROJECT_REPORT_META = {
  title: 'SurakshaVoice — Final Project Report',
  subtitle:
    'Voice-First Bilingual AI Assistant & Deterministic UPI Fraud Protection Workbench for India',
  institution: 'Madhav Institute of Technology & Science (MITS), Gwalior (M.P.)',
  department: 'Department of Internet of Things (IoT)',
  programme: 'Skill Internship Programme (SIP 2026) — AI-Powered Voice Agents',
  submittedBy: 'Raghav Parashar (BTAI25O1104)',
  facultyMentor: 'Dr. Aftab Ahmed Ansari',
  studentMentors: 'Piyush Paliya, Sneha Narwaria, Tamanna Sharma',
  dateLabel: '18 December 2026',
};

export const PROJECT_REPORT_SECTIONS: ReportSection[] = [
  {
    id: 'introduction',
    number: '1',
    title: 'Introduction',
    summary:
      'Motivation, the UPI golden-hour reporting crisis, and why voice-first vernacular AI outperforms multi-level IVR menus.',
    paragraphs: [
      'Digital payments via Unified Payments Interface (UPI) have become India’s primary financial rail, yet rapid adoption has been accompanied by a steep rise in social-engineering fraud—fake customer-care calls, QR collect scams, screen-sharing remote access traps, OTP/PIN phishing, and digital arrest coercion. During FY 2024–25 and FY 2026 (through November), national cyber fraud monitoring recorded millions of high-urgency incidents accounting for hundreds of crores in losses, while rural inclusion barriers (75% non-adoption reported in NCAER 2025 studies) leave first-time users especially vulnerable.',
      'In financial fraud response, recovery depends heavily on the first 60 minutes—known as the "golden hour"—during which reporting on India’s 1930 National Cyber Crime Helpline or the NCRP portal (cybercrime.gov.in) enables lien marking before funds are siphoned across mule accounts. Traditional banking support forces panicked victims through slow, English-heavy touch-tone IVR trees ("Press 1 for…"), causing critical delays or abandonment.',
      'SurakshaVoice addresses this gap as a mobile-first, bilingual (Hindi, Hinglish, and Indian English) voice assistant built around a cascaded pipeline: Audio -> Automatic Speech Recognition (ASR) -> Large Language Model (LLM) + Deterministic Guardrails -> Text-to-Speech (TTS) -> Speaker, complete with real-time streaming, hands-free speak-to-interrupt (barge-in), and a sandboxed Indian bank freeze confirmation workflow.',
    ],
    bullets: [
      'Primary Focus: Single-tap voice orb with sub-second response initiation, live streaming transcription, and instant barge-in cancellation.',
      'Deterministic Banking Boundary: Simulated bank accounts (SBI, HDFC, ICICI, Suraksha UPI) demonstrate voice-initiated freeze confirmation without touching real money or collecting sensitive PIN/OTP/CVV credentials.',
      'Golden-Hour Escalation: Surfaces direct call-1930 and cybercrime.gov.in action links alongside step-by-step containment guidance.',
    ],
  },
  {
    id: 'literature-review',
    number: '2',
    title: 'Literature Review',
    summary:
      'Synthesis of SIP 2026 voice-agent foundations, cascaded vs. end-to-end speech architectures, prompt determinism, and regulatory guardrails.',
    paragraphs: [
      'Recent conversational AI research contrasts monolithic speech-to-speech end-to-end models against modular cascaded voice pipelines (Mic -> ASR -> LLM -> TTS -> Speaker). While end-to-end audio models reduce intermediate hops, regulated domains such as banking and fraud triage require strict auditability, inspectable transcripts, deterministic input redaction, and tool-execution guardrails at each stage boundary.',
      'Course foundations from SIP 2026 (Sessions 1–4 and Days 5–9) empirically establish four key design principles that shape SurakshaVoice: (1) Automatic Speech Recognition dominates turnkey latency in batch pipelines unless streaming/VAD segmentation is used; (2) Text normalisation (currency, dates, ordinals, acronyms) and Grapheme-to-Phoneme (G2P) preprocessing prevent acoustic models from misreading symbols; (3) Voice-optimized system prompts eliminate Markdown, asterisks, and long bulleted prose that TTS engines literally vocalize; and (4) Sliding-window memory capping (WINDOW = 4 turn pairs) prevents linear context inflation from slowing Time-To-First-Token (TTFT).',
      'Building on OpenAI Whisper (Radford et al., via faster-whisper int8 CPU inference with Silero VAD), browser Web Speech APIs, Google Gemini Flash Lite streaming interactions, and Retrieval-Augmented Generation (RAG) over verified Reserve Bank of India (RBI), NPCI, and 1930 standard operating procedures, SurakshaVoice bridges classroom theory with resilient mobile web execution.',
    ],
    table: {
      headers: ['Focus Area', 'Prior / Course Approach', 'Limitation Addressed in SurakshaVoice'],
      rows: [
        [
          'Speech Capture',
          'Batch SpeechRecognition with interimResults=false (~26.3 s recorded turn)',
          'Live interim streaming + automatic MediaRecorder fallback when iframe Web Speech errors',
        ],
        [
          'Reasoning & Prompting',
          'Generic chatbot prompts producing ~91–187 word Markdown lists',
          'Spoken-style prompt + voice_analysis() linter keeping replies concise (~25–40 words)',
        ],
        [
          'Memory Scaling',
          'Unbounded conversation history inflating latency from 627 ms to 2,453 ms',
          'Sliding window (4 pairs) + overflow summarisation + extracted facts + pinned notes',
        ],
        [
          'Speech Output',
          'Single blocking TTS call vulnerable to upstream cloud timeouts',
          'Sentence-chunked gTTS server proxy (~206 ms) with 3.5 s timeout & instant SpeechSynthesis fallback',
        ],
      ],
    },
  },
  {
    id: 'components-and-tools',
    number: '3',
    title: 'Components and Tools Used',
    summary:
      'Complete frontend, backend, speech processing, LLM reasoning, authentication, and Python offline lab instrumentation stack.',
    paragraphs: [
      'SurakshaVoice is engineered as a full-stack TypeScript web application powered by Vite, React 19, and an Express API server, paired with a companion Python Voice Lab suite implementing the local faster-whisper, text normaliser, G2P phoneme, and Mel-spectrogram algorithms from SIP 2026.',
    ],
    table: {
      headers: ['Layer / Module', 'Technology / Library', 'Role in SurakshaVoice'],
      rows: [
        ['Frontend UI & PWA', 'React 19, TypeScript, Tailwind CSS v4, Vite, vite-plugin-pwa', 'Mobile-first liquid-glass interface, offline caching, responsive layout'],
        ['Server & Proxy API', 'Node.js, Express 4, tsx, @google/genai SDK', 'Secure server-side proxy for Gemini, OpenAI, gTTS proxy, and /api/chat/stream SSE'],
        ['STT Engines', 'Browser Web Speech API, MediaRecorder WebM -> Gemini / Whisper API, faster-whisper', 'Multi-engine bilingual Hindi/Hinglish/en-IN transcription with automatic iframe fallback'],
        ['LLM Brain & RAG', 'gemini-3.5-flash-lite, gemini-4-hydrogen, gpt-4o-mini + Gemini Embeddings', 'Low-latency streaming reasoning, A/B prompt testing, 10-step RAG grounding'],
        ['TTS & Audio DSP', 'Google Translate TTS Proxy, Web SpeechSynthesis, Piper/Coqui/ElevenLabs adapters, Web Audio API', 'Natural Indian English & Hindi synthesis, LMS acoustic AEC/RMS VAD barge-in monitor'],
        ['Python Voice Lab', 'Python 3, faster-whisper, librosa, scipy, numpy, matplotlib, gTTS', 'Reproducible Colab/local verification for Mel-spectrograms & Whisper VAD'],
        ['Cloud Workspace Export', 'Firebase Auth (GoogleAuthProvider) + Google Drive API v3', 'In-memory OAuth token sign-in and confirmed multipart Google Doc report upload'],
      ],
    },
  },
  {
    id: 'system-design',
    number: '4',
    title: 'System Design and Architecture',
    summary:
      'Cascaded voice pipeline, eight-state finite state machine, deterministic fraud workflow boundary, and four-tier memory topology.',
    paragraphs: [
      'SurakshaVoice implements an explicit cascaded architecture rather than an opaque end-to-end model. Each stage communicates through strongly typed contracts so latency, safety policies, and provider fallbacks remain independently observable and testable.',
      'Turn lifecycle is governed by an eight-state finite state machine (`idle`, `listening`, `recording`, `transcribing`, `thinking`, `speaking`, `interrupted`, `error`) enforced in src/lib/voiceStateMachine.ts. An invariant watchdog guarantees that committed assistant responses transition immediately out of `thinking` via `FIRST_AUDIO_BYTE` or `PLAYBACK_COMPLETE`, preventing UI lockups even if an upstream speech server stalls.',
      'For Indian banking realism without security hazards, the Simulated Indian Bank Engine (src/lib/bankDemoEngine.ts) runs strictly client-side and deterministically alongside conversational AI: requesting a freeze moves the sandbox state to `pending_confirmation` (`CONFIRM FREEZE`), and only an explicit confirmation utterance ("Haan freeze karo") or button click flips the demo status to `FROZEN` and generates a non-financial `DEMO-SV-...` reference tag.',
    ],
    bullets: [
      '4-Tier Conversation Memory: (1) Sliding History Window (last k pairs), (2) Overflow Turn Summariser, (3) Auto-extracted User Facts, and (4) Pinned Reference Notes.',
      '10-Step Grounded RAG Engine: Document ingestion, configurable overlap chunking, Gemini embedding with local bag-of-words cosine fallback, keyword+vector hybrid reranking, and inline source citations.',
      'PII / Credential Firewall: detectSensitiveInput() redacts accidental 12-digit Aadhaar-like sequences, 16-digit card numbers, CVVs, PINs, or OTPs before messages reach any remote LLM.',
    ],
  },
  {
    id: 'methodology',
    number: '5',
    title: 'Methodology and Working Principle',
    summary:
      'End-to-end execution flow from microphone capture and noise suppression to SSE LLM streaming, sentence-chunked TTS, and voice barge-in.',
    paragraphs: [
      '1. Speech Capture & Resilience: Pressing the central Voice Orb unlocks HTML5/Web Audio playback synchronously inside the user gesture and initiates Web Speech recognition (hi-IN or en-IN). If running inside a restricted mobile WebView/iframe where Web Speech raises `network` or `service-not-allowed`, the hook seamlessly transitions to `MediaRecorder` WebM capture routed to `/api/transcribe`.',
      '2. Pre-LLM Deterministic Guardrails: The transcript passes through `detectSensitiveInput()` for credential redaction and `assessFraudIntent()` (keyword + signal scoring across unauthorized UPI, QR collect scams, OTP phishing, remote access apps, fake helplines, and digital arrest). Simultaneously, `processBankDemoTurn()` updates the synthetic bank state machine.',
      '3. Streaming LLM Reasoning & Tool Routing: Everyday queries stream directly in a single call to `ai.interactions.create({ stream: true })` over Server-Sent Events (`/api/chat/stream`), cutting first-token latency in half. High-risk fraud queries selectively invoke deterministic tool traces (`lookup_1930_sop`, `fraud_risk_checklist`) within an 18-second stream watchdog.',
      '4. Text Normalisation & Chunked TTS: Before synthesis, text passes through `normalizeIndianSpeechText()` expanding rupees (`Rs. 45,000`), times (`5pm`), ordinals, abbreviations, and `1930` ("nineteen thirty"). Sentence boundaries (`. ! ? ।` under 175 chars) enqueue immediately to `/api/tts` (prioritising the ~206 ms server gTTS proxy with a 3.5 s abort guard) and fall back instantaneously to `window.speechSynthesis` if offline or blocked.',
      '5. Hands-Free Barge-In: While speaking, an optional Web Audio RMS monitor polls microphone energy with echo cancellation enabled. Sustained speech above threshold triggers `BARGE_IN`, halting active audio output and returning the turn directly to `listening`.',
    ],
  },
  {
    id: 'implementation-setup',
    number: '6',
    title: 'Implementation and Experimental Setup',
    summary:
      'Full-stack workspace layout, backend API routes, Engineering Studio modules, and deterministic test suites.',
    paragraphs: [
      'The production web application runs Express on port 3000 with Vite middleware during development and serves static compiled assets in production. Sensitive API credentials (`GEMINI_API_KEY`, optional `OPENAI_API_KEY`, `ELEVENLABS_API_KEY`) remain strictly server-side behind `/api/health`, `/api/chat`, `/api/chat/stream`, `/api/transcribe`, `/api/tts`, and `/api/embed`. Client-side Google Drive integration uses Firebase Auth (`GoogleAuthProvider`) scoped solely to `https://www.googleapis.com/auth/drive.file`, retaining the OAuth token strictly in RAM (never in browser storage) and requiring explicit modal confirmation before writing to Drive.',
      'The integrated Report & Engineering Lab view (`StudioView`) reproduces every SIP 2026 classroom experiment interactively inside the web workspace: RAG document ingestion & hybrid search, Prompt A/B comparison and tool calling, Text Normaliser + ARPAbet G2P phoneme tables, real-time Audio & 80-band Mel-Spectrogram DSP canvas plotting, live Evaluation & Latency benchmarks, an Architecture Deck, and this 9-section Project Report.',
    ],
    bullets: [
      'Automated Unit Test Suites: TypeScript test suites executed via `npx --yes tsx --test src/lib/*.test.ts` validating text normalisation, G2P fallbacks, fraud triage, synthetic bank two-step freeze state transitions, RAG chunking/memory windowing, RMS barge-in math, and report integrity.',
      'Python Lab Test Suite: `python3 -m unittest python_voice_lab/test_suite.py -v` verifying Whisper wrapper helpers (`_patched_av_open`), signal generation, normaliser parity, and voice analysis metrics.',
      'Browser Verification: Headless Chromium checks at both desktop (1440x900) and mobile (390x844) viewports verifying responsive layout, state exit from `thinking`, expandable bank card behavior, and live API health.',
    ],
  },
  {
    id: 'results-observations',
    number: '7',
    title: 'Results and Observations',
    summary:
      'Measured latency profiles, root-cause diagnosis of upstream TTS stall, prompt brevity ratios, and Mel-spectrogram verification.',
    paragraphs: [
      'End-to-end profiling uncovered why earlier mobile turns froze on "Thinking": in `auto` TTS mode, calling experimental `gemini-3.8-flash-lite-tts` stalled for 22,024 ms before returning `HTTP 504 UPSTREAM_TIMEOUT`, while client `fetch("/api/tts")` lacked an abort timer and awaited playback completion before leaving the `thinking` state. Reordering `/api/tts` to prioritise the verified ~206 ms Indian/Hindi gTTS HTTP proxy, clamping `callGemini()` retries, adding a 3.5 s client TTS abort + 2.0 s autoplay guard, and dispatching `FIRST_AUDIO_BYTE` immediately upon LLM text commit eliminated the hang completely.',
      'Measured benchmark results from both SIP 2026 reference notebooks and live SurakshaVoice server instrumentation confirm that prompt conciseness and bounded history dictate real-world responsiveness far more than raw parameter count.',
    ],
    table: {
      headers: ['Experiment / Subsystem', 'Observed Measurement', 'Key Engineering Insight'],
      rows: [
        [
          'Live Server /api/chat & /api/chat/stream',
          '~1,127 ms non-stream · ~1,653 ms streamed SSE',
          'Skipping redundant tool-probe LLM call halves perceived response wait',
        ],
        [
          'Live Server /api/tts (gTTS vs. Gemini 3.8 TTS)',
          '~206 ms gTTS MP3 proxy vs. >22,000 ms timeout',
          'Bounded 3.5 s timeout + browser SpeechSynthesis guarantees zero playback lockups',
        ],
        [
          'Prompt A/B Test (Session 4)',
          'Generic: 91–187 words (1,278 ms, Markdown) vs. Voice: 18–35 words (485–750 ms)',
          'Voice-first prompting achieves 2.6×–10.4× shorter spoken duration',
        ],
        [
          'Sliding Memory Latency Sweep',
          'Short + 4 turns: 627 ms vs. Long + 4 turns: 2,453 ms',
          'WINDOW=4 maintains coherent multi-turn recall while saving ~1,826 ms',
        ],
        [
          'TTS Normaliser + G2P + Mel-Spectrogram',
          '143-char normalised string · 25-row G2P (1 heuristic: NASA) · (80, 1013) Mel frame matrix',
          'Normalisation prevents spoken digit/symbol errors before vocoding',
        ],
      ],
    },
  },
  {
    id: 'applications-future-scope',
    number: '8',
    title: 'Applications and Future Scope',
    summary:
      'Deployment pathways in banking helplines and cybercrime triage alongside regulatory and technical roadmap.',
    paragraphs: [
      'Immediate real-world applications include first-responder voice triage for commercial banks, regional rural banks (RRBs), Payment System Operators (PSOs), cybercrime helpline intake counters supporting 1930 operators, and digital financial literacy kiosks in rural Gram Panchayats.',
      'Transitioning SurakshaVoice from a safe educational prototype into regulated banking infrastructure requires four well-defined upgrades documented across the modular adapters:',
    ],
    bullets: [
      'Licensed Core-Banking & NPCI API Integration: Replace the client-side DemoBankEngine with mutually authenticated (mTLS) core-banking freeze webhooks and direct NCRP/I4C ticket synchronization.',
      'Voice Biometrics & Liveness Verification: Pair conversational confirmation with speaker verification and anti-spoofing liveness checks under RBI Digital Payment Security Controls.',
      'Regional Indic ASR & Neural Voices: Extend Hindi/Hinglish/en-IN support to Marathi, Tamil, Telugu, Bengali, and Gujarati using Bhashini / AI4Bharat IndicConformer and Azure/Google Neural2 Indian voices.',
      'On-Device Quantized Edge Inference: Package whisper.cpp / WebGPU small models alongside Piper VITS ONNX weights for resilient low-connectivity rural branch operation.',
    ],
  },
  {
    id: 'references',
    number: '9',
    title: 'References',
    summary:
      'Academic papers, national cybercrime portals, regulatory frameworks, and SIP 2026 instructional resources.',
    paragraphs: [
      '[1] Reserve Bank of India (RBI) & NPCI, "Master Directions on Digital Payment Security Controls and UPI Fraud Risk Management Guidelines", Mumbai, India.',
      '[2] Indian Cyber Crime Coordination Centre (I4C), Ministry of Home Affairs, "National Cyber Crime Reporting Portal (cybercrime.gov.in) & 1930 Citizen Financial Cyber Fraud Reporting Manual".',
      '[3] Radford, A., Kim, J. W., Xu, T., Brockman, G., McLeavey, C., & Sutskever, I., "Robust Speech Recognition via Large-Scale Weak Supervision (Whisper)", OpenAI / ICML.',
      '[4] Google DeepMind, "Gemini Models & @google/genai Interactions API Documentation", ai.google.dev.',
      '[5] Vizuara AI Labs & Dept. of IoT, MITS Gwalior, "SIP 2026 AI-Powered Voice Agents Course Notebooks: Session 1 (Voice Agent from Scratch), Session 2 (Whisper STT), Session 3 (TTS Pipeline Visualizer), Session 4 (LLM Brain Lab)".',
      '[6] McFee, B., et al., "librosa: Audio and Music Signal Analysis in Python" — STFT, 80-band Mel-spectrograms, and acoustic feature extraction.',
      '[7] W3C Web Speech API & Media Capture and Streams Specification; Google Drive REST API v3 & Firebase Authentication documentation.',
    ],
  },
];

export function renderFinalReportMarkdown(): string {
  const lines: string[] = [
    `# ${PROJECT_REPORT_META.title}`,
    `**${PROJECT_REPORT_META.subtitle}**`,
    '',
    `- **Institution:** ${PROJECT_REPORT_META.institution}`,
    `- **Department:** ${PROJECT_REPORT_META.department}`,
    `- **Programme:** ${PROJECT_REPORT_META.programme}`,
    `- **Submitted By:** ${PROJECT_REPORT_META.submittedBy}`,
    `- **Faculty Mentor:** ${PROJECT_REPORT_META.facultyMentor}`,
    `- **Student Mentors:** ${PROJECT_REPORT_META.studentMentors}`,
    `- **Date:** ${PROJECT_REPORT_META.dateLabel}`,
    '',
    '---',
    '',
  ];

  for (const sec of PROJECT_REPORT_SECTIONS) {
    lines.push(`## ${sec.number}. ${sec.title}`);
    lines.push('');
    for (const p of sec.paragraphs) {
      lines.push(p);
      lines.push('');
    }
    if (sec.bullets && sec.bullets.length > 0) {
      for (const b of sec.bullets) {
        lines.push(`- ${b}`);
      }
      lines.push('');
    }
    if (sec.table) {
      lines.push(`| ${sec.table.headers.join(' | ')} |`);
      lines.push(`| ${sec.table.headers.map(() => '---').join(' | ')} |`);
      for (const row of sec.table.rows) {
        lines.push(`| ${row.join(' | ')} |`);
      }
      lines.push('');
    }
  }

  return lines.join('\n');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderFinalReportHtml(): string {
  const sectionHtml = PROJECT_REPORT_SECTIONS.map((sec) => {
    const paragraphsHtml = sec.paragraphs
      .map((p) => `<p style="margin:0 0 10px;line-height:1.65;color:#1e293b;">${escapeHtml(p)}</p>`)
      .join('');

    const bulletsHtml = sec.bullets?.length
      ? `<ul style="margin:6px 0 12px 20px;padding:0;color:#1e293b;">${sec.bullets
          .map((b) => `<li style="margin:0 0 6px;line-height:1.55;">${escapeHtml(b)}</li>`)
          .join('')}</ul>`
      : '';

    const tableHtml = sec.table
      ? `<table style="width:100%;border-collapse:collapse;margin:10px 0 14px;font-size:13px;">
          <thead>
            <tr>${sec.table.headers
              .map(
                (h) =>
                  `<th style="border:1px solid #cbd5e1;background:#f1f5f9;padding:8px 10px;text-align:left;color:#0f172a;">${escapeHtml(h)}</th>`,
              )
              .join('')}</tr>
          </thead>
          <tbody>
            ${sec.table.rows
              .map(
                (row) =>
                  `<tr>${row
                    .map(
                      (cell) =>
                        `<td style="border:1px solid #cbd5e1;padding:7px 10px;vertical-align:top;color:#334155;">${escapeHtml(cell)}</td>`,
                    )
                    .join('')}</tr>`,
              )
              .join('')}
          </tbody>
        </table>`
      : '';

    return `<section style="margin-bottom:22px;">
      <h2 style="font-size:18px;color:#0f172a;border-bottom:1px solid #e2e8f0;padding-bottom:6px;margin:0 0 10px;">${escapeHtml(sec.number)}. ${escapeHtml(sec.title)}</h2>
      ${paragraphsHtml}
      ${bulletsHtml}
      ${tableHtml}
    </section>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(PROJECT_REPORT_META.title)}</title>
</head>
<body style="font-family:Arial,Helvetica,sans-serif;max-width:820px;margin:0 auto;padding:28px;color:#0f172a;">
  <header style="border-bottom:2px solid #1d4ed8;padding-bottom:16px;margin-bottom:24px;">
    <p style="margin:0;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#1d4ed8;font-weight:bold;">${escapeHtml(PROJECT_REPORT_META.institution)}</p>
    <h1 style="margin:8px 0 6px;font-size:26px;color:#0f172a;">${escapeHtml(PROJECT_REPORT_META.title)}</h1>
    <p style="margin:0 0 12px;font-size:14px;color:#475569;">${escapeHtml(PROJECT_REPORT_META.subtitle)}</p>
    <p style="margin:0;font-size:12px;color:#334155;line-height:1.6;">
      <strong>Department:</strong> ${escapeHtml(PROJECT_REPORT_META.department)} &nbsp;|&nbsp;
      <strong>Programme:</strong> ${escapeHtml(PROJECT_REPORT_META.programme)}<br/>
      <strong>Submitted By:</strong> ${escapeHtml(PROJECT_REPORT_META.submittedBy)} &nbsp;|&nbsp;
      <strong>Faculty Mentor:</strong> ${escapeHtml(PROJECT_REPORT_META.facultyMentor)} &nbsp;|&nbsp;
      <strong>Student Mentors:</strong> ${escapeHtml(PROJECT_REPORT_META.studentMentors)} &nbsp;|&nbsp;
      <strong>Date:</strong> ${escapeHtml(PROJECT_REPORT_META.dateLabel)}
    </p>
  </header>
  ${sectionHtml}
</body>
</html>`;
}
````

#### File: `src/lib/providers.ts`

````ts
import type {
  AppSettings,
  LanguageMode,
  LlmProviderId,
  ProviderCapabilities,
  RagCitation,
  SttProviderId,
  ToolCallTrace,
  TtsEngineMode,
  WhisperModelSize,
} from '../types';
import {recordOnce} from './audioDsp';
import {splitForSpeechChunks} from './voiceUtils';

export interface SttMeta {
  id: SttProviderId;
  label: string;
  runtime: 'Browser Web Speech' | 'Cloud API' | 'Local Python Binary';
  description: string;
}

export interface LlmMeta {
  id: LlmProviderId;
  label: string;
  modelName: string;
  description: string;
}

export interface TtsMeta {
  id: TtsEngineMode;
  label: string;
  mode: 'Auto' | 'Browser' | 'Cloud' | 'Local Binary';
  description: string;
}

export const STT_PROVIDER_OPTIONS: SttMeta[] = [
  {
    id: 'browser-speech',
    label: 'Browser Web Speech API',
    runtime: 'Browser Web Speech',
    description: 'Zero-latency streaming partial & final transcripts via SpeechRecognition.',
  },
  {
    id: 'gemini-transcribe',
    label: 'Gemini Transcribe (MediaRecorder)',
    runtime: 'Cloud API',
    description: 'Captures WebM audio and transcribes Hindi/Hinglish/English via Gemini.',
  },
  {
    id: 'openai-whisper',
    label: 'OpenAI Whisper (whisper-1)',
    runtime: 'Cloud API',
    description: 'Routes captured audio clip to OpenAI Whisper endpoint when OPENAI_API_KEY is set.',
  },
  {
    id: 'faster-whisper',
    label: 'Local faster-whisper (Python)',
    runtime: 'Local Python Binary',
    description: 'Uses WhisperModel.transcribe(beam_size=5, vad_filter=True) when installed locally.',
  },
];

export const WHISPER_SIZE_OPTIONS: Array<{
  id: WhisperModelSize;
  label: string;
  vramOrRam: string;
  tradeoff: string;
}> = [
  {id: 'tiny.en', label: 'tiny.en', vramOrRam: '~75 MB', tradeoff: 'Fastest CPU response (~1x real-time), higher WER on noisy mics.'},
  {id: 'base.en', label: 'base.en (Recommended)', vramOrRam: '~150 MB', tradeoff: 'Balanced CPU sweet spot for live demos.'},
  {id: 'small.en', label: 'small.en', vramOrRam: '~500 MB', tradeoff: 'Stronger accent accuracy; best on T4 GPU.'},
  {id: 'medium', label: 'medium (Multilingual)', vramOrRam: '~1.5 GB', tradeoff: 'High multilingual Hindi/English accuracy; slow on CPU.'},
];

export const LLM_PROVIDER_OPTIONS: LlmMeta[] = [
  {
    id: 'gemini-flash-lite',
    label: 'Gemini 3.5 Flash Lite',
    modelName: 'gemini-3.5-flash-lite',
    description: 'Low-latency default model tuned for voice-first interactive turns.',
  },
  {
    id: 'gemini-hydrogen',
    label: 'Gemini 4 Hydrogen',
    modelName: 'gemini-4-hydrogen',
    description: 'Higher-reasoning flagship Gemini model for complex multi-tool calls.',
  },
  {
    id: 'openai-gpt4o-mini',
    label: 'OpenAI GPT-4o Mini',
    modelName: 'gpt-4o-mini',
    description: 'Interchangeable OpenAI adapter when OPENAI_API_KEY is configured in environment.',
  },
];

export const TTS_ENGINE_OPTIONS: TtsMeta[] = [
  {
    id: 'auto',
    label: 'Auto (Gemini Neural -> Browser Fallback)',
    mode: 'Auto',
    description: 'Uses Gemini 3.8 Flash Lite TTS with automatic SpeechSynthesis fallback.',
  },
  {
    id: 'browser',
    label: 'Browser SpeechSynthesis',
    mode: 'Browser',
    description: 'Zero-network native SpeechSynthesis API with voice, rate, pitch & volume controls.',
  },
  {
    id: 'gtts',
    label: 'gTTS (Free Google TTS Proxy)',
    mode: 'Cloud',
    description: 'Course Session 3 free endpoint (call_gtts) returning MP3 audio chunks.',
  },
  {
    id: 'openai-tts',
    label: 'OpenAI TTS (tts-1)',
    mode: 'Cloud',
    description: 'Natural cloud voice synthesis via OpenAI Audio API when key is present.',
  },
  {
    id: 'elevenlabs',
    label: 'ElevenLabs Expressive TTS',
    mode: 'Cloud',
    description: 'Ultra-low-latency neural voices when ELEVENLABS_API_KEY is configured.',
  },
  {
    id: 'piper',
    label: 'Piper TTS (Local Neural)',
    mode: 'Local Binary',
    description: 'Offline VITS neural voice synthesis when local PIPER_BIN is configured.',
  },
  {
    id: 'coqui-xtts',
    label: 'Coqui XTTS (Consent Required)',
    mode: 'Local Binary',
    description: 'Multilingual cloning engine gated behind explicit speaker permission check.',
  },
];

export async function fetchProviderCapabilities(): Promise<ProviderCapabilities> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) throw new Error('Health request failed');
    return (await res.json()) as ProviderCapabilities;
  } catch {
    return {
      ok: false,
      geminiConfigured: false,
      openaiConfigured: false,
      elevenlabsConfigured: false,
      pythonAvailable: false,
      fasterWhisperAvailable: false,
      piperConfigured: false,
      coquiConfigured: false,
      gttsServerAvailable: false,
    };
  }
}

export interface TranscribeAudioResult {
  transcript: string;
  providerUsed: string;
  latencyMs: number;
  fallbackNotice?: string;
}

export async function transcribeAudioClip(params: {
  audioBase64: string;
  mimeType: string;
  provider: SttProviderId;
  whisperModelSize?: WhisperModelSize;
  language: LanguageMode;
}): Promise<TranscribeAudioResult> {
  const start = performance.now();
  const res = await fetch('/api/transcribe', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(params),
  });
  const data = (await res.json()) as {
    transcript?: string;
    providerUsed?: string;
    fallbackNotice?: string;
    error?: string;
  };
  if (!res.ok) {
    throw new Error(data.error || 'Transcription failed');
  }
  return {
    transcript: (data.transcript || '').trim(),
    providerUsed: data.providerUsed || params.provider,
    latencyMs: Math.round(performance.now() - start),
    fallbackNotice: data.fallbackNotice,
  };
}

/**
 * Reusable stt() function supporting configurable recording + cloud/local whisper transcription
 * when MediaRecorder mode is chosen instead of streaming browser SpeechRecognition.
 */
export async function stt(
  seconds = 5,
  options: {
    provider?: SttProviderId;
    whisperModelSize?: WhisperModelSize;
    language?: LanguageMode;
  } = {},
): Promise<TranscribeAudioResult> {
  const clip = await recordOnce(seconds);
  return transcribeAudioClip({
    audioBase64: clip.base64,
    mimeType: clip.mimeType,
    provider: options.provider ?? 'gemini-transcribe',
    whisperModelSize: options.whisperModelSize ?? 'base.en',
    language: options.language ?? 'hinglish',
  });
}

export interface CallLlmParams {
  message: string;
  history: Array<{role: 'user' | 'assistant'; content: string}>;
  language: LanguageMode;
  llmProvider: LlmProviderId;
  temperature: number;
  maxTokens: number;
  systemPrompt?: string;
  memoryContext?: string;
  ragContext?: string;
  useTools?: boolean;
  fraudContext?: {isFraud: boolean; category?: string};
  bankDemoContext?: string;
}

export interface CallLlmResponse {
  reply: string;
  latencyMs: number;
  ttftMs: number;
  providerLabel: string;
  toolTrace: ToolCallTrace[];
  citations?: RagCitation[];
}

export async function call_llm(
  params: CallLlmParams,
  signal?: AbortSignal,
): Promise<CallLlmResponse> {
  const start = performance.now();
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(params),
    signal,
  });
  const data = (await res.json()) as Partial<CallLlmResponse> & {error?: string};
  if (!res.ok || !data.reply) {
    throw new Error(data.error || 'LLM request failed');
  }
  const total = Math.round(performance.now() - start);
  return {
    reply: data.reply,
    latencyMs: data.latencyMs ?? total,
    ttftMs: data.ttftMs ?? data.latencyMs ?? total,
    providerLabel: data.providerLabel || params.llmProvider,
    toolTrace: data.toolTrace ?? [],
  };
}

export async function call_llm_stream(
  params: CallLlmParams,
  onDelta: (partialText: string, delta: string, elapsedMs: number) => void,
  signal?: AbortSignal,
): Promise<CallLlmResponse> {
  const start = performance.now();
  const res = await fetch('/api/chat/stream', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(params),
    signal,
  });

  if (!res.ok || !res.body) {
    const fallbackErr = await res.json().catch(() => ({error: 'Streaming failed'}));
    throw new Error((fallbackErr as {error?: string}).error || 'Streaming failed');
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullReply = '';
  let ttftMs = 0;
  let serverLatency = 0;
  let providerLabel: string = params.llmProvider;
  let toolTrace: ToolCallTrace[] = [];

  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, {stream: true});
    const events = buffer.split('\n\n');
    buffer = events.pop() ?? '';

    for (const rawEvent of events) {
      const line = rawEvent
        .split('\n')
        .find((l) => l.startsWith('data:'));
      if (!line) continue;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr || jsonStr === '[DONE]') continue;

      const evt = JSON.parse(jsonStr) as {
        type: 'delta' | 'tool_trace' | 'done' | 'error';
        text?: string;
        toolTrace?: ToolCallTrace[];
        reply?: string;
        latencyMs?: number;
        ttftMs?: number;
        providerLabel?: string;
        error?: string;
      };

      if (evt.type === 'error') {
        throw new Error(evt.error || 'Stream error');
      }
      if (evt.type === 'tool_trace' && evt.toolTrace) {
        toolTrace = evt.toolTrace;
      }
      if (evt.type === 'delta' && evt.text) {
        if (ttftMs === 0) {
          ttftMs = Math.round(performance.now() - start);
        }
        fullReply += evt.text;
        onDelta(fullReply, evt.text, Math.round(performance.now() - start));
      }
      if (evt.type === 'done') {
        fullReply = evt.reply || fullReply;
        serverLatency = evt.latencyMs ?? Math.round(performance.now() - start);
        ttftMs = evt.ttftMs ?? (ttftMs || serverLatency);
        providerLabel = evt.providerLabel || providerLabel;
        if (evt.toolTrace) toolTrace = evt.toolTrace;
      }
    }
  }

  return {
    reply: fullReply.trim(),
    latencyMs: serverLatency || Math.round(performance.now() - start),
    ttftMs: ttftMs || Math.round(performance.now() - start),
    providerLabel,
    toolTrace,
  };
}

/**
 * Simplified wrapper mirror of SIP Session 1 llm(transcript, system_prompt).
 */
export async function llm(transcript: string, systemPrompt?: string): Promise<string> {
  const res = await call_llm({
    message: transcript,
    history: [],
    language: 'en-IN',
    llmProvider: 'gemini-flash-lite',
    temperature: 0.3,
    maxTokens: 250,
    systemPrompt,
    useTools: false,
  });
  return res.reply;
}

export function selectBrowserVoice(
  voices: SpeechSynthesisVoice[],
  language: LanguageMode,
  preferredName?: string,
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  if (preferredName) {
    const exact = voices.find((v) => v.name === preferredName);
    if (exact) return exact;
  }
  const preferredLangs =
    language === 'hi-IN' ? ['hi-IN', 'en-IN', 'en-GB'] : ['en-IN', 'hi-IN', 'en-GB', 'en-US'];
  for (const tag of preferredLangs) {
    const found = voices.find((v) => v.lang.toLowerCase().startsWith(tag.toLowerCase()));
    if (found) return found;
  }
  return voices[0];
}

/**
 * Reusable tts(text) browser + server playback helper with configurable voice settings.
 */
export async function tts(
  text: string,
  settings: Pick<
    AppSettings,
    'language' | 'ttsMode' | 'browserVoiceName' | 'speechRate' | 'speechPitch' | 'speechVolume' | 'coquiConsentGranted'
  >,
): Promise<{ttfbMs: number; engineUsed: string}> {
  const start = performance.now();
  const chunks = splitForSpeechChunks(text, 220);
  if (!chunks.length) return {ttfbMs: 0, engineUsed: 'none'};

  const useServerTts = settings.ttsMode !== 'browser';
  if (useServerTts) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          text: chunks[0],
          language: settings.language,
          engine: settings.ttsMode,
          coquiConsentGranted: settings.coquiConsentGranted,
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
          engineUsed?: string;
        };
        if (data.audioBase64) {
          const ttfbMs = Math.round(performance.now() - start);
          const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
          audio.volume = settings.speechVolume;
          audio.playbackRate = settings.speechRate;
          const played = await new Promise<boolean>((resolve) => {
            let done = false;
            const finish = (ok: boolean) => {
              if (done) return;
              done = true;
              clearTimeout(startGuard);
              resolve(ok);
            };
            const startGuard = setTimeout(() => finish(false), 2000);
            audio.onplaying = () => clearTimeout(startGuard);
            audio.onended = () => finish(true);
            audio.onerror = () => finish(false);
            audio.play().catch(() => finish(false));
          });
          if (played) {
            return {ttfbMs, engineUsed: data.engineUsed || settings.ttsMode};
          }
        }
      }
    } catch {
      clearTimeout(timer);
      // Fall back smoothly to SpeechSynthesis
    }
  }

  if (typeof window === 'undefined' || !window.speechSynthesis) {
    return {ttfbMs: Math.round(performance.now() - start), engineUsed: 'unavailable'};
  }

  const voices = window.speechSynthesis.getVoices();
  const chosenVoice = selectBrowserVoice(voices, settings.language, settings.browserVoiceName);
  let ttfbMs = 0;

  for (const chunk of chunks) {
    await new Promise<void>((resolve) => {
      const utt = new SpeechSynthesisUtterance(chunk);
      if (chosenVoice) utt.voice = chosenVoice;
      utt.lang = chosenVoice?.lang || (settings.language === 'hi-IN' ? 'hi-IN' : 'en-IN');
      utt.rate = settings.speechRate;
      utt.pitch = settings.speechPitch;
      utt.volume = settings.speechVolume;
      utt.onstart = () => {
        if (ttfbMs === 0) ttfbMs = Math.round(performance.now() - start);
      };
      utt.onend = () => resolve();
      utt.onerror = () => resolve();
      window.speechSynthesis.speak(utt);
    });
  }

  return {
    ttfbMs: ttfbMs || Math.round(performance.now() - start),
    engineUsed: 'browser-speech-synthesis',
  };
}
````

#### File: `src/lib/ragEngine.ts`

````ts
import type {RagCitation, RagChunk, RagDocument} from '../types';

const RAG_DOCS_KEY = 'surakshavoice.rag.docs.v1';
const LOCAL_VECTOR_DIM = 96;

export const DEFAULT_RAG_GUIDES: Array<{
  id: string;
  title: string;
  category: string;
  rawText: string;
}> = [
  {
    id: 'builtin-rbi-zero-liability',
    title: 'RBI Zero Liability & Reporting Window Guide',
    category: 'RBI Guidelines',
    rawText:
      'Under RBI circular on Limiting Liability of Customers in Unauthorised Electronic Banking Transactions, a customer has zero liability when unauthorised transactions occur due to third-party breach where the deficiency lies neither with the bank nor with the customer, provided the customer notifies the bank within three working days of receiving communication from the bank. Reporting within four to seven working days limits liability depending on account type, whereas reporting immediately within the first 60 minutes enables bank fraud desks to place lien holds via NPCI and 1930.',
  },
  {
    id: 'builtin-i4c-1930-ncrp',
    title: 'I4C 1930 Helpline & Golden Hour Freeze Workflow',
    category: '1930 Cybercrime',
    rawText:
      'India operates the 1930 National Cybercrime Helpline and the cybercrime.gov.in NCRP portal under the Indian Cyber Crime Coordination Centre (I4C). During the Golden Hour immediately after unauthorised UPI debit, callers should provide the twelve-digit UTR transaction reference number, victim bank name, debited amount, timestamp, and suspected fraudster VPA or phone number. Once 1930 generates a Citizen Financial Cyber Fraud Reporting acknowledgement ticket, receiving banks trace hop-by-hop beneficiary transfers and place temporary debit lien holds.',
  },
  {
    id: 'builtin-npci-upi-safety',
    title: 'NPCI UPI Fraud Patterns & PIN Safety Rules',
    category: 'UPI Safety',
    rawText:
      'UPI PIN is strictly required only for sending money or approving a debit collect request, never for receiving money or cashback. Common Indian payment scams include collect-request spoofing, QR code scan-to-receive tricks, remote-access apps like AnyDesk or TeamViewer masquerading as KYC updates, fake customer-care numbers scraped from search results, and digital arrest intimidation calls impersonating CBI, TRAI, or police officers. Indian authorities and RBI never conduct arrests over video calls or ask citizens to transfer funds to verification accounts.',
  },
];

export function extractPlainText(rawText: string, fileName?: string): string {
  const name = (fileName || '').toLowerCase();
  if (name.endsWith('.json')) {
    try {
      const parsed = JSON.parse(rawText);
      const flatten = (val: unknown): string[] => {
        if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
          return [String(val)];
        }
        if (Array.isArray(val)) return val.flatMap(flatten);
        if (val && typeof val === 'object') {
          return Object.entries(val).flatMap(([k, v]) => [`${k}:`, ...flatten(v)]);
        }
        return [];
      };
      return flatten(parsed).join(' ').replace(/\s+/g, ' ').trim();
    } catch {
      // Fallback to raw text if malformed JSON
    }
  }
  return rawText
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function chunkDocumentText(text: string, chunkSize = 360, overlap = 60): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const safeSize = Math.max(80, Math.min(2000, chunkSize));
  const safeOverlap = Math.max(0, Math.min(Math.floor(safeSize / 2), overlap));

  if (clean.length <= safeSize) return [clean];

  const chunks: string[] = [];
  let start = 0;
  while (start < clean.length) {
    let end = Math.min(clean.length, start + safeSize);
    if (end < clean.length) {
      const lastPeriod = clean.lastIndexOf('.', end);
      const lastSpace = clean.lastIndexOf(' ', end);
      if (lastPeriod > start + safeSize * 0.6) {
        end = lastPeriod + 1;
      } else if (lastSpace > start + safeSize * 0.5) {
        end = lastSpace;
      }
    }
    const piece = clean.slice(start, end).trim();
    if (piece) chunks.push(piece);
    if (end >= clean.length) break;
    start = Math.max(start + 1, end - safeOverlap);
  }
  return chunks;
}

export function computeLocalEmbedding(text: string, dim = LOCAL_VECTOR_DIM): number[] {
  const vec = new Array<number>(dim).fill(0);
  const clean = text.toLowerCase().replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ').trim();
  const tokens = clean.split(/\s+/).filter(Boolean);

  for (const tok of tokens) {
    let h = 2166136261;
    for (let i = 0; i < tok.length; i++) {
      h ^= tok.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const idx = Math.abs(h) % dim;
    vec[idx] += 1.0;

    // Add character trigram features for partial Hinglish / morphological robustness
    for (let i = 0; i <= tok.length - 3; i++) {
      const tri = tok.slice(i, i + 3);
      let th = 5381;
      for (let j = 0; j < tri.length; j++) {
        th = (th * 33) ^ tri.charCodeAt(j);
      }
      vec[Math.abs(th) % dim] += 0.45;
    }
  }

  let norm = 0;
  for (const v of vec) norm += v * v;
  norm = Math.sqrt(norm);
  if (norm === 0) return vec;
  return vec.map((v) => v / norm);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

export async function embedTextsHybrid(
  texts: string[],
): Promise<{vectors: number[][]; source: 'gemini' | 'local'}> {
  if (texts.length === 0) return {vectors: [], source: 'local'};
  try {
    if (typeof fetch !== 'undefined' && typeof window !== 'undefined') {
      const res = await fetch('/api/embeddings', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({texts}),
      });
      if (res.ok) {
        const data = (await res.json()) as {embeddings?: number[][]};
        if (Array.isArray(data.embeddings) && data.embeddings.length === texts.length) {
          return {vectors: data.embeddings, source: 'gemini'};
        }
      }
    }
  } catch {
    // Graceful offline local embedding fallback
  }
  return {
    vectors: texts.map((t) => computeLocalEmbedding(t)),
    source: 'local',
  };
}

export async function buildRagDocument(params: {
  id?: string;
  title: string;
  rawText: string;
  sourceType: 'builtin' | 'upload' | 'paste';
  category: string;
  chunkSize?: number;
  overlap?: number;
}): Promise<RagDocument> {
  const id = params.id || `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const extracted = extractPlainText(params.rawText, params.title);
  const chunkSize = params.chunkSize ?? 360;
  const overlap = params.overlap ?? 60;
  const textChunks = chunkDocumentText(extracted, chunkSize, overlap);
  const {vectors, source} = await embedTextsHybrid(textChunks);

  const chunks: RagChunk[] = textChunks.map((text, idx) => ({
    id: `${id}-c${idx}`,
    docId: id,
    docTitle: params.title,
    chunkIndex: idx,
    text,
    embedding: vectors[idx] ?? computeLocalEmbedding(text),
    embeddingSource: source,
  }));

  return {
    id,
    title: params.title,
    sourceType: params.sourceType,
    category: params.category,
    rawText: extracted,
    chunkSize,
    overlap,
    updatedAt: Date.now(),
    chunks,
  };
}

export function createSeedRagDocumentsSync(): RagDocument[] {
  return DEFAULT_RAG_GUIDES.map((guide) => {
    const pieces = chunkDocumentText(guide.rawText, 360, 60);
    return {
      id: guide.id,
      title: guide.title,
      sourceType: 'builtin',
      category: guide.category,
      rawText: guide.rawText,
      chunkSize: 360,
      overlap: 60,
      updatedAt: Date.now(),
      chunks: pieces.map((text, idx) => ({
        id: `${guide.id}-c${idx}`,
        docId: guide.id,
        docTitle: guide.title,
        chunkIndex: idx,
        text,
        embedding: computeLocalEmbedding(text),
        embeddingSource: 'local',
      })),
    };
  });
}

export function loadRagDocuments(): RagDocument[] {
  if (typeof window === 'undefined') return createSeedRagDocumentsSync();
  try {
    const raw = window.localStorage.getItem(RAG_DOCS_KEY);
    if (!raw) {
      const seeded = createSeedRagDocumentsSync();
      window.localStorage.setItem(RAG_DOCS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return createSeedRagDocumentsSync();
    }
    return parsed as RagDocument[];
  } catch {
    return createSeedRagDocumentsSync();
  }
}

export function saveRagDocuments(docs: RagDocument[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(RAG_DOCS_KEY, JSON.stringify(docs));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export interface RagSearchHit {
  chunk: RagChunk;
  vectorScore: number;
  lexicalScore: number;
  combinedScore: number;
}

function lexicalOverlapScore(query: string, docText: string): number {
  const qWords = Array.from(
    new Set(
      query
        .toLowerCase()
        .replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 2),
    ),
  );
  if (qWords.length === 0) return 0;
  const hay = docText.toLowerCase();
  let hits = 0;
  for (const w of qWords) {
    if (hay.includes(w)) hits++;
  }
  return hits / qWords.length;
}

export async function searchAndRerankRag(
  query: string,
  docs: RagDocument[],
  topK = 3,
  minThreshold = 0.14,
): Promise<RagSearchHit[]> {
  const allChunks = docs.flatMap((d) => d.chunks);
  if (!query.trim() || allChunks.length === 0) return [];

  const geminiChunks = allChunks.some((c) => c.embeddingSource === 'gemini');
  let queryVec: number[];
  if (geminiChunks) {
    const emb = await embedTextsHybrid([query]);
    queryVec = emb.vectors[0] ?? computeLocalEmbedding(query);
  } else {
    queryVec = computeLocalEmbedding(query);
  }

  const hits: RagSearchHit[] = allChunks.map((chunk) => {
    const useVec =
      chunk.embedding.length === queryVec.length
        ? chunk.embedding
        : computeLocalEmbedding(chunk.text);
    const qUse = chunk.embedding.length === queryVec.length ? queryVec : computeLocalEmbedding(query);
    const vectorScore = Math.max(0, cosineSimilarity(qUse, useVec));
    const lexicalScore = lexicalOverlapScore(query, `${chunk.docTitle} ${chunk.text}`);
    const combinedScore = 0.65 * vectorScore + 0.35 * lexicalScore;
    return {
      chunk,
      vectorScore,
      lexicalScore,
      combinedScore,
    };
  });

  return hits
    .filter((h) => h.combinedScore >= minThreshold)
    .sort((a, b) => b.combinedScore - a.combinedScore)
    .slice(0, topK);
}

export function toRagCitations(hits: RagSearchHit[]): RagCitation[] {
  return hits.map((h) => ({
    docId: h.chunk.docId,
    docTitle: h.chunk.docTitle,
    chunkIndex: h.chunk.chunkIndex,
    score: Number(h.combinedScore.toFixed(3)),
    snippet: h.chunk.text.slice(0, 180),
  }));
}

export function buildRagPromptContext(hits: RagSearchHit[]): string {
  if (hits.length === 0) return '';
  return hits
    .map(
      (h, i) =>
        `[Source ${i + 1}: ${h.chunk.docTitle} #${h.chunk.chunkIndex + 1} (score ${h.combinedScore.toFixed(2)})] ${h.chunk.text}`,
    )
    .join('\n');
}
````

#### File: `src/lib/storage.ts`

````ts
import type {AppSettings, ConversationSession, LatencyMetricRecord} from '../types';

const SETTINGS_KEY = 'surakshavoice.settings.v2';
const SESSIONS_KEY = 'surakshavoice.sessions.v1';
const METRICS_KEY = 'surakshavoice.metrics.v1';

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'hinglish',
  sttProvider: 'browser-speech',
  whisperModelSize: 'base.en',
  llmProvider: 'gemini-flash-lite',
  ttsMode: 'auto',
  browserVoiceName: '',
  autoSpeak: true,
  speechRate: 1.0,
  speechPitch: 1.0,
  speechVolume: 1.0,
  temperature: 0.3,
  maxTokens: 280,
  historyWindowTurns: 4,
  streamingEnabled: true,
  useRagGrounding: true,
  useToolCalling: true,
  coquiConsentGranted: false,
  customSystemPrompt: '',
  saveHistoryLocally: true,
  bargeInEnabled: true,
  voiceInterruptEnabled: true,
};

export function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      language:
        parsed.language === 'hi-IN' || parsed.language === 'en-IN' || parsed.language === 'hinglish'
          ? parsed.language
          : DEFAULT_SETTINGS.language,
      sttProvider:
        parsed.sttProvider === 'browser-speech' ||
        parsed.sttProvider === 'gemini-transcribe' ||
        parsed.sttProvider === 'openai-whisper' ||
        parsed.sttProvider === 'faster-whisper'
          ? parsed.sttProvider
          : DEFAULT_SETTINGS.sttProvider,
      whisperModelSize:
        parsed.whisperModelSize === 'tiny.en' ||
        parsed.whisperModelSize === 'base.en' ||
        parsed.whisperModelSize === 'small.en' ||
        parsed.whisperModelSize === 'medium'
          ? parsed.whisperModelSize
          : DEFAULT_SETTINGS.whisperModelSize,
      llmProvider:
        parsed.llmProvider === 'gemini-hydrogen' ||
        parsed.llmProvider === 'gemini-flash-lite' ||
        parsed.llmProvider === 'openai-gpt4o-mini'
          ? parsed.llmProvider
          : DEFAULT_SETTINGS.llmProvider,
      ttsMode:
        parsed.ttsMode === 'auto' ||
        parsed.ttsMode === 'browser' ||
        parsed.ttsMode === 'gtts' ||
        parsed.ttsMode === 'openai-tts' ||
        parsed.ttsMode === 'elevenlabs' ||
        parsed.ttsMode === 'piper' ||
        parsed.ttsMode === 'coqui-xtts'
          ? parsed.ttsMode
          : DEFAULT_SETTINGS.ttsMode,
      browserVoiceName:
        typeof parsed.browserVoiceName === 'string'
          ? parsed.browserVoiceName
          : DEFAULT_SETTINGS.browserVoiceName,
      autoSpeak: typeof parsed.autoSpeak === 'boolean' ? parsed.autoSpeak : DEFAULT_SETTINGS.autoSpeak,
      speechRate:
        typeof parsed.speechRate === 'number' && parsed.speechRate >= 0.7 && parsed.speechRate <= 1.6
          ? parsed.speechRate
          : DEFAULT_SETTINGS.speechRate,
      speechPitch:
        typeof parsed.speechPitch === 'number' && parsed.speechPitch >= 0.7 && parsed.speechPitch <= 1.4
          ? parsed.speechPitch
          : DEFAULT_SETTINGS.speechPitch,
      speechVolume:
        typeof parsed.speechVolume === 'number' && parsed.speechVolume >= 0.1 && parsed.speechVolume <= 1.0
          ? parsed.speechVolume
          : DEFAULT_SETTINGS.speechVolume,
      temperature:
        typeof parsed.temperature === 'number' && parsed.temperature >= 0 && parsed.temperature <= 1.5
          ? parsed.temperature
          : DEFAULT_SETTINGS.temperature,
      maxTokens:
        typeof parsed.maxTokens === 'number' && parsed.maxTokens >= 80 && parsed.maxTokens <= 1024
          ? parsed.maxTokens
          : DEFAULT_SETTINGS.maxTokens,
      historyWindowTurns:
        typeof parsed.historyWindowTurns === 'number' &&
        parsed.historyWindowTurns >= 0 &&
        parsed.historyWindowTurns <= 12
          ? parsed.historyWindowTurns
          : DEFAULT_SETTINGS.historyWindowTurns,
      streamingEnabled:
        typeof parsed.streamingEnabled === 'boolean'
          ? parsed.streamingEnabled
          : DEFAULT_SETTINGS.streamingEnabled,
      useRagGrounding:
        typeof parsed.useRagGrounding === 'boolean'
          ? parsed.useRagGrounding
          : DEFAULT_SETTINGS.useRagGrounding,
      useToolCalling:
        typeof parsed.useToolCalling === 'boolean'
          ? parsed.useToolCalling
          : DEFAULT_SETTINGS.useToolCalling,
      coquiConsentGranted:
        typeof parsed.coquiConsentGranted === 'boolean'
          ? parsed.coquiConsentGranted
          : DEFAULT_SETTINGS.coquiConsentGranted,
      customSystemPrompt:
        typeof parsed.customSystemPrompt === 'string'
          ? parsed.customSystemPrompt
          : DEFAULT_SETTINGS.customSystemPrompt,
      saveHistoryLocally:
        typeof parsed.saveHistoryLocally === 'boolean'
          ? parsed.saveHistoryLocally
          : DEFAULT_SETTINGS.saveHistoryLocally,
      bargeInEnabled:
        typeof parsed.bargeInEnabled === 'boolean' ? parsed.bargeInEnabled : DEFAULT_SETTINGS.bargeInEnabled,
      voiceInterruptEnabled:
        typeof parsed.voiceInterruptEnabled === 'boolean'
          ? parsed.voiceInterruptEnabled
          : DEFAULT_SETTINGS.voiceInterruptEnabled,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSessions(): ConversationSession[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (s): s is ConversationSession =>
        Boolean(s) && typeof s.id === 'string' && typeof s.title === 'string' && Array.isArray(s.messages),
    );
  } catch {
    return [];
  }
}

export function saveSessions(sessions: ConversationSession[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions.slice(0, 40)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadLatencyMetrics(): LatencyMetricRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(METRICS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LatencyMetricRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveLatencyMetrics(records: LatencyMetricRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(METRICS_KEY, JSON.stringify(records.slice(0, 50)));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearLatencyMetrics(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(METRICS_KEY);
  } catch {
    // Ignore
  }
}

export function clearAllLocalData(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(SESSIONS_KEY);
    window.localStorage.removeItem(METRICS_KEY);
  } catch {
    // Ignore
  }
}
````

#### File: `src/lib/textNormaliser.ts`

````ts
export const DEFAULT_TTS_SAMPLE =
  'Order #42 cost $9.99 on 12/3/2025. Dr. Smith from NASA called at 5pm.';

const ONES = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];

const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const ORDINALS: Record<number, string> = {
  1: 'first',
  2: 'second',
  3: 'third',
  4: 'fourth',
  5: 'fifth',
  6: 'sixth',
  7: 'seventh',
  8: 'eighth',
  9: 'ninth',
  10: 'tenth',
  11: 'eleventh',
  12: 'twelfth',
  13: 'thirteenth',
  14: 'fourteenth',
  15: 'fifteenth',
  16: 'sixteenth',
  17: 'seventeenth',
  18: 'eighteenth',
  19: 'nineteenth',
  20: 'twentieth',
  21: 'twenty first',
  22: 'twenty second',
  23: 'twenty third',
  30: 'thirtieth',
  31: 'thirty first',
};

export const ABBREVIATIONS: Record<string, string> = {
  'dr.': 'Doctor',
  dr: 'Doctor',
  'mr.': 'Mister',
  mr: 'Mister',
  'mrs.': 'Misses',
  mrs: 'Misses',
  'ms.': 'Miss',
  ms: 'Miss',
  'prof.': 'Professor',
  prof: 'Professor',
  'st.': 'Saint',
  'ave.': 'Avenue',
  ave: 'Avenue',
  'blvd.': 'Boulevard',
  blvd: 'Boulevard',
  'approx.': 'approximately',
  'etc.': 'et cetera',
  'vs.': 'versus',
  vs: 'versus',
  'e.g.': 'for example',
  'i.e.': 'that is',
  txn: 'transaction',
  acct: 'account',
};

export const SPOKEN_ACRONYMS = new Set(['NASA', 'NATO', 'UNESCO', 'SCUBA', 'RADAR', 'LASER', 'SONAR', 'IFSC']);

export const PHONEME_DICT: Record<string, string> = {
  a: 'AH',
  an: 'AE N',
  the: 'DH AH',
  i: 'AY',
  you: 'Y UW',
  he: 'HH IY',
  she: 'SH IY',
  it: 'IH T',
  we: 'W IY',
  they: 'DH EY',
  and: 'AE N D',
  or: 'AO R',
  of: 'AH V',
  in: 'IH N',
  on: 'AA N',
  at: 'AE T',
  to: 'T UW',
  from: 'F R AH M',
  with: 'W IH DH',
  for: 'F AO R',
  is: 'IH Z',
  are: 'AA R',
  was: 'W AA Z',
  were: 'W ER',
  be: 'B IY',
  have: 'HH AE V',
  has: 'HH AE Z',
  had: 'HH AE D',
  do: 'D UW',
  hello: 'HH AH L OW',
  hi: 'HH AY',
  thanks: 'TH AE NG K S',
  please: 'P L IY Z',
  world: 'W ER L D',
  time: 'T AY M',
  day: 'D EY',
  year: 'Y IH R',
  voice: 'V OY S',
  agent: 'EY JH AH N T',
  speech: 'S P IY CH',
  sound: 'S AW N D',
  model: 'M AA D AH L',
  machine: 'M AH SH IY N',
  learning: 'L ER N IH NG',
  deep: 'D IY P',
  neural: 'N UH R AH L',
  network: 'N EH T W ER K',
  doctor: 'D AA K T ER',
  mister: 'M IH S T ER',
  miss: 'M IH S',
  misses: 'M IH S IH Z',
  professor: 'P R AH F EH S ER',
  dollar: 'D AA L ER',
  dollars: 'D AA L ER Z',
  cent: 'S EH N T',
  cents: 'S EH N T S',
  rupee: 'R UW P IY',
  rupees: 'R UW P IY Z',
  paise: 'P AY S EY',
  percent: 'P ER S EH N T',
  number: 'N AH M B ER',
  smith: 'S M IH TH',
  called: 'K AO L D',
  call: 'K AO L',
  cost: 'K AO S T',
  order: 'AO R D ER',
  forty: 'F AO R T IY',
  two: 'T UW',
  nine: 'N AY N',
  five: 'F AY V',
  ninety: 'N AY N T IY',
  december: 'D IH S EH M B ER',
  third: 'TH ER D',
  twenty: 'T W EH N T IY',
  thousand: 'TH AW Z AH N D',
  hundred: 'HH AH N D R AH D',
  am: 'AE M',
  pm: 'P IY EH M',
  'p-m': 'P IY EH M',
  'a-m': 'AE M',
  block: 'B L AA K',
  account: 'AH K AW N T',
  freeze: 'F R IY Z',
  fraud: 'F R AO D',
  helpline: 'HH EH L P L AY N',
  security: 'S IH K Y UH R AH T IY',
  bank: 'B AE NG K',
  point: 'P OY N T',
};

export function int_to_words(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  if (n < 0) return `minus ${int_to_words(Math.abs(n))}`;
  const whole = Math.floor(n);
  if (whole < 20) return ONES[whole];
  if (whole < 100) {
    const t = Math.floor(whole / 10);
    const o = whole % 10;
    return o === 0 ? TENS[t] : `${TENS[t]} ${ONES[o]}`;
  }
  if (whole < 1000) {
    const h = Math.floor(whole / 100);
    const r = whole % 100;
    return r === 0 ? `${ONES[h]} hundred` : `${ONES[h]} hundred ${int_to_words(r)}`;
  }
  if (whole < 1_000_000) {
    const th = Math.floor(whole / 1000);
    const r = whole % 1000;
    return r === 0 ? `${int_to_words(th)} thousand` : `${int_to_words(th)} thousand ${int_to_words(r)}`;
  }
  if (whole < 1_000_000_000) {
    const m = Math.floor(whole / 1_000_000);
    const r = whole % 1_000_000;
    return r === 0 ? `${int_to_words(m)} million` : `${int_to_words(m)} million ${int_to_words(r)}`;
  }
  return String(whole);
}

export function year_to_words(n: number): string {
  if (n >= 1100 && n < 2000) {
    const a = Math.floor(n / 100);
    const b = n % 100;
    if (b === 0) return `${int_to_words(a)} hundred`;
    if (b < 10) return `${int_to_words(a)} oh ${ONES[b]}`;
    return `${int_to_words(a)} ${int_to_words(b)}`;
  }
  if (n >= 2000 && n < 2100) {
    const b = n % 100;
    if (b === 0) return 'two thousand';
    if (b < 10) return `two thousand ${ONES[b]}`;
    return `twenty ${int_to_words(b)}`;
  }
  return int_to_words(n);
}

export function ordinal_word(n: number): string {
  if (ORDINALS[n]) return ORDINALS[n];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const o = n % 10;
    if (o === 0) return TENS[t].replace(/y$/, 'ieth');
    return `${TENS[t]} ${ORDINALS[o] ?? `${int_to_words(o)}th`}`;
  }
  return `${int_to_words(n)}th`;
}

export function _date(fullMatch: string, moStr: string, dStr: string, yStr: string): string {
  const mo = Number(moStr);
  const d = Number(dStr);
  const y = Number(yStr);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return fullMatch;
  return `${MONTHS[mo - 1]} ${ordinal_word(d)} ${year_to_words(y)}`;
}

export function _money(
  _fullMatch: string,
  symbol: string,
  wholeRaw: string,
  fracRaw?: string,
): string {
  const cleanWhole = Number(wholeRaw.replace(/,/g, ''));
  const isRupee = symbol.includes('₹') || symbol.toLowerCase().includes('rs');
  const majorUnit = isRupee ? (cleanWhole === 1 ? 'rupee' : 'rupees') : cleanWhole === 1 ? 'dollar' : 'dollars';
  const minorUnit = isRupee ? 'paise' : 'cent';

  let result = `${int_to_words(cleanWhole)} ${majorUnit}`;
  if (fracRaw) {
    const minorVal = Number(fracRaw.padEnd(2, '0'));
    if (minorVal > 0) {
      if (isRupee) {
        result += ` and ${int_to_words(minorVal)} ${minorUnit}`;
      } else {
        result += ` and ${int_to_words(minorVal)} ${minorVal === 1 ? 'cent' : 'cents'}`;
      }
    }
  }
  return result;
}

export function _time(_fullMatch: string, hStr: string, mmStr: string | undefined, apStr: string): string {
  const h = Number(hStr);
  const ap = apStr.toLowerCase();
  let result = int_to_words(h);
  if (mmStr !== undefined && mmStr !== '') {
    const mv = Number(mmStr);
    result += mv === 0 ? " o'clock" : ` ${int_to_words(mv)}`;
  }
  return `${result} ${ap === 'a' ? 'AM' : 'PM'}`;
}

export function _abbr(word: string): string {
  const key = word.toLowerCase();
  return ABBREVIATIONS[key] ?? word;
}

export function _acro(word: string): string {
  if (SPOKEN_ACRONYMS.has(word)) return word;
  return word.split('').join('-');
}

export function normalise(raw: string): string {
  if (!raw) return '';
  let out = raw;

  out = out.replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g, (m, mo, d, y) => _date(m, mo, d, y));

  out = out.replace(
    /(\$|₹|\bRs\.?)\s*([\d,]+)(?:\.(\d{1,2}))?/gi,
    (m, sym, whole, frac) => _money(m, sym, whole, frac),
  );

  out = out.replace(/#(\d+)/g, (_, num) => `number ${int_to_words(Number(num))}`);

  out = out.replace(/\b(\d{1,3})(?:st|nd|rd|th)\b/gi, (_, num) => ordinal_word(Number(num)));

  out = out.replace(/\b(\d+)(?:\.(\d+))?%/g, (_, whole, dec) => {
    if (!dec) return `${int_to_words(Number(whole))} percent`;
    const decWords = dec
      .split('')
      .map((d: string) => ONES[Number(d)] ?? d)
      .join(' ');
    return `${int_to_words(Number(whole))} point ${decWords} percent`;
  });

  out = out.replace(/\b(\d{1,2})(?::(\d{2}))?\s*([ap])m\b/gi, (m, h, mm, ap) => _time(m, h, mm, ap));

  out = out.replace(/\b(?:19|20)\d{2}\b/g, (y) => year_to_words(Number(y)));

  out = out.replace(/\b(\d+)\.(\d+)\b/g, (_, whole, dec) => {
    const decWords = dec
      .split('')
      .map((d: string) => ONES[Number(d)] ?? d)
      .join(' ');
    return `${int_to_words(Number(whole))} point ${decWords}`;
  });

  out = out.replace(/\b[A-Za-z]+\.?/g, (word) => _abbr(word));

  out = out.replace(/\b[A-Z]{2,5}\b/g, (word) => _acro(word));

  out = out
    .replace(/\s*&\s*/g, ' and ')
    .replace(/\s*\+\s*/g, ' plus ')
    .replace(/(\w)@(\w)/g, '$1 at $2');

  out = out.replace(/\b\d{1,6}\b/g, (num) => int_to_words(Number(num)));

  return out.replace(/\s+/g, ' ').trim();
}

export function heuristic_g2p(word: string): string {
  const w = word.toLowerCase();
  const out: string[] = [];
  const digraphs: Record<string, string> = {
    th: 'TH',
    sh: 'SH',
    ch: 'CH',
    ng: 'NG',
    ph: 'F',
    ck: 'K',
    qu: 'K W',
    wh: 'W',
    oo: 'UW',
    ee: 'IY',
    ea: 'IY',
    ai: 'EY',
    ay: 'EY',
    ou: 'AW',
    ow: 'OW',
    oi: 'OY',
    oy: 'OY',
  };

  let i = 0;
  while (i < w.length) {
    const three = w.slice(i, i + 3);
    const two = w.slice(i, i + 2);
    if (three === 'tch') {
      out.push('CH');
      i += 3;
      continue;
    }
    if (three === 'ing') {
      out.push('IH NG');
      i += 3;
      continue;
    }
    if (digraphs[two]) {
      out.push(digraphs[two]);
      i += 2;
      continue;
    }
    const c = w[i];
    const isLast = i === w.length - 1;
    const singleMap: Record<string, string> = {
      a: 'AE',
      e: 'EH',
      i: 'IH',
      o: 'AA',
      u: 'AH',
      y: isLast ? 'IY' : 'Y',
      b: 'B',
      c: 'K',
      d: 'D',
      f: 'F',
      g: 'G',
      h: 'HH',
      j: 'JH',
      k: 'K',
      l: 'L',
      m: 'M',
      n: 'N',
      p: 'P',
      r: 'R',
      s: 'S',
      t: 'T',
      v: 'V',
      w: 'W',
      x: 'K S',
      z: 'Z',
    };
    if (singleMap[c]) out.push(singleMap[c]);
    i += 1;
  }

  if (w.endsWith('e') && w.length > 2 && out.length > 1 && out[out.length - 1] === 'EH') {
    out.pop();
  }
  return out.join(' ');
}

export interface PhonemeEntry {
  word: string;
  phonemes: string;
  source: 'dict' | 'heuristic';
}

export function text_to_phonemes(text: string): PhonemeEntry[] {
  const rows: PhonemeEntry[] = [];
  const tokens = text.split(/(\s+|[.,!?;:()'"])/);
  for (const tok of tokens) {
    if (!tok || /^(\s+|[.,!?;:()'"]+)$/.test(tok)) continue;
    const dictKey = tok.toLowerCase().replace(/[^a-z'-]/g, '');
    const strippedKey = tok.toLowerCase().replace(/[^a-z']/g, '');
    if (!strippedKey && !dictKey) continue;

    if (PHONEME_DICT[dictKey]) {
      rows.push({word: tok, phonemes: PHONEME_DICT[dictKey], source: 'dict'});
    } else if (PHONEME_DICT[strippedKey]) {
      rows.push({word: tok, phonemes: PHONEME_DICT[strippedKey], source: 'dict'});
    } else {
      rows.push({word: tok, phonemes: heuristic_g2p(strippedKey || dictKey), source: 'heuristic'});
    }
  }
  return rows;
}
````

#### File: `src/lib/voiceStateMachine.ts`

````ts
import type {VoiceState} from '../types';

export type VoiceEvent =
  | 'START_LISTENING'
  | 'START_RECORDING'
  | 'SPEECH_ENDED'
  | 'TRANSCRIPT_READY'
  | 'FIRST_AUDIO_BYTE'
  | 'PLAYBACK_COMPLETE'
  | 'BARGE_IN'
  | 'FAIL'
  | 'RESET';

export interface VoiceStateMeta {
  state: VoiceState;
  label: string;
  hint: string;
  isBusy: boolean;
  canInterrupt: boolean;
}

const VALID_TRANSITIONS: Record<VoiceState, VoiceEvent[]> = {
  idle: ['START_LISTENING', 'START_RECORDING', 'SPEECH_ENDED', 'TRANSCRIPT_READY', 'FAIL', 'RESET'],
  listening: ['START_RECORDING', 'SPEECH_ENDED', 'TRANSCRIPT_READY', 'BARGE_IN', 'FAIL', 'RESET'],
  recording: ['SPEECH_ENDED', 'TRANSCRIPT_READY', 'BARGE_IN', 'FAIL', 'RESET'],
  transcribing: ['TRANSCRIPT_READY', 'BARGE_IN', 'FAIL', 'RESET'],
  thinking: ['FIRST_AUDIO_BYTE', 'PLAYBACK_COMPLETE', 'BARGE_IN', 'FAIL', 'RESET'],
  speaking: ['PLAYBACK_COMPLETE', 'BARGE_IN', 'FAIL', 'RESET'],
  interrupted: ['START_LISTENING', 'START_RECORDING', 'RESET', 'FAIL'],
  error: ['START_LISTENING', 'START_RECORDING', 'TRANSCRIPT_READY', 'RESET'],
};

export function transitionVoiceState(current: VoiceState, event: VoiceEvent): VoiceState {
  if (!VALID_TRANSITIONS[current].includes(event)) {
    if (event === 'RESET') return 'idle';
    if (event === 'FAIL') return 'error';
    if (event === 'BARGE_IN') return 'interrupted';
    return current;
  }

  switch (event) {
    case 'START_LISTENING':
      return 'listening';
    case 'START_RECORDING':
      return 'recording';
    case 'SPEECH_ENDED':
      return 'transcribing';
    case 'TRANSCRIPT_READY':
      return 'thinking';
    case 'FIRST_AUDIO_BYTE':
      return 'speaking';
    case 'PLAYBACK_COMPLETE':
    case 'RESET':
      return 'idle';
    case 'BARGE_IN':
      return 'interrupted';
    case 'FAIL':
      return 'error';
  }
}

export function describeVoiceState(state: VoiceState): VoiceStateMeta {
  switch (state) {
    case 'idle':
      return {
        state,
        label: 'Tap to speak',
        hint: 'Ask naturally in Hindi, Hinglish, or Indian English',
        isBusy: false,
        canInterrupt: false,
      };
    case 'listening':
      return {
        state,
        label: 'Listening...',
        hint: 'Speak naturally — endpointing detects when you finish',
        isBusy: true,
        canInterrupt: true,
      };
    case 'recording':
      return {
        state,
        label: 'Recording audio...',
        hint: 'Capturing WebM audio buffer for Whisper / Gemini STT',
        isBusy: true,
        canInterrupt: true,
      };
    case 'transcribing':
      return {
        state,
        label: 'Transcribing speech...',
        hint: 'Converting waveform frames to text transcript',
        isBusy: true,
        canInterrupt: true,
      };
    case 'thinking':
      return {
        state,
        label: 'Thinking...',
        hint: 'Running safety checks, memory context, tools & LLM',
        isBusy: true,
        canInterrupt: true,
      };
    case 'speaking':
      return {
        state,
        label: 'Speaking — tap or speak to interrupt',
        hint: 'Streaming sentence chunks to speaker · Barge-in ready',
        isBusy: true,
        canInterrupt: true,
      };
    case 'interrupted':
      return {
        state,
        label: 'Interrupted — listening again',
        hint: 'Audio cancelled cleanly · Switching back to mic',
        isBusy: true,
        canInterrupt: false,
      };
    case 'error':
      return {
        state,
        label: 'Microphone or service error',
        hint: 'Tap orb to retry or type below',
        isBusy: false,
        canInterrupt: false,
      };
  }
}
````

#### File: `src/lib/voiceUtils.ts`

````ts
import type {ChatMessage} from '../types';
import {normalise} from './textNormaliser';

export interface SensitiveCheckResult {
  hasSensitive: boolean;
  warning: string | null;
  redactedText: string;
  types: string[];
}

export function detectSensitiveInput(rawText: string): SensitiveCheckResult {
  const text = rawText.trim();
  if (!text) {
    return {hasSensitive: false, warning: null, redactedText: '', types: []};
  }

  let redacted = text;
  const types: string[] = [];

  const cardPattern = /\b(?:\d[ -]*?){13,19}\b/g;
  if (cardPattern.test(redacted)) {
    redacted = redacted.replace(/\b(?:\d[ -]*?){12,19}\b/g, (match) => {
      const digits = match.replace(/\D/g, '');
      if (digits.length >= 12 && digits.length <= 19) {
        if (!types.includes('Card number')) types.push('Card number');
        return '[REDACTED_CARD]';
      }
      return match;
    });
  }

  const otpPattern = /\b(otp|one[\s-]*time[\s-]*password|verification[\s-]*code)\s*(?:is|was|:|=|-)?\s*(\d{4,8})\b/gi;
  if (otpPattern.test(redacted)) {
    types.push('OTP');
    redacted = redacted.replace(otpPattern, '$1 [REDACTED_OTP]');
  }

  const pinPattern = /\b(upi[\s-]*pin|m[\s-]*pin|mpin|atm[\s-]*pin|pin)\s*(?:is|was|hai|:|=|-)?\s*(\d{4,6})\b/gi;
  if (pinPattern.test(redacted)) {
    types.push('UPI/ATM PIN');
    redacted = redacted.replace(pinPattern, '$1 [REDACTED_PIN]');
  }

  const cvvPattern = /\b(cvv|cvc)\s*(?:is|was|hai|:|=|-)?\s*(\d{3,4})\b/gi;
  if (cvvPattern.test(redacted)) {
    types.push('CVV');
    redacted = redacted.replace(cvvPattern, '$1 [REDACTED_CVV]');
  }

  const passwordPattern = /\b(password|passcode)\s*(?:is|was|hai|:|=|-)\s*([^\s,;]{3,})/gi;
  if (passwordPattern.test(redacted)) {
    types.push('Password');
    redacted = redacted.replace(passwordPattern, '$1 [REDACTED_PASSWORD]');
  }

  if (types.length === 0) {
    return {hasSensitive: false, warning: null, redactedText: text, types: []};
  }

  return {
    hasSensitive: true,
    warning:
      'Never share your real OTP, UPI PIN, CVV, card number, or password—even with an assistant or caller. Sensitive digits were automatically masked and not saved.',
    redactedText: redacted,
    types,
  };
}

export function stripMarkdownForTTS(text: string): string {
  if (!text) return '';
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/[^\s)]+/g, (url) => {
      try {
        const parsed = new URL(url);
        return parsed.hostname.replace(/^www\./, '');
      } catch {
        return 'the official website';
      }
    })
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/_([^_\n]+)_/g, '$1')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/[()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeIndianSpeechText(text: string): string {
  const clean = stripMarkdownForTTS(text);
  return clean
    .replace(/₹\s*([\d,]+(?:\.\d{1,2})?)/g, '$1 rupees')
    .replace(/\bRs\.?\s*([\d,]+(?:\.\d{1,2})?)/gi, '$1 rupees')
    .replace(/\b1930\b/g, '1 9 3 0')
    .replace(/\bUPI\b/g, 'U P I')
    .replace(/\bOTP\b/g, 'O T P')
    .replace(/\bPIN\b/g, 'P I N')
    .replace(/\bCVV\b/g, 'C V V')
    .replace(/\bNCRP\b/g, 'N C R P')
    .replace(/\bRBI\b/g, 'R B I')
    .replace(/\bNPCI\b/g, 'N P C I')
    .replace(/\bUTR\b/g, 'U T R')
    .replace(/\s+/g, ' ')
    .trim();
}

export function splitForSpeechChunks(text: string, maxLength = 180): string[] {
  const normalized = normalizeIndianSpeechText(text);
  if (!normalized) return [];
  if (normalized.length <= maxLength) return [normalized];

  const sentences = normalized.split(/(?<=[.!?।])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if (!sentence) continue;
    if (sentence.length > maxLength) {
      if (current) {
        chunks.push(current.trim());
        current = '';
      }
      const words = sentence.split(/\s+/);
      let piece = '';
      for (const word of words) {
        if ((piece + ' ' + word).trim().length > maxLength) {
          if (piece) chunks.push(piece.trim());
          piece = word;
        } else {
          piece = (piece + ' ' + word).trim();
        }
      }
      if (piece) chunks.push(piece.trim());
      continue;
    }

    if ((current + ' ' + sentence).trim().length > maxLength) {
      if (current) chunks.push(current.trim());
      current = sentence;
    } else {
      current = (current + ' ' + sentence).trim();
    }
  }

  if (current) chunks.push(current.trim());
  return chunks;
}

export function word_count(text: string): number {
  if (!text) return 0;
  return (text.match(/\b\w+(?:[-']\w+)*\b/g) ?? []).length;
}

export function has_markdown(text: string): boolean {
  if (!text) return false;
  const patterns = [
    /```/,
    /^\s{0,3}#{1,6}\s+/m,
    /\*\*.*?\*\*|__.*?__/,
    /(?<!\w)\*[^*\n]+\*(?!\w)|(?<!\w)_[^_\n]+_(?!\w)/,
    /\[[^\]]+\]\([^)]+\)/,
  ];
  return patterns.some((p) => p.test(text));
}

export function has_lists(text: string): boolean {
  if (!text) return false;
  return /^\s*(?:[-*+]|\d+\.)\s+/m.test(text);
}

export interface VoiceAnalysisReport {
  wordCount: number;
  hasMarkdown: boolean;
  hasLists: boolean;
  hasParentheses: boolean;
  hasTables: boolean;
  needsNormalisation: boolean;
  voiceFriendly: boolean;
  issues: string[];
  summary: string;
  normalisedPreview: string;
}

export function voice_analysis(text: string, maxWords = 55): VoiceAnalysisReport {
  const wc = word_count(text);
  const md = has_markdown(text);
  const lst = has_lists(text);
  const parens = text.includes('(') || text.includes(')');
  const tables = /\|[^\n]+\|/.test(text);
  const needsNorm = /(\$\d+|₹\s*\d+|\b\d{1,2}\/\d{1,2}\/\d{4}\b|\b\d{1,2}(?::\d{2})?\s*[ap]m\b)/i.test(text);

  const issues: string[] = [];
  if (wc > maxWords) {
    issues.push(`Too long (${wc} words; target under ${maxWords} words for spoken replies).`);
  }
  if (md) {
    issues.push('Contains markdown characters (*, _, #) that TTS may pronounce literally.');
  }
  if (lst) {
    issues.push('Contains bullet or numbered list formatting unsuitable for speech.');
  }
  if (parens) {
    issues.push('Contains parentheses which disrupt spoken prosody.');
  }
  if (tables) {
    issues.push('Contains table pipes unsuitable for linear speech playback.');
  }

  const summary =
    issues.length === 0
      ? `Voice-friendly (${wc} words, no markdown, no lists)`
      : issues.join(' | ');

  return {
    wordCount: wc,
    hasMarkdown: md,
    hasLists: lst,
    hasParentheses: parens,
    hasTables: tables,
    needsNormalisation: needsNorm,
    voiceFriendly: issues.length === 0,
    issues,
    summary,
    normalisedPreview: normalise(stripMarkdownForTTS(text)),
  };
}

export function analyzeVoiceFriendliness(text: string) {
  const report = voice_analysis(text, 75);
  return {
    wordCount: report.wordCount,
    hasMarkdown: report.hasMarkdown,
    hasLists: report.hasLists,
    voiceFriendly: !report.hasMarkdown && !report.hasLists && report.wordCount <= 75,
  };
}

export function buildContextWindow(
  messages: ChatMessage[],
  windowTurns = 4,
): Array<{role: 'user' | 'assistant'; content: string}> {
  const clean = messages.filter((m) => !m.error && m.text.trim().length > 0);
  const maxMessages = windowTurns * 2;
  const sliced = clean.length > maxMessages ? clean.slice(-maxMessages) : clean;
  return sliced.map((m) => ({
    role: m.role,
    content: m.text,
  }));
}

export function computeRmsEnergy(samples: Uint8Array): number {
  if (!samples.length) return 0;
  let sumSquares = 0;
  for (let i = 0; i < samples.length; i++) {
    const centered = (samples[i] - 128) / 128;
    sumSquares += centered * centered;
  }
  return Math.sqrt(sumSquares / samples.length);
}

export function shouldTriggerVoiceBargeIn(
  rms: number,
  elapsedSincePlaybackMs: number,
  consecutiveHits: number,
  options: {threshold?: number; warmupMs?: number; requiredHits?: number} = {},
): {triggered: boolean; nextHits: number} {
  const threshold = options.threshold ?? 0.065;
  const warmupMs = options.warmupMs ?? 380;
  const requiredHits = options.requiredHits ?? 3;

  if (elapsedSincePlaybackMs < warmupMs) {
    return {triggered: false, nextHits: 0};
  }

  if (rms >= threshold) {
    const nextHits = consecutiveHits + 1;
    return {triggered: nextHits >= requiredHits, nextHits};
  }

  return {triggered: false, nextHits: 0};
}
````


---

### 5. UI Components (`src/components/*.tsx`)

#### File: `src/components/AssistantView.tsx`

````tsx
import {
  AlertTriangle,
  ArrowUp,
  ExternalLink,
  Lock,
  Phone,
  Plus,
  QrCode,
  RotateCcw,
  ShieldAlert,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import type {FormEvent} from 'react';
import {FRAUD_CATEGORY_LABELS, getDeterministicGuidance} from '../lib/fraudWorkflow';
import type {
  ChatMessage,
  DemoBankId,
  DemoBankState,
  FraudAssessment,
  LanguageMode,
  VoiceState,
} from '../types';
import {DemoBankCard} from './DemoBankCard';
import {VoiceOrb} from './VoiceOrb';

interface AssistantViewProps {
  messages: ChatMessage[];
  language: LanguageMode;
  voiceState: VoiceState;
  interimTranscript: string;
  streamingAssistantText?: string;
  errorMessage: string | null;
  sensitiveWarning: string | null;
  isMuted: boolean;
  voiceLevel: number;
  bargeInEnabled: boolean;
  voiceInterruptEnabled: boolean;
  speechSupported: boolean;
  activeTtsSource: string | null;
  activeFraudAssessment: FraudAssessment;
  demoBankState: DemoBankState;
  isOnline: boolean;
  geminiConfigured: boolean | null;
  onLanguageChange: (lang: LanguageMode) => void;
  onOrbPress: () => void;
  onStopAll: () => void;
  onToggleMute: () => void;
  onReplay: (text?: string) => void;
  onSendMessage: (text: string) => void;
  onNewConversation: () => void;
  onOpenFraudGuidance: () => void;
  onDismissError: () => void;
  onSelectDemoBank: (bankId: DemoBankId) => void;
  onToggleDemoEnabled: () => void;
  onConfirmDemoFreeze: () => void;
  onCancelDemoFreeze: () => void;
  onResetDemoBank: () => void;
}

const LANGUAGE_OPTIONS: Array<{id: LanguageMode; label: string}> = [
  {id: 'hinglish', label: 'Hinglish'},
  {id: 'hi-IN', label: 'हिंदी'},
  {id: 'en-IN', label: 'English (IN)'},
];

const QUICK_ACTIONS = [
  {
    label: 'Block my account',
    prompt: 'Mere account se anjaan Rs. 45,000 UPI debit hua hai, turant block my account.',
    Icon: Lock,
  },
  {
    label: 'Freeze recent UPI',
    prompt: 'Freeze recent UPI transaction, unknown debit detected.',
    Icon: ShieldAlert,
  },
  {
    label: 'Fake QR scam',
    prompt: 'Someone sent a QR code saying I will receive money if I scan it.',
    Icon: QrCode,
  },
  {
    label: '1930 helpline',
    prompt: '1930 helpline par complaint kaise karein?',
    Icon: Phone,
  },
];

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AssistantView({
  messages,
  language,
  voiceState,
  interimTranscript,
  streamingAssistantText = '',
  errorMessage,
  sensitiveWarning,
  isMuted,
  voiceLevel,
  bargeInEnabled,
  voiceInterruptEnabled,
  speechSupported,
  activeTtsSource,
  activeFraudAssessment,
  demoBankState,
  isOnline,
  geminiConfigured,
  onLanguageChange,
  onOrbPress,
  onStopAll,
  onToggleMute,
  onReplay,
  onSendMessage,
  onNewConversation,
  onOpenFraudGuidance,
  onDismissError,
  onSelectDemoBank,
  onToggleDemoEnabled,
  onConfirmDemoFreeze,
  onCancelDemoFreeze,
  onResetDemoBank,
}: AssistantViewProps) {
  const [draftText, setDraftText] = useState('');
  const threadEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (messages.length === 0 && !interimTranscript.trim() && !streamingAssistantText.trim()) return;
    threadEndRef.current?.scrollIntoView({behavior: 'smooth', block: 'end'});
  }, [messages.length, interimTranscript, streamingAssistantText]);

  const hasAssistantReply = messages.some((m) => m.role === 'assistant' && !m.error);
  const isThinkingOrTranscribing =
    voiceState === 'transcribing' || voiceState === 'thinking' || voiceState === 'interrupted';
  const isBusy =
    voiceState === 'listening' ||
    voiceState === 'recording' ||
    isThinkingOrTranscribing ||
    voiceState === 'speaking';
  const guidance = activeFraudAssessment.isFraud
    ? getDeterministicGuidance(activeFraudAssessment.category, language)
    : null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = draftText.trim();
    if (!text || isThinkingOrTranscribing) return;
    setDraftText('');
    onSendMessage(text);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-4 pb-24 md:py-8">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[356px_1fr] lg:items-start">
        {/* Left / Top Focal Anchor: Liquid-Glass Voice Stage */}
        <section
          aria-label="Voice controls"
          className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-6 lg:sticky lg:top-24"
        >
          <div className="flex items-center justify-between gap-2">
            <h1 className="font-display text-lg font-semibold text-slate-900">
              Suraksha Voice
            </h1>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={onNewConversation}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-white/70 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-white whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New chat</span>
              </button>
            )}
          </div>

          {/* Language Selector */}
          <div
            role="group"
            aria-label="Voice language mode"
            className="mt-3.5 grid grid-cols-3 gap-1 rounded-2xl glass-pill-bar p-1"
          >
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onLanguageChange(opt.id)}
                  className={`min-h-[38px] rounded-xl px-2 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Primary Interactive Voice Orb */}
          <div className="my-2">
            <VoiceOrb
              voiceState={voiceState}
              speechSupported={speechSupported}
              bargeInEnabled={bargeInEnabled}
              voiceInterruptEnabled={voiceInterruptEnabled}
              voiceLevel={voiceLevel}
              onPress={onOrbPress}
            />
          </div>

          {/* Minimal State Caption */}
          <div className="min-h-[22px] text-center text-xs text-slate-600">
            {voiceState === 'listening' && (
              <span className="font-medium text-blue-700">Listening… speak now</span>
            )}
            {voiceState === 'recording' && (
              <span className="font-medium text-rose-700">Recording audio… tap orb when done</span>
            )}
            {voiceState === 'transcribing' && (
              <span className="font-medium text-slate-700">Transcribing speech…</span>
            )}
            {voiceState === 'thinking' && (
              <span className="font-medium text-slate-700">Thinking…</span>
            )}
            {voiceState === 'interrupted' && (
              <span className="font-medium text-amber-700">Interrupted — switching back to mic</span>
            )}
            {voiceState === 'speaking' && (
              <span className="font-medium text-slate-800">
                {voiceInterruptEnabled
                  ? 'Speaking · Speak anytime to interrupt'
                  : activeTtsSource === 'device'
                    ? 'Speaking · Device Voice'
                    : `Speaking · ${activeTtsSource || 'Neural'} Voice`}
              </span>
            )}
            {voiceState === 'idle' && (
              <span>
                {isMuted
                  ? 'Audio muted'
                  : voiceInterruptEnabled
                    ? 'Tap to talk · Interrupt anytime by speaking'
                    : 'Tap the orb and speak naturally'}
              </span>
            )}
            {voiceState === 'error' && (
              <span className="font-medium text-amber-700">Voice paused — type below</span>
            )}
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mt-2.5 flex items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50/95 px-3 py-2 text-xs text-amber-950"
            >
              <span className="leading-snug">{errorMessage}</span>
              <button
                type="button"
                onClick={onDismissError}
                className="shrink-0 rounded-lg px-2 py-1 font-medium text-amber-900 hover:bg-amber-100"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Stop / Replay / Mute Controls */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={onStopAll}
              disabled={!isBusy}
              aria-label="Stop voice interaction"
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-white/80 bg-white/75 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
            >
              <Square className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Stop</span>
            </button>

            <button
              type="button"
              onClick={() => onReplay()}
              disabled={!hasAssistantReply || isThinkingOrTranscribing}
              aria-label="Replay last response"
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border border-white/80 bg-white/75 px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Replay</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute assistant speech' : 'Mute assistant speech'}
              aria-pressed={isMuted}
              className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                isMuted
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-white/80 bg-white/75 text-slate-700 hover:bg-white'
              }`}
            >
              {isMuted ? (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{isMuted ? 'Muted' : 'Mute'}</span>
            </button>
          </div>
        </section>

        {/* Right Workspace: Simulated Indian Bank Sandbox + Live Transcript */}
        <div className="space-y-3.5">
          <DemoBankCard
            bankState={demoBankState}
            onSelectBank={onSelectDemoBank}
            onToggleEnabled={onToggleDemoEnabled}
            onConfirmFreeze={onConfirmDemoFreeze}
            onCancelFreeze={onCancelDemoFreeze}
            onResetDemo={onResetDemoBank}
          />

          <section
            aria-label="Conversation transcript and input"
            className="flex min-h-[320px] lg:min-h-[420px] flex-col rounded-3xl border border-white/80 glass-surface overflow-hidden"
          >
            {(!isOnline || geminiConfigured === false) && (
              <div className="border-b border-amber-200/80 bg-amber-50/90 px-5 py-2.5 text-xs text-amber-900">
                {!isOnline
                  ? 'Offline mode — 1930 guidance & local history work without internet.'
                  : 'Add GEMINI_API_KEY in Secrets to enable live AI replies.'}
              </div>
            )}

            {sensitiveWarning && (
              <div
                role="alert"
                className="flex items-start gap-2.5 border-b border-rose-200 bg-rose-50/95 px-5 py-3 text-xs text-rose-900"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" aria-hidden="true" />
                <p className="leading-relaxed">{sensitiveWarning}</p>
              </div>
            )}

            {/* Transcript / Quick Voice Chips */}
            <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
              {messages.length === 0 && !interimTranscript && !streamingAssistantText ? (
                <div className="flex h-full flex-col justify-center py-2">
                  <h2 className="font-display text-base sm:text-lg font-semibold tracking-tight text-slate-900">
                    Bol kar poochein — ya tap karein
                  </h2>

                  <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {QUICK_ACTIONS.map(({label, prompt, Icon}) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => onSendMessage(prompt)}
                        className="flex min-h-[52px] items-center gap-3 rounded-2xl border border-white/90 bg-white/70 px-4 py-3 text-left text-sm font-medium text-slate-800 transition-all hover:bg-white hover:shadow-sm"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-700">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="truncate">{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg) => {
                    const isUser = msg.role === 'user';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[90%] sm:max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                            isUser
                              ? 'bg-slate-900 text-white shadow-sm'
                              : msg.error
                                ? 'border border-amber-200 bg-amber-50 text-amber-950'
                                : 'border border-white/90 bg-white/85 text-slate-800 shadow-xs'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{msg.text}</p>

                          {!isUser && !msg.error && ((msg.toolTrace && msg.toolTrace.length > 0) || (msg.citations && msg.citations.length > 0)) && (
                            <details className="mt-2 border-t border-slate-200/70 pt-2 text-[11px] text-slate-600">
                              <summary className="cursor-pointer font-medium text-blue-700 select-none">
                                {msg.toolTrace?.length ? `${msg.toolTrace.length} tool(s)` : ''}
                                {msg.toolTrace?.length && msg.citations?.length ? ' · ' : ''}
                                {msg.citations?.length ? `${msg.citations.length} RAG source(s)` : ''}
                              </summary>
                              <div className="mt-1.5 space-y-1">
                                {msg.toolTrace?.map((t, i) => (
                                  <div key={`${t.name}-${i}`} className="font-mono text-[10px] text-slate-700">
                                    {t.name}({JSON.stringify(t.args)}) → {t.status} ({t.durationMs} ms)
                                  </div>
                                ))}
                                {msg.citations?.map((c) => (
                                  <div key={`${c.docId}-${c.chunkIndex}`} className="text-[11px] text-slate-600">
                                    [{c.docTitle} #{c.chunkIndex + 1} · {c.score.toFixed(2)}] {c.snippet}
                                  </div>
                                ))}
                              </div>
                            </details>
                          )}
                        </div>

                        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 px-1 text-[11px] text-slate-500">
                          <span>{isUser ? 'You' : 'SurakshaVoice'}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{formatTime(msg.timestamp)}</span>
                          {typeof msg.latencyMs === 'number' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {typeof msg.ttftMs === 'number' && msg.ttftMs > 0
                                  ? `TTFT ${msg.ttftMs} / ${msg.latencyMs} ms`
                                  : `${msg.latencyMs} ms`}
                              </span>
                            </>
                          )}
                          {msg.providerLabel && !isUser && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-[10px]">{msg.providerLabel}</span>
                            </>
                          )}
                          {msg.voiceQualityNote && !isUser && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[10px] text-slate-500">{msg.voiceQualityNote}</span>
                            </>
                          )}
                          {!isUser && !msg.error && (
                            <>
                              <span aria-hidden="true">·</span>
                              <button
                                type="button"
                                onClick={() => onReplay(msg.text)}
                                className="inline-flex items-center gap-1 font-medium text-blue-700 hover:underline"
                              >
                                <Volume2 className="h-3 w-3" aria-hidden="true" />
                                <span>Listen</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {interimTranscript && (
                    <div className="flex flex-col items-end">
                      <div className="max-w-[90%] sm:max-w-[82%] rounded-2xl border border-blue-200 bg-blue-50/85 px-4 py-3 text-sm text-blue-950">
                        <p>{interimTranscript}</p>
                      </div>
                      <span className="mt-1 px-1 text-[11px] text-blue-700">Live speech…</span>
                    </div>
                  )}

                  {streamingAssistantText && (
                    <div className="flex flex-col items-start">
                      <div className="max-w-[90%] sm:max-w-[82%] rounded-2xl border border-white/90 bg-white/85 px-4 py-3 text-sm leading-relaxed text-slate-800 shadow-xs">
                        <p className="whitespace-pre-wrap">{streamingAssistantText}</p>
                      </div>
                      <span className="mt-1 px-1 text-[11px] text-blue-700">Streaming reply…</span>
                    </div>
                  )}

                  {guidance && (
                    <div
                      data-testid="deterministic-fraud-strip"
                      className="rounded-2xl border border-rose-200/80 bg-white/85 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <ShieldAlert className="h-4 w-4 text-rose-700 shrink-0" aria-hidden="true" />
                          <h3 className="font-display text-sm font-semibold text-slate-900">
                            {guidance.title}
                          </h3>
                        </div>
                        <span className="text-xs text-slate-500">
                          {FRAUD_CATEGORY_LABELS[activeFraudAssessment.category]}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        <a
                          href="tel:1930"
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-rose-700 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-rose-800 whitespace-nowrap"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Call 1930</span>
                        </a>

                        <a
                          href="https://cybercrime.gov.in"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>cybercrime.gov.in</span>
                        </a>

                        <button
                          type="button"
                          onClick={onOpenFraudGuidance}
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap"
                        >
                          <span>Bank Directory</span>
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
              <div ref={threadEndRef} />
            </div>

            {/* Fallback Text Input Bar */}
            <form
              onSubmit={handleSubmit}
              className="border-t border-white/70 bg-white/60 p-3 sm:p-4 backdrop-blur-md"
            >
              <div className="flex items-center gap-2">
                <label htmlFor="assistant-text-input" className="sr-only">
                  Type a message in Hindi, Hinglish, or English
                </label>
                <input
                  id="assistant-text-input"
                  type="text"
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder="Type in Hindi, Hinglish, or English…"
                  disabled={isThinkingOrTranscribing}
                  className="min-h-[44px] flex-1 rounded-2xl border border-slate-200/90 bg-white/90 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={!draftText.trim() || isThinkingOrTranscribing}
                  aria-label="Send message"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  <ArrowUp className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
````

#### File: `src/components/BankEmblem.tsx`

````tsx
interface BankEmblemProps {
  bankId: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: 'h-7 w-7',
  md: 'h-10 w-10',
  lg: 'h-11 w-11',
};

/**
 * Crisp inline SVG emblems representing Indian banking institutions & UPI network
 * with zero external image dependencies.
 */
export function BankEmblem({bankId, size = 'md'}: BankEmblemProps) {
  const box = SIZE_CLASSES[size];
  const key = bankId.toLowerCase();

  if (key === 'sbi') {
    return (
      <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
        <defs>
          <linearGradient id="sv-sbi-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1D63D8" />
            <stop offset="100%" stopColor="#0D3B8E" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="12" fill="url(#sv-sbi-g)" />
        <circle cx="20" cy="18.5" r="9.5" fill="#FFFFFF" />
        <circle cx="20" cy="18.5" r="3.4" fill="#134DB3" />
        <rect x="18.5" y="21.5" width="3" height="7" rx="1" fill="#134DB3" />
      </svg>
    );
  }

  if (key === 'hdfc') {
    return (
      <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
        <rect width="40" height="40" rx="12" fill="#0A2D6E" />
        <rect x="9" y="9" width="22" height="22" rx="2.5" fill="#DC2626" />
        <rect x="14" y="14" width="12" height="12" rx="1" fill="#FFFFFF" />
        <rect x="17.5" y="17.5" width="5" height="5" fill="#0A2D6E" />
        <rect x="18.8" y="8" width="2.4" height="6" fill="#0A2D6E" />
        <rect x="18.8" y="26" width="2.4" height="6" fill="#0A2D6E" />
        <rect x="8" y="18.8" width="6" height="2.4" fill="#0A2D6E" />
        <rect x="26" y="18.8" width="6" height="2.4" fill="#0A2D6E" />
      </svg>
    );
  }

  if (key === 'icici') {
    return (
      <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
        <defs>
          <linearGradient id="sv-icici-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#9A3412" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="12" fill="url(#sv-icici-g)" />
        <circle cx="20" cy="13.5" r="3" fill="#FEF3C7" />
        <path d="M13 27c0-4.2 3.1-7.5 7-7.5s7 3.3 7 7.5" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <path d="M17 28.5c0-1.9 1.3-3.5 3-3.5s3 1.6 3 3.5" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (key === 'axis') {
    return (
      <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
        <rect width="40" height="40" rx="12" fill="#881337" />
        <path d="M20 9L30 29H24.6L20 19.2L15.4 29H10L20 9Z" fill="#FFFFFF" />
        <path d="M16.5 23.5H23.5L22 26.8H18L16.5 23.5Z" fill="#FDA4AF" />
      </svg>
    );
  }

  if (key === 'kotak') {
    return (
      <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
        <rect width="40" height="40" rx="12" fill="#B91C1C" />
        <circle cx="15.5" cy="20" r="6.5" fill="none" stroke="#FFFFFF" strokeWidth="2.8" />
        <circle cx="24.5" cy="20" r="6.5" fill="none" stroke="#93C5FD" strokeWidth="2.8" />
      </svg>
    );
  }

  if (key === 'pnb') {
    return (
      <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
        <rect width="40" height="40" rx="12" fill="#7F1D1D" />
        <rect x="10" y="10" width="20" height="20" rx="4" fill="#F59E0B" />
        <path d="M15 25V15h5.2c2.2 0 3.6 1.2 3.6 3.2s-1.4 3.2-3.6 3.2H18v3.6h-3zm3-6h2c.8 0 1.2-.4 1.2-.9s-.4-.9-1.2-.9h-2v1.8z" fill="#7F1D1D" />
      </svg>
    );
  }

  if (key === 'bob') {
    return (
      <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
        <rect width="40" height="40" rx="12" fill="#EA580C" />
        <path d="M11 16c3-3 6-3 9 0s6 3 9 0" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <path d="M11 23.5c3-3 6-3 9 0s6 3 9 0" stroke="#FFEDD5" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (key === 'canara') {
    return (
      <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
        <rect width="40" height="40" rx="12" fill="#0284C7" />
        <polygon points="20,9 30,27 10,27" fill="#FACC15" />
        <polygon points="20,15 25.5,25 14.5,25" fill="#0284C7" />
      </svg>
    );
  }

  // 'suraksha' / 'upi_apps' — Suraksha Voice of UPI shield + dual chevron
  return (
    <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
      <defs>
        <linearGradient id="sv-upi-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0F766E" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="url(#sv-upi-g)" />
      <path d="M13.5 12.5L21 20l-7.5 7.5" stroke="#FB923C" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M20.5 12.5L28 20l-7.5 7.5" stroke="#34D399" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}
````

#### File: `src/components/DemoBankCard.tsx`

````tsx
import {CheckCircle2, ChevronDown, ChevronUp, Lock, RotateCcw, ShieldAlert, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {DEMO_BANK_PROFILES} from '../lib/bankDemoEngine';
import type {DemoBankId, DemoBankState} from '../types';
import {BankEmblem} from './BankEmblem';

interface DemoBankCardProps {
  bankState: DemoBankState;
  onSelectBank: (bankId: DemoBankId) => void;
  onToggleEnabled: () => void;
  onConfirmFreeze: () => void;
  onCancelFreeze: () => void;
  onResetDemo: () => void;
}

const BANK_TABS: Array<{id: DemoBankId; label: string}> = [
  {id: 'sbi', label: 'SBI'},
  {id: 'hdfc', label: 'HDFC'},
  {id: 'icici', label: 'ICICI'},
  {id: 'suraksha', label: 'Suraksha UPI'},
];

export function DemoBankCard({
  bankState,
  onSelectBank,
  onToggleEnabled,
  onConfirmFreeze,
  onCancelFreeze,
  onResetDemo,
}: DemoBankCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const suspiciousTxn =
    bankState.transactions.find((t) => t.suspicious) ?? bankState.transactions[0];
  const isFrozen = bankState.accountStatus === 'FROZEN';
  const isPending = bankState.pendingFreeze && !isFrozen;

  // Automatically reveal the card details whenever a voice freeze flow is triggered
  useEffect(() => {
    if (isPending || isFrozen) {
      setIsExpanded(true);
    }
  }, [isPending, isFrozen]);

  return (
    <section
      aria-label="Simulated Indian Bank Integration Demo"
      data-testid="demo-bank-card"
      className="rounded-3xl border border-white/80 glass-surface p-3.5 sm:p-4 transition-all"
    >
      {/* Compact Header Strip */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <BankEmblem bankId={bankState.bankId} size="md" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate font-display text-sm font-semibold text-slate-900">
                {DEMO_BANK_PROFILES[bankState.bankId].bankName}
              </h2>
              <span className="shrink-0 rounded-md bg-slate-900/5 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600 tabular-nums">
                {bankState.accountMask}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
              <span
                data-testid={!isExpanded ? 'demo-account-status' : undefined}
                className={`font-semibold ${
                  !bankState.enabled
                    ? 'text-slate-400'
                    : isFrozen
                      ? 'text-rose-700'
                      : isPending
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                }`}
              >
                {!bankState.enabled
                  ? 'DEMO OFF'
                  : isFrozen
                    ? 'FROZEN'
                    : isPending
                      ? 'CONFIRM FREEZE'
                      : 'ACTIVE'}
              </span>
              {suspiciousTxn && bankState.enabled && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-slate-700">
                    -₹{suspiciousTxn.amount.toLocaleString('en-IN')} UPI
                  </span>
                </>
              )}
              <span className="hidden sm:inline text-slate-400">· Simulated Demo</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isExpanded && (
            <>
              <button
                type="button"
                onClick={onResetDemo}
                aria-label="Reset bank demo"
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-slate-200/80 bg-white/80 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-white whitespace-nowrap"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span className="hidden sm:inline">Reset</span>
              </button>

              <button
                type="button"
                onClick={onToggleEnabled}
                aria-pressed={bankState.enabled}
                className={`inline-flex min-h-[34px] items-center rounded-xl border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  bankState.enabled
                    ? 'border-blue-600/30 bg-blue-50/90 text-blue-800'
                    : 'border-slate-200 bg-white/70 text-slate-500'
                }`}
              >
                {bankState.enabled ? 'On' : 'Off'}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setIsExpanded((v) => !v)}
            aria-expanded={isExpanded}
            aria-label={isExpanded ? 'Collapse simulated bank panel' : 'Manage simulated bank demo'}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-slate-200/80 bg-white/80 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-white whitespace-nowrap"
          >
            <span>{isExpanded ? 'Hide' : 'Manage'}</span>
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Expandable Controls & Live Bank Sandbox */}
      {isExpanded && (
        <div className="mt-3 space-y-2.5 border-t border-slate-200/60 pt-3">
          <div
            role="group"
            aria-label="Select simulated Indian bank"
            className="grid grid-cols-4 gap-1.5 rounded-2xl glass-pill-bar p-1"
          >
            {BANK_TABS.map((tab) => {
              const active = bankState.bankId === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectBank(tab.id)}
                  className={`flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl px-2 py-1 text-xs font-medium transition-all whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <BankEmblem bankId={tab.id} size="sm" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.id === 'suraksha' ? 'UPI' : tab.label}</span>
                </button>
              );
            })}
          </div>

          {bankState.enabled && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-2xl border border-white/80 bg-white/60 px-3 py-2">
                  <div className="text-[11px] text-slate-500">Account Status</div>
                  <div
                    data-testid="demo-account-status"
                    className={`mt-0.5 flex items-center gap-1.5 font-display text-xs font-bold tracking-wide ${
                      isFrozen
                        ? 'text-rose-700'
                        : isPending
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {isFrozen ? (
                      <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : isPending ? (
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {isFrozen ? 'FROZEN' : isPending ? 'CONFIRM FREEZE' : 'ACTIVE'}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/80 bg-white/60 px-3 py-2">
                  <div className="text-[11px] text-slate-500">UPI Channel</div>
                  <div
                    data-testid="demo-upi-status"
                    className={`mt-0.5 font-display text-xs font-bold tracking-wide ${
                      bankState.upiStatus === 'BLOCKED' ? 'text-rose-700' : 'text-emerald-700'
                    }`}
                  >
                    {bankState.upiStatus}
                  </div>
                </div>
              </div>

              {suspiciousTxn && (
                <div
                  className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2 ${
                    suspiciousTxn.status === 'DISPUTED' || isPending
                      ? 'border-rose-200/90 bg-rose-50/70'
                      : 'border-white/80 bg-white/60'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium text-slate-900">
                      {suspiciousTxn.merchantOrVpa}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {suspiciousTxn.channel} · {suspiciousTxn.timeLabel}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      -₹{suspiciousTxn.amount.toLocaleString('en-IN')}
                    </div>
                    <div
                      className={`font-mono text-[10px] font-semibold ${
                        suspiciousTxn.status === 'DISPUTED'
                          ? 'text-rose-700'
                          : isPending
                            ? 'text-amber-700'
                            : 'text-slate-500'
                      }`}
                    >
                      {suspiciousTxn.status === 'DISPUTED'
                        ? 'DISPUTED'
                        : isPending
                          ? 'FLAGGED'
                          : 'RECENT DEBIT'}
                    </div>
                  </div>
                </div>
              )}

              {isPending && (
                <div
                  data-testid="demo-pending-confirm-bar"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300/80 bg-amber-50/85 px-3.5 py-2.5"
                >
                  <p className="text-xs font-medium text-amber-950">
                    Say “Haan freeze karo” or tap Confirm to lock demo account.
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={onCancelFreeze}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Cancel</span>
                    </button>
                    <button
                      type="button"
                      onClick={onConfirmFreeze}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800 whitespace-nowrap"
                    >
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Confirm Freeze</span>
                    </button>
                  </div>
                </div>
              )}

              {isFrozen && bankState.demoReferenceId && (
                <div
                  data-testid="demo-freeze-ref"
                  className="flex items-center justify-between gap-2 rounded-2xl border border-rose-200/80 bg-rose-50/75 px-3.5 py-2 text-xs text-rose-900"
                >
                  <span>Simulated Demo Lock Active</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {bankState.demoReferenceId}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
````

#### File: `src/components/FraudGuidanceView.tsx`

````tsx
import {Check, Copy, ExternalLink, Info, Phone, Search, ShieldAlert} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  buildIncidentBrief,
  FRAUD_CATEGORY_LABELS,
  getDeterministicGuidance,
  INDEPENDENT_DISCLOSURE,
  INDIAN_BANKS_AND_APPS,
} from '../lib/fraudWorkflow';
import type {FraudCategory, LanguageMode} from '../types';
import {BankEmblem} from './BankEmblem';
import {SafetyHelpView} from './SafetyHelpView';

interface FraudGuidanceViewProps {
  language: LanguageMode;
  initialCategory?: FraudCategory;
  onStartVoice?: () => void;
}

export function FraudGuidanceView({
  language,
  initialCategory = 'unauthorized_upi',
  onStartVoice = () => {},
}: FraudGuidanceViewProps) {
  const [subTab, setSubTab] = useState<'action-1930' | 'safety-guide'>('action-1930');
  const [category, setCategory] = useState<FraudCategory>(
    initialCategory === 'none' ? 'unauthorized_upi' : initialCategory,
  );
  const [institutionName, setInstitutionName] = useState('');
  const [approximateAmount, setApproximateAmount] = useState('');
  const [incidentTime, setIncidentTime] = useState('');
  const [utrOrRef, setUtrOrRef] = useState('');
  const [screenShareUsed, setScreenShareUsed] = useState(false);
  const [sharedCredential, setSharedCredential] = useState(false);
  const [bankQuery, setBankQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const guidance = getDeterministicGuidance(category, language);

  const brief = useMemo(
    () =>
      buildIncidentBrief({
        category,
        institutionName,
        approximateAmount,
        incidentTime,
        utrOrRef,
        screenShareUsed,
        sharedCredential,
      }),
    [approximateAmount, category, incidentTime, institutionName, screenShareUsed, sharedCredential, utrOrRef],
  );

  const filteredBanks = useMemo(() => {
    const q = bankQuery.trim().toLowerCase();
    if (!q) return INDIAN_BANKS_AND_APPS;
    return INDIAN_BANKS_AND_APPS.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.shortCode.toLowerCase().includes(q) ||
        b.tollFree.toLowerCase().includes(q),
    );
  }, [bankQuery]);

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(brief);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (subTab === 'safety-guide') {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-5 pb-24 md:py-8 space-y-5">
        <div className="inline-flex rounded-2xl border border-white/80 glass-surface p-1">
          <button
            type="button"
            onClick={() => setSubTab('action-1930')}
            className="min-h-[40px] rounded-xl px-4 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            1930 Action &amp; Bank Help
          </button>
          <button
            type="button"
            onClick={() => setSubTab('safety-guide')}
            className="min-h-[40px] rounded-xl bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white"
          >
            Scam &amp; Safety Guide
          </button>
        </div>
        <SafetyHelpView onStartVoice={onStartVoice} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-5 pb-24 md:py-8 space-y-6">
      <div className="inline-flex rounded-2xl border border-white/80 glass-surface p-1">
        <button
          type="button"
          onClick={() => setSubTab('action-1930')}
          className="min-h-[40px] rounded-xl bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white"
        >
          1930 Action &amp; Bank Help
        </button>
        <button
          type="button"
          onClick={() => setSubTab('safety-guide')}
          className="min-h-[40px] rounded-xl px-4 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900"
        >
          Scam &amp; Safety Guide
        </button>
      </div>

      {/* Header & Immediate 1930 Action with Golden Hour Visual */}
      <section className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 max-w-2xl">
            <svg viewBox="0 0 64 64" className="hidden sm:block h-16 w-16 shrink-0" aria-hidden="true">
              <circle cx="32" cy="32" r="28" fill="none" stroke="#E2E8F0" strokeWidth="6" />
              <circle
                cx="32"
                cy="32"
                r="28"
                fill="none"
                stroke="#BE123C"
                strokeWidth="6"
                strokeDasharray="132 176"
                strokeLinecap="round"
                transform="rotate(-90 32 32)"
              />
              <text x="32" y="30" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="700">60m</text>
              <text x="32" y="42" textAnchor="middle" fill="#64748B" fontSize="8" fontWeight="600">GOLDEN</text>
            </svg>
            <div>
              <div className="flex items-center gap-2 text-rose-700">
                <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-wide">
                  Golden Hour Action
                </span>
              </div>
              <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                1930 Cyber Crime &amp; Bank Fraud Help
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {guidance.goldenHourSummary}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href="tel:1930"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-rose-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-rose-800 whitespace-nowrap"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Call 1930 Now</span>
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white/90 px-5 py-3 text-sm font-medium text-slate-900 transition-colors hover:bg-white whitespace-nowrap"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>cybercrime.gov.in</span>
            </a>
          </div>
        </div>

        {/* Independent Disclosure */}
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-white/80 bg-white/55 p-3.5 text-xs leading-relaxed text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          <p>{INDEPENDENT_DISCLOSURE}</p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
        {/* Left: Immediate Steps & Incident Readiness Brief */}
        <section className="space-y-6">
          <div className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 shadow-sm">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Immediate Protective Steps
            </h2>
            <ol className="mt-4 space-y-3">
              {guidance.immediateSteps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 shadow-sm">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              1930 Call Readiness Brief
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Organise facts locally to read aloud on 1930 or paste into cybercrime.gov.in. Never enter OTPs, UPI PINs, passwords, or CVVs.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="brief-category" className="block text-xs font-medium text-slate-700">
                  Suspected scam type
                </label>
                <select
                  id="brief-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FraudCategory)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  {Object.entries(FRAUD_CATEGORY_LABELS)
                    .filter(([k]) => k !== 'none')
                    .map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label htmlFor="brief-bank" className="block text-xs font-medium text-slate-700">
                  Bank or UPI app
                </label>
                <input
                  id="brief-bank"
                  type="text"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  placeholder="e.g. SBI / PhonePe"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="brief-amount" className="block text-xs font-medium text-slate-700">
                  Approximate amount (₹)
                </label>
                <input
                  id="brief-amount"
                  type="text"
                  value={approximateAmount}
                  onChange={(e) => setApproximateAmount(e.target.value)}
                  placeholder="e.g. ₹15,000"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="brief-time" className="block text-xs font-medium text-slate-700">
                  Approximate date &amp; time
                </label>
                <input
                  id="brief-time"
                  type="text"
                  value={incidentTime}
                  onChange={(e) => setIncidentTime(e.target.value)}
                  placeholder="e.g. Today 4:15 PM"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="brief-utr" className="block text-xs font-medium text-slate-700">
                  UTR / Txn Reference (optional)
                </label>
                <input
                  id="brief-utr"
                  type="text"
                  value={utrOrRef}
                  onChange={(e) => setUtrOrRef(e.target.value)}
                  placeholder="12-digit UTR from SMS/app"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-col gap-2">
              <label className="flex min-h-[36px] items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={screenShareUsed}
                  onChange={(e) => setScreenShareUsed(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-700"
                />
                <span>Caller made me install AnyDesk / TeamViewer / unknown APK</span>
              </label>
              <label className="flex min-h-[36px] items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sharedCredential}
                  onChange={(e) => setSharedCredential(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-700"
                />
                <span>I clicked an unknown link or shared an OTP / PIN (do not type it here)</span>
              </label>
            </div>

            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
              <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-800">
                {brief}
              </pre>
            </div>

            <button
              type="button"
              onClick={handleCopyBrief}
              className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Copied readiness brief</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy readiness brief</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Right: Official Indian Bank & UPI Directory */}
        <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 shadow-sm">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Official Indian Bank &amp; UPI Contacts
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Always verify helpline numbers on the back of your debit card or your bank’s official domain. Never trust customer care numbers from unknown search ads.
          </p>

          <div className="relative mt-4">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="bank-search" className="sr-only">
              Filter banks or UPI apps
            </label>
            <input
              id="bank-search"
              type="search"
              value={bankQuery}
              onChange={(e) => setBankQuery(e.target.value)}
              placeholder="Search SBI, HDFC, ICICI, Axis, UPI…"
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="mt-4 divide-y divide-slate-200/70">
            {filteredBanks.map((bank) => {
              const primaryTel = bank.tollFree.replace(/[^\d+]/g, '');
              return (
                <div key={bank.id} className="py-4 first:pt-2 last:pb-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <BankEmblem bankId={bank.id} size="md" />
                      <div className="min-w-0">
                        <h3 className="font-display text-sm font-semibold text-slate-900">
                          {bank.name}
                        </h3>
                        <p className="mt-0.5 font-mono text-xs text-slate-600 tabular-nums">
                          {bank.tollFree}
                          {bank.alternateNumber ? ` · ${bank.alternateNumber}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {primaryTel && (
                        <a
                          href={`tel:${primaryTel}`}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Dial</span>
                        </a>
                      )}
                      <a
                        href={bank.officialPortal}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Site</span>
                      </a>
                    </div>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {bank.fraudActionNote}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
````

#### File: `src/components/HistoryView.tsx`

````tsx
import {BookmarkPlus, Brain, Download, MessageSquare, Pin, Plus, Search, Trash2} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  get_history_window,
  show_conversation,
  summarizeOverflowTurns,
} from '../lib/memoryStore';
import type {
  ChatMessage,
  ConversationSession,
  ReferenceNote,
  UserFact,
} from '../types';

interface HistoryViewProps {
  sessions: ConversationSession[];
  activeMessages: ChatMessage[];
  historyWindowTurns: number;
  userFacts: UserFact[];
  referenceNotes: ReferenceNote[];
  saveHistoryLocally: boolean;
  onResumeSession: (session: ConversationSession) => void;
  onDeleteSession: (sessionId: string) => void;
  onClearAll: () => void;
  onUpdateFacts: (facts: UserFact[]) => void;
  onUpdateNotes: (notes: ReferenceNote[]) => void;
  onGoToAssistant: () => void;
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatLanguage(lang: ConversationSession['language']): string {
  if (lang === 'hi-IN') return 'Hindi';
  if (lang === 'en-IN') return 'English (IN)';
  return 'Hinglish';
}

export function HistoryView({
  sessions,
  activeMessages,
  historyWindowTurns,
  userFacts,
  referenceNotes,
  saveHistoryLocally,
  onResumeSession,
  onDeleteSession,
  onClearAll,
  onUpdateFacts,
  onUpdateNotes,
  onGoToAssistant,
}: HistoryViewProps) {
  const [subTab, setSubTab] = useState<'conversations' | 'memory'>('conversations');
  const [query, setQuery] = useState('');
  const [factKey, setFactKey] = useState('');
  const [factVal, setFactVal] = useState('');
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.messages.some((m) => m.text.toLowerCase().includes(q)),
    );
  }, [query, sessions]);

  const windowAnalysis = useMemo(
    () => get_history_window(activeMessages, historyWindowTurns, historyWindowTurns > 0),
    [activeMessages, historyWindowTurns],
  );

  const overflowSummary = useMemo(
    () => summarizeOverflowTurns(windowAnalysis.overflowMessages),
    [windowAnalysis.overflowMessages],
  );

  const formattedTranscript = useMemo(
    () => show_conversation(activeMessages, historyWindowTurns, historyWindowTurns > 0),
    [activeMessages, historyWindowTurns],
  );

  const handleExport = (session: ConversationSession) => {
    const content = session.messages
      .map((m) => `[${formatDate(m.timestamp)}] ${m.role === 'user' ? 'You' : 'SurakshaVoice'}: ${m.text}`)
      .join('\n\n');
    const blob = new Blob([content], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `surakshavoice-${session.id.slice(0, 8)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleAddFact = () => {
    if (!factKey.trim() || !factVal.trim()) return;
    const item: UserFact = {
      id: `fact-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      key: factKey.trim(),
      value: factVal.trim(),
      source: 'manual',
      updatedAt: Date.now(),
    };
    onUpdateFacts([item, ...userFacts]);
    setFactKey('');
    setFactVal('');
  };

  const handleAddNote = () => {
    if (!noteTitle.trim() || !noteContent.trim()) return;
    const item: ReferenceNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: noteTitle.trim(),
      content: noteContent.trim(),
      pinned: true,
      updatedAt: Date.now(),
    };
    onUpdateNotes([item, ...referenceNotes]);
    setNoteTitle('');
    setNoteContent('');
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 pt-5 pb-24 md:py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            History &amp; 4-Tier Memory
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Inspect saved conversations, sliding-window turns, overflow summaries, user facts, and reference notes.
          </p>
        </div>

        <div className="inline-flex rounded-2xl border border-white/80 glass-surface p-1">
          <button
            type="button"
            onClick={() => setSubTab('conversations')}
            className={`min-h-[40px] rounded-xl px-4 py-1.5 text-xs font-medium transition-colors ${
              subTab === 'conversations' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Conversations ({sessions.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('memory')}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-medium transition-colors ${
              subTab === 'memory' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Brain className="h-3.5 w-3.5" aria-hidden="true" />
            <span>4-Tier Memory</span>
          </button>
        </div>
      </div>

      {subTab === 'conversations' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {sessions.length > 0 && (
              <div className="relative flex-1 min-w-[240px]">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <label htmlFor="history-search" className="sr-only">
                  Search saved conversations
                </label>
                <input
                  id="history-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search past questions or fraud guidance…"
                  className="min-h-[44px] w-full rounded-2xl border border-slate-200 bg-white/90 pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>
            )}

            {sessions.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 whitespace-nowrap"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Clear all history</span>
              </button>
            )}
          </div>

          {!saveHistoryLocally && (
            <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 text-sm text-slate-700">
              Local history saving is currently turned off in Settings. New conversations stay in memory until refresh.
            </div>
          )}

          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="rounded-3xl border border-slate-200/80 glass-surface p-8 text-center">
                <MessageSquare className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
                <h2 className="mt-3 font-display text-base font-semibold text-slate-900">
                  {sessions.length === 0 ? 'No saved conversations yet' : 'No matching conversations'}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {sessions.length === 0
                    ? 'Start speaking or typing with SurakshaVoice and your sessions will appear here.'
                    : 'Try a different search term or clear your filter.'}
                </p>
                <button
                  type="button"
                  onClick={onGoToAssistant}
                  className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
                >
                  Open Voice Assistant
                </button>
              </div>
            ) : (
              filtered.map((session) => (
                <article
                  key={session.id}
                  className="rounded-2xl border border-slate-200/80 glass-surface p-4 sm:p-5 transition-colors hover:border-slate-300"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onResumeSession(session)}
                        className="text-left font-display text-base font-semibold text-slate-900 hover:text-blue-700 rounded-sm"
                      >
                        {session.title}
                      </button>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="tabular-nums">{formatDate(session.updatedAt)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{session.messages.length} messages</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatLanguage(session.language)}</span>
                        {session.fraudDetected && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-rose-700">1930 fraud guidance</span>
                          </>
                        )}
                      </div>

                      {session.messages.length > 0 && (
                        <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                          {session.messages[session.messages.length - 1].text}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onResumeSession(session)}
                        className="min-h-[44px] rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        onClick={() => handleExport(session)}
                        aria-label={`Export conversation "${session.title}"`}
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSession(session.id)}
                        aria-label={`Delete conversation "${session.title}"`}
                        className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Tier 1 + Tier 2: Sliding Window & Overflow Summary */}
          <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Tier 1 &amp; 2 · Sliding Window &amp; Overflow Summary
                </h2>
                <p className="text-xs text-slate-600">
                  Turn {windowAnalysis.turnCount} · Window: {windowAnalysis.windowSize} turn pairs · Prompt messages:{' '}
                  {windowAnalysis.messagesInPromptCount} (incl. system)
                </p>
              </div>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {windowAnalysis.overflowMessages.length} overflow messages summarized
              </span>
            </div>

            {overflowSummary && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
                <div className="font-semibold">Tier 2 Rolling Summary (evicted turns):</div>
                <p className="mt-1 leading-relaxed">{overflowSummary}</p>
              </div>
            )}

            {activeMessages.length === 0 ? (
              <p className="text-xs text-slate-500">
                No turns in the current active session yet. Start talking or open a saved session to inspect{' '}
                <code className="font-mono">get_history_window()</code> and <code className="font-mono">show_conversation()</code>.
              </p>
            ) : (
              <div className="space-y-2">
                {windowAnalysis.entries.map((entry) => (
                  <div
                    key={`${entry.index}-${entry.role}`}
                    className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                      entry.inWindow
                        ? 'border-blue-200 bg-white/90 text-slate-800'
                        : 'border-slate-200 bg-slate-100/70 text-slate-500 line-through'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="font-semibold uppercase">
                        {entry.role === 'user' ? 'You' : 'Assistant'}
                      </span>
                      <span>
                        {entry.inWindow ? 'in window' : 'outside window'}
                        {entry.latencyMs !== undefined ? ` · ${entry.latencyMs} ms` : ''}
                      </span>
                    </div>
                    <p className="mt-1">{entry.content}</p>
                  </div>
                ))}
                <details className="pt-2">
                  <summary className="cursor-pointer text-xs font-medium text-blue-700">
                    View raw show_conversation() output
                  </summary>
                  <pre className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] text-slate-700">
                    {formattedTranscript}
                  </pre>
                </details>
              </div>
            )}
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Tier 3: Long-term User Facts */}
            <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Tier 3 · Long-Term User Facts
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Automatically extracted from natural conversation (name, city, bank, language preference) or added manually.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                <input
                  type="text"
                  value={factKey}
                  onChange={(e) => setFactKey(e.target.value)}
                  placeholder="Key (e.g. Primary Bank)"
                  aria-label="Fact key"
                  className="sm:col-span-2 min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                <input
                  type="text"
                  value={factVal}
                  onChange={(e) => setFactVal(e.target.value)}
                  placeholder="Value (e.g. HDFC Bank)"
                  aria-label="Fact value"
                  className="sm:col-span-2 min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddFact}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-xl bg-slate-900 px-3 text-xs font-medium text-white hover:bg-blue-700"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add</span>
                </button>
              </div>

              <div className="space-y-2">
                {userFacts.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No facts stored yet. Try saying “My name is Aarav and I use SBI in Pune.”
                  </p>
                ) : (
                  userFacts.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-900">{f.key}:</span>{' '}
                        <span className="text-slate-700">{f.value}</span>
                        <span className="ml-2 font-mono text-[10px] text-slate-400">({f.source})</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onUpdateFacts(userFacts.filter((item) => item.id !== f.id))}
                        aria-label={`Delete fact ${f.key}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Tier 4: Permanent Reference Notes */}
            <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Tier 4 · Permanent Reference Notes
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Pinned rules and personal safety reminders injected into every voice prompt.
                </p>
              </div>

              <div className="space-y-2">
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note title (e.g. Family Emergency Contact)"
                  aria-label="Reference note title"
                  className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder="Content injected into prompt when pinned…"
                    aria-label="Reference note content"
                    className="flex-1 min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddNote}
                    className="inline-flex min-h-[42px] items-center gap-1 rounded-xl bg-slate-900 px-3 text-xs font-medium text-white hover:bg-blue-700"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {referenceNotes.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">{n.title}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateNotes(
                              referenceNotes.map((item) =>
                                item.id === n.id ? {...item, pinned: !item.pinned} : item,
                              ),
                            )
                          }
                          aria-label={n.pinned ? `Unpin ${n.title}` : `Pin ${n.title}`}
                          className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                            n.pinned
                              ? 'bg-blue-50 text-blue-700'
                              : 'text-slate-400 hover:bg-slate-100'
                          }`}
                        >
                          <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateNotes(referenceNotes.filter((item) => item.id !== n.id))
                          }
                          aria-label={`Delete note ${n.title}`}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    <p className="text-slate-600 leading-relaxed">{n.content}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
````

#### File: `src/components/MobileBottomNav.tsx`

````tsx
import {FileText, History, Mic, Settings, ShieldAlert} from 'lucide-react';
import type {AppView} from '../types';

interface MobileBottomNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

const TABS: Array<{id: AppView; label: string; Icon: typeof Mic}> = [
  {id: 'assistant', label: 'Voice', Icon: Mic},
  {id: 'history', label: 'History', Icon: History},
  {id: 'fraud-help', label: '1930 Help', Icon: ShieldAlert},
  {id: 'studio', label: 'Report', Icon: FileText},
  {id: 'settings', label: 'Settings', Icon: Settings},
];

export function MobileBottomNav({activeView, onNavigate}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-slate-200/80 glass-surface pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid h-16 grid-cols-5 items-center px-1">
        {TABS.map(({id, label, Icon}) => {
          const active = activeView === id || (id === 'fraud-help' && activeView === 'safety');
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className={`flex min-h-[44px] flex-col items-center justify-center rounded-xl px-1 py-1 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-600 ${
                active ? 'text-blue-700' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? 'stroke-[2.25]' : 'stroke-[1.75]'}`} aria-hidden="true" />
              <span className={`mt-0.5 text-[11px] tracking-tight ${active ? 'font-semibold' : 'font-medium'}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
````

#### File: `src/components/SafetyHelpView.tsx`

````tsx
import {ExternalLink, Lock, Mic, Phone, QrCode, SearchX, ShieldAlert, Smartphone} from 'lucide-react';

interface SafetyHelpViewProps {
  onStartVoice: () => void;
}

const COMMON_SCAMS = [
  {
    title: 'QR Scan & Collect Scam',
    detail: 'UPI PIN is only for sending money—never scan a QR code to receive money.',
    Icon: QrCode,
    tone: 'bg-blue-600/10 text-blue-700',
  },
  {
    title: 'Screen-Share & Fake APKs',
    detail: 'Never install AnyDesk, TeamViewer, or WhatsApp APKs for bank KYC.',
    Icon: Smartphone,
    tone: 'bg-amber-600/10 text-amber-700',
  },
  {
    title: 'Digital Arrest Video Calls',
    detail: 'Police, CBI, or TRAI never arrest anyone over WhatsApp or Skype video.',
    Icon: ShieldAlert,
    tone: 'bg-rose-600/10 text-rose-700',
  },
  {
    title: 'Fake Customer Care Numbers',
    detail: 'Check your debit card or official bank app—skip sponsored search ads.',
    Icon: SearchX,
    tone: 'bg-emerald-600/10 text-emerald-700',
  },
];

const VOICE_EXAMPLES = [
  '“Mere account se ₹10,000 anjaan UPI se kat gaye, block kaise karoon?”',
  '“Digital arrest scam kya hota hai?”',
  '“Explain RBI zero-liability rules in simple Hindi.”',
];

export function SafetyHelpView({onStartVoice}: SafetyHelpViewProps) {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 pt-5 pb-24 md:py-8 space-y-6">
      <section className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Help &amp; Financial Safety Guide
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-slate-600">
              Spot Indian UPI scams quickly and speak with SurakshaVoice in Hindi, Hinglish, or English.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onStartVoice}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
            >
              <Mic className="h-4 w-4" aria-hidden="true" />
              <span>Ask Voice Agent</span>
            </button>
            <a
              href="tel:1930"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-white/80 bg-white/80 px-4 py-2.5 text-sm font-medium text-slate-900 transition-colors hover:bg-white whitespace-nowrap"
            >
              <Phone className="h-4 w-4 text-rose-700" aria-hidden="true" />
              <span>1930 Helpline</span>
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-white/80 bg-white/80 px-4 py-2.5 text-sm font-medium text-slate-900 transition-colors hover:bg-white whitespace-nowrap"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>NCRP Portal</span>
            </a>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Common Scam Patterns
          </h2>

          <div className="mt-4 space-y-3">
            {COMMON_SCAMS.map(({title, detail, Icon, tone}) => (
              <div
                key={title}
                className="flex items-start gap-3.5 rounded-2xl border border-white/80 bg-white/60 p-3.5"
              >
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-semibold text-slate-900">{title}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <div className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Speak &amp; Interrupt Anytime
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Just start speaking while the assistant replies to interrupt hands-free, or ask:
            </p>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-700">
              {VOICE_EXAMPLES.map((ex) => (
                <li key={ex} className="rounded-2xl border border-white/80 bg-white/75 px-3.5 py-2.5">
                  {ex}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-slate-700" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Privacy &amp; Credential Protection
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              SurakshaVoice never requests real OTPs, UPI PINs, CVVs, or passwords. Sensitive digits are automatically masked before processing.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
````

#### File: `src/components/SettingsView.tsx`

````tsx
import {AlertTriangle, CheckCircle2, Download, MinusCircle, Smartphone, Trash2} from 'lucide-react';
import {useEffect, useState} from 'react';
import {
  LLM_PROVIDER_OPTIONS,
  STT_PROVIDER_OPTIONS,
  TTS_ENGINE_OPTIONS,
  WHISPER_SIZE_OPTIONS,
} from '../lib/providers';
import type {
  AppSettings,
  LanguageMode,
  ProviderCapabilities,
} from '../types';

interface SettingsViewProps {
  settings: AppSettings;
  capabilities: ProviderCapabilities;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClearLocalData: () => void;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstallClick: () => void;
  savedCount: number;
}

const LANGUAGE_CHOICES: Array<{value: LanguageMode; label: string; desc: string}> = [
  {value: 'hinglish', label: 'Hinglish (Auto)', desc: 'Understands mixed Hindi & Indian English naturally'},
  {value: 'hi-IN', label: 'Hindi (हिंदी)', desc: 'Devanagari recognition and Hindi spoken replies'},
  {value: 'en-IN', label: 'Indian English', desc: 'Clear Indian English recognition and speech'},
];

const RATE_OPTIONS = [0.9, 1.0, 1.1, 1.25];

export function SettingsView({
  settings,
  capabilities,
  onUpdateSettings,
  onClearLocalData,
  isInstallable,
  isInstalled,
  isIOS,
  onInstallClick,
  savedCount,
}: SettingsViewProps) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    const sync = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) setVoices(list);
    };
    sync();
    window.speechSynthesis.addEventListener('voiceschanged', sync);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', sync);
  }, []);

  const capabilityRows: Array<{label: string; active: boolean; note: string}> = [
    {
      label: 'Google Gemini (LLM, Transcribe, TTS, Embeddings)',
      active: capabilities.geminiConfigured,
      note: capabilities.geminiConfigured ? 'Configured on server' : 'Not configured in environment',
    },
    {
      label: 'OpenAI (GPT-4o Mini, Whisper-1, TTS-1)',
      active: capabilities.openaiConfigured,
      note: capabilities.openaiConfigured ? 'Configured on server' : 'Optional OPENAI_API_KEY not set',
    },
    {
      label: 'ElevenLabs Expressive TTS',
      active: capabilities.elevenlabsConfigured,
      note: capabilities.elevenlabsConfigured ? 'Configured on server' : 'Optional ELEVENLABS_API_KEY not set',
    },
    {
      label: 'gTTS Server Endpoint',
      active: capabilities.gttsServerAvailable,
      note: capabilities.gttsServerAvailable ? 'Server HTTP gTTS proxy active' : 'Unavailable offline',
    },
    {
      label: 'Local faster-whisper (Python)',
      active: capabilities.fasterWhisperAvailable,
      note: capabilities.fasterWhisperAvailable ? 'Ready on local CPU/GPU' : 'Python faster-whisper not installed in container',
    },
    {
      label: 'Local Piper / Coqui XTTS Binaries',
      active: capabilities.piperConfigured || capabilities.coquiConfigured,
      note:
        capabilities.piperConfigured || capabilities.coquiConfigured
          ? 'Local neural binary detected'
          : 'No local Piper/Coqui endpoint configured',
    },
  ];

  return (
    <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 pt-5 pb-24 md:py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Pipeline &amp; Voice Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Swap Speech-to-Text, LLM brains, Text-to-Speech engines, memory windows, and local privacy controls without restarting.
        </p>
      </div>

      {/* Environment Capabilities (Read-only, zero key inputs) */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 shadow-sm space-y-3">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Active Backend Capabilities
          </h2>
          <p className="text-xs text-slate-500">
            Detected automatically from server environment variables and installed runtimes.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {capabilityRows.map((row) => (
            <div
              key={row.label}
              className="flex items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-white/80 px-3.5 py-2.5 text-xs"
            >
              {row.active ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              ) : (
                <MinusCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              )}
              <div>
                <div className="font-medium text-slate-900">{row.label}</div>
                <div className="text-[11px] text-slate-500">{row.note}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Language */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Language &amp; Speech Recognition (STT)
        </h2>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {LANGUAGE_CHOICES.map((opt) => {
            const active = settings.language === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdateSettings({language: opt.value})}
                className={`rounded-2xl border p-3.5 text-left transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50/70'
                    : 'border-slate-200 bg-white/80 hover:border-slate-300'
                }`}
              >
                <div className="text-sm font-semibold text-slate-900">{opt.label}</div>
                <div className="mt-0.5 text-xs text-slate-600">{opt.desc}</div>
              </button>
            );
          })}
        </div>

        <div className="space-y-2 pt-2">
          <div className="text-xs font-medium text-slate-700">STT Provider</div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {STT_PROVIDER_OPTIONS.map((opt) => {
              const active = settings.sttProvider === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({sttProvider: opt.id})}
                  className={`rounded-2xl border p-3 text-left transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-50/70'
                      : 'border-slate-200 bg-white/80 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">{opt.label}</span>
                    <span className="font-mono text-[10px] text-slate-500">{opt.runtime}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-600">{opt.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {(settings.sttProvider === 'faster-whisper' || settings.sttProvider === 'openai-whisper') && (
          <div className="rounded-2xl border border-slate-200 bg-white/70 p-3.5 space-y-2">
            <label htmlFor="whisper-size" className="block text-xs font-medium text-slate-800">
              Whisper Model Size (Speed / Accuracy Trade-off)
            </label>
            <select
              id="whisper-size"
              value={settings.whisperModelSize}
              onChange={(e) =>
                onUpdateSettings({whisperModelSize: e.target.value as AppSettings['whisperModelSize']})
              }
              className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              {WHISPER_SIZE_OPTIONS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} ({m.vramOrRam}) — {m.tradeoff}
                </option>
              ))}
            </select>
          </div>
        )}
      </section>

      {/* LLM & Reasoning */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-900">
          LLM Brain, Prompt &amp; Memory
        </h2>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {LLM_PROVIDER_OPTIONS.map((opt) => {
            const active = settings.llmProvider === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateSettings({llmProvider: opt.id})}
                className={`rounded-2xl border p-3 text-left transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-50/70'
                    : 'border-slate-200 bg-white/80 hover:border-slate-300'
                }`}
              >
                <div className="text-xs font-semibold text-slate-900">{opt.label}</div>
                <div className="font-mono text-[10px] text-slate-500">{opt.modelName}</div>
                <p className="mt-1 text-[11px] leading-snug text-slate-600">{opt.description}</p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-1">
          <div>
            <label htmlFor="temp-slider" className="flex justify-between text-xs font-medium text-slate-700">
              <span>Temperature</span>
              <span className="font-mono tabular-nums">{settings.temperature.toFixed(1)}</span>
            </label>
            <input
              id="temp-slider"
              type="range"
              min="0"
              max="1.5"
              step="0.1"
              value={settings.temperature}
              onChange={(e) => onUpdateSettings({temperature: Number(e.target.value)})}
              className="mt-2 w-full accent-blue-700"
            />
          </div>

          <div>
            <label htmlFor="max-tokens-slider" className="flex justify-between text-xs font-medium text-slate-700">
              <span>Max Tokens</span>
              <span className="font-mono tabular-nums">{settings.maxTokens}</span>
            </label>
            <input
              id="max-tokens-slider"
              type="range"
              min="120"
              max="600"
              step="20"
              value={settings.maxTokens}
              onChange={(e) => onUpdateSettings({maxTokens: Number(e.target.value)})}
              className="mt-2 w-full accent-blue-700"
            />
          </div>

          <div>
            <label htmlFor="window-turns-slider" className="flex justify-between text-xs font-medium text-slate-700">
              <span>Memory Window</span>
              <span className="font-mono tabular-nums">{settings.historyWindowTurns} turns</span>
            </label>
            <input
              id="window-turns-slider"
              type="range"
              min="0"
              max="10"
              step="1"
              value={settings.historyWindowTurns}
              onChange={(e) => onUpdateSettings({historyWindowTurns: Number(e.target.value)})}
              className="mt-2 w-full accent-blue-700"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 pt-1">
          <label className="flex min-h-[42px] items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/80 px-3 text-xs cursor-pointer">
            <span className="font-medium text-slate-800">SSE Streaming + Chunk TTS</span>
            <input
              type="checkbox"
              checked={settings.streamingEnabled}
              onChange={(e) => onUpdateSettings({streamingEnabled: e.target.checked})}
              className="h-4 w-4 rounded border-slate-300 text-blue-700"
            />
          </label>
          <label className="flex min-h-[42px] items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/80 px-3 text-xs cursor-pointer">
            <span className="font-medium text-slate-800">RAG Knowledge Grounding</span>
            <input
              type="checkbox"
              checked={settings.useRagGrounding}
              onChange={(e) => onUpdateSettings({useRagGrounding: e.target.checked})}
              className="h-4 w-4 rounded border-slate-300 text-blue-700"
            />
          </label>
          <label className="flex min-h-[42px] items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white/80 px-3 text-xs cursor-pointer">
            <span className="font-medium text-slate-800">Tool Calling (Weather / Calc)</span>
            <input
              type="checkbox"
              checked={settings.useToolCalling}
              onChange={(e) => onUpdateSettings({useToolCalling: e.target.checked})}
              className="h-4 w-4 rounded border-slate-300 text-blue-700"
            />
          </label>
        </div>

        <div>
          <label htmlFor="custom-system-prompt" className="block text-xs font-medium text-slate-700">
            Custom Voice System Prompt Override (optional)
          </label>
          <textarea
            id="custom-system-prompt"
            rows={2}
            value={settings.customSystemPrompt}
            onChange={(e) => onUpdateSettings({customSystemPrompt: e.target.value})}
            placeholder="Leave blank to use SurakshaVoice's built-in voice-friendly spoken prompt…"
            className="mt-1.5 w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>
      </section>

      {/* Voice & TTS Settings */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Text-to-Speech (TTS) Engine &amp; Voice
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {TTS_ENGINE_OPTIONS.map((opt) => {
              const active = settings.ttsMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateSettings({ttsMode: opt.id})}
                  className={`rounded-2xl border p-3 text-left transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-50/70'
                      : 'border-slate-200 bg-white/80 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900">{opt.label}</span>
                    <span className="font-mono text-[10px] text-slate-500">{opt.mode}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-slate-600">{opt.description}</p>
                </button>
              );
            })}
          </div>
        </div>

        {settings.ttsMode === 'coqui-xtts' && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.coquiConsentGranted}
                onChange={(e) => onUpdateSettings({coquiConsentGranted: e.target.checked})}
                className="mt-0.5 h-4 w-4 rounded border-amber-400 text-amber-700"
              />
              <span>
                I confirm explicit speaker voice-owner permission for Coqui XTTS voice synthesis (required safeguard before calling `/api/tts`).
              </span>
            </label>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="browser-voice-select" className="block text-xs font-medium text-slate-700">
              Device SpeechSynthesis Voice
            </label>
            <select
              id="browser-voice-select"
              value={settings.browserVoiceName}
              onChange={(e) => onUpdateSettings({browserVoiceName: e.target.value})}
              className="mt-1.5 min-h-[42px] w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value="">Auto-select best Indian / English voice</option>
              {voices.map((v) => (
                <option key={`${v.name}-${v.lang}`} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-700">Speaking Pace</div>
            <div className="mt-1.5 grid grid-cols-4 gap-2">
              {RATE_OPTIONS.map((rate) => {
                const active = Math.abs(settings.speechRate - rate) < 0.01;
                return (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => onUpdateSettings({speechRate: rate})}
                    className={`min-h-[42px] rounded-xl border text-xs font-medium tabular-nums transition-colors ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {rate}×
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pitch-slider" className="flex justify-between text-xs font-medium text-slate-700">
              <span>Voice Pitch</span>
              <span className="font-mono tabular-nums">{settings.speechPitch.toFixed(2)}</span>
            </label>
            <input
              id="pitch-slider"
              type="range"
              min="0.7"
              max="1.4"
              step="0.05"
              value={settings.speechPitch}
              onChange={(e) => onUpdateSettings({speechPitch: Number(e.target.value)})}
              className="mt-2 w-full accent-blue-700"
            />
          </div>

          <div>
            <label htmlFor="volume-slider" className="flex justify-between text-xs font-medium text-slate-700">
              <span>Voice Volume</span>
              <span className="font-mono tabular-nums">{Math.round(settings.speechVolume * 100)}%</span>
            </label>
            <input
              id="volume-slider"
              type="range"
              min="0.2"
              max="1"
              step="0.05"
              value={settings.speechVolume}
              onChange={(e) => onUpdateSettings({speechVolume: Number(e.target.value)})}
              className="mt-2 w-full accent-blue-700"
            />
          </div>
        </div>

        <div className="space-y-3 border-t border-slate-200/70 pt-4">
          <label className="flex min-h-[44px] items-center justify-between gap-4 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-slate-900">Auto-speak replies</div>
              <div className="text-xs text-slate-500">Read assistant answers aloud automatically</div>
            </div>
            <input
              type="checkbox"
              checked={settings.autoSpeak}
              onChange={(e) => onUpdateSettings({autoSpeak: e.target.checked})}
              className="h-5 w-5 rounded border-slate-300 text-blue-700"
            />
          </label>

          <label className="flex min-h-[44px] items-center justify-between gap-4 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-slate-900">Speak-to-interrupt (Hands-free VAD barge-in)</div>
              <div className="text-xs text-slate-500">Start speaking while the assistant talks to interrupt automatically</div>
            </div>
            <input
              type="checkbox"
              checked={settings.voiceInterruptEnabled}
              onChange={(e) => onUpdateSettings({voiceInterruptEnabled: e.target.checked})}
              className="h-5 w-5 rounded border-slate-300 text-blue-700"
            />
          </label>

          <label className="flex min-h-[44px] items-center justify-between gap-4 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-slate-900">Tap-to-interrupt (Orb barge-in)</div>
              <div className="text-xs text-slate-500">Tap the orb while speaking to immediately ask a follow-up</div>
            </div>
            <input
              type="checkbox"
              checked={settings.bargeInEnabled}
              onChange={(e) => onUpdateSettings({bargeInEnabled: e.target.checked})}
              className="h-5 w-5 rounded border-slate-300 text-blue-700"
            />
          </label>
        </div>
      </section>

      {/* Privacy & Install */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Privacy &amp; On-Device Storage
        </h2>

        <label className="flex min-h-[44px] items-center justify-between gap-4 cursor-pointer">
          <div>
            <div className="text-sm font-medium text-slate-900">Save conversation history on this device</div>
            <div className="text-xs text-slate-500">
              Stored only in your browser’s local storage ({savedCount} saved)
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.saveHistoryLocally}
            onChange={(e) => onUpdateSettings({saveHistoryLocally: e.target.checked})}
            className="h-5 w-5 rounded border-slate-300 text-blue-700"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={onClearLocalData}
            disabled={savedCount === 0}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Delete all saved conversations</span>
          </button>

          {!isInstalled && (isInstallable || isIOS) && (
            <button
              type="button"
              onClick={onInstallClick}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Install App</span>
            </button>
          )}
        </div>

        {!isInstalled && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-white/65 p-3 text-xs text-slate-600">
            <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" aria-hidden="true" />
            <span>
              {isIOS
                ? 'In Safari, tap Share and choose "Add to Home Screen" for full-screen voice access.'
                : 'Open this URL in Chrome on Android and choose "Add to Home screen" for a native app experience.'}
            </span>
          </div>
        )}
      </section>
    </div>
  );
}
````

#### File: `src/components/StudioView.tsx`

````tsx
import {
  Activity,
  BookOpen,
  Database,
  FileText,
  FlaskConical,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {useState} from 'react';
import type {
  AppSettings,
  LatencyMetricRecord,
  RagDocument,
  StudioTab,
} from '../types';
import {AudioDspPanel} from './studio/AudioDspPanel';
import {BenchmarksEvalPanel} from './studio/BenchmarksEvalPanel';
import {NormaliseG2pPanel} from './studio/NormaliseG2pPanel';
import {ProjectReportPanel} from './studio/ProjectReportPanel';
import {RagPanel} from './studio/RagPanel';
import {TheoryDeckPanel} from './studio/TheoryDeckPanel';
import {ToolsPromptsPanel} from './studio/ToolsPromptsPanel';

interface StudioViewProps {
  settings: AppSettings;
  ragDocuments: RagDocument[];
  onUpdateRagDocuments: (docs: RagDocument[]) => void;
  latencyRecords: LatencyMetricRecord[];
  onClearLatency: () => void;
}

const STUDIO_TABS: Array<{id: StudioTab; label: string; Icon: typeof Database}> = [
  {id: 'report', label: 'Final Report & Drive', Icon: FileText},
  {id: 'rag', label: 'RAG Pipeline', Icon: Database},
  {id: 'tools-prompts', label: 'Tools & Prompts', Icon: Wrench},
  {id: 'normalise-g2p', label: 'Normalise & G2P', Icon: Sparkles},
  {id: 'audio-dsp', label: 'Audio & Mel DSP', Icon: Activity},
  {id: 'benchmarks', label: 'Eval & Latency', Icon: FlaskConical},
  {id: 'theory', label: 'Architecture', Icon: BookOpen},
];

export function StudioView({
  settings,
  ragDocuments,
  onUpdateRagDocuments,
  latencyRecords,
  onClearLatency,
}: StudioViewProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('report');

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-5 pb-24 md:py-8 space-y-5">
      <div className="space-y-3">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Final Report & Engineering Lab
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
            9-section SIP 2026 report with Google Drive export, plus interactive RAG, DSP, G2P, and evaluation labs.
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {STUDIO_TABS.map(({id, label, Icon}) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'border border-white/80 glass-surface text-slate-700 hover:bg-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'report' && <ProjectReportPanel />}
      {activeTab === 'rag' && (
        <RagPanel documents={ragDocuments} onUpdateDocuments={onUpdateRagDocuments} />
      )}
      {activeTab === 'tools-prompts' && (
        <ToolsPromptsPanel llmProvider={settings.llmProvider} />
      )}
      {activeTab === 'normalise-g2p' && <NormaliseG2pPanel settings={settings} />}
      {activeTab === 'audio-dsp' && <AudioDspPanel />}
      {activeTab === 'benchmarks' && (
        <BenchmarksEvalPanel
          latencyRecords={latencyRecords}
          onClearLatency={onClearLatency}
        />
      )}
      {activeTab === 'theory' && <TheoryDeckPanel />}
    </div>
  );
}
````

#### File: `src/components/TopBar.tsx`

````tsx
import {Download, Phone} from 'lucide-react';
import type {AppView} from '../types';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstallClick: () => void;
}

const NAV_ITEMS: Array<{id: AppView; label: string}> = [
  {id: 'assistant', label: 'Voice'},
  {id: 'history', label: 'History'},
  {id: 'fraud-help', label: '1930 Help'},
  {id: 'studio', label: 'Report & Lab'},
  {id: 'settings', label: 'Settings'},
];

export function TopBar({
  activeView,
  onNavigate,
  isInstallable,
  isInstalled,
  isIOS,
  onInstallClick,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-13 md:h-16 border-b border-slate-200/80 glass-surface">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('assistant')}
          className="text-left font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded-md"
        >
          SurakshaVoice
        </button>

        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active =
              activeView === item.id || (item.id === 'fraud-help' && activeView === 'safety');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded-sm ${
                  active ? 'text-slate-950' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-0.5 bg-blue-700 rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          {!isInstalled && (isInstallable || isIOS) ? (
            <button
              type="button"
              onClick={onInstallClick}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-slate-800 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Install App</span>
            </button>
          ) : (
            <a
              href="tel:1930"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-blue-700 px-3.5 py-2 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-blue-800 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Call 1930</span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
````

#### File: `src/components/VoiceOrb.tsx`

````tsx
import {AlertCircle, Loader2, Mic, MicOff, Radio} from 'lucide-react';
import {describeVoiceState} from '../lib/voiceStateMachine';
import type {VoiceState} from '../types';

interface VoiceOrbProps {
  voiceState: VoiceState;
  speechSupported: boolean;
  bargeInEnabled: boolean;
  voiceInterruptEnabled?: boolean;
  voiceLevel?: number;
  onPress: () => void;
}

const WAVE_BAR_WEIGHTS = [0.45, 0.85, 1.0, 0.72, 0.48];

export function VoiceOrb({
  voiceState,
  speechSupported,
  bargeInEnabled,
  voiceInterruptEnabled = true,
  voiceLevel = 0,
  onPress,
}: VoiceOrbProps) {
  const isListening = voiceState === 'listening';
  const isRecording = voiceState === 'recording';
  const isTranscribing = voiceState === 'transcribing';
  const isThinking = voiceState === 'thinking';
  const isBusyWait = isTranscribing || isThinking;
  const isSpeaking = voiceState === 'speaking';
  const isInterrupted = voiceState === 'interrupted';
  const isError = voiceState === 'error';

  const meta = describeVoiceState(voiceState);

  const ariaLabel = !speechSupported
    ? 'Microphone unavailable; use text input below'
    : isListening || isRecording
      ? 'Stop listening and send your message'
      : isBusyWait
        ? meta.label
        : isSpeaking
          ? bargeInEnabled || voiceInterruptEnabled
            ? 'Interrupt assistant and speak'
            : 'Stop assistant speech'
          : 'Start voice conversation';

  const orbSurface = isListening
    ? 'bg-gradient-to-br from-blue-600 to-blue-800 text-white border-blue-400/50 shadow-xl shadow-blue-700/25'
    : isRecording
      ? 'bg-gradient-to-br from-rose-600 to-blue-800 text-white border-rose-300/50 shadow-xl shadow-rose-700/25'
      : isSpeaking
        ? 'bg-gradient-to-br from-slate-800 to-slate-950 text-white border-white/25 shadow-xl shadow-slate-900/20'
        : isBusyWait
          ? 'bg-gradient-to-br from-slate-700 to-slate-900 text-white border-white/20 shadow-lg shadow-slate-900/15'
          : isInterrupted
            ? 'bg-gradient-to-br from-amber-500 to-blue-700 text-white border-amber-300/50 shadow-lg shadow-amber-700/20'
            : isError
              ? 'bg-gradient-to-br from-amber-500 to-amber-700 text-white border-amber-300/40 shadow-lg shadow-amber-700/20'
              : 'bg-gradient-to-br from-slate-800 via-slate-900 to-blue-950 text-white border-white/25 shadow-xl shadow-slate-900/20 hover:from-blue-700 hover:to-blue-900';

  const ringScale = 1 + Math.min(0.28, voiceLevel * 0.45);

  const shortLabel = !speechSupported
    ? 'Mic off'
    : isListening
      ? 'Listening'
      : isRecording
        ? 'Recording'
        : isTranscribing
          ? 'Transcribing'
          : isThinking
            ? 'Thinking'
            : isInterrupted
              ? 'Interrupted'
              : isSpeaking
                ? voiceInterruptEnabled
                  ? 'Speak to interrupt'
                  : bargeInEnabled
                    ? 'Tap to speak'
                    : 'Speaking'
                : isError
                  ? 'Retry mic'
                  : 'Tap to speak';

  return (
    <div className="relative flex flex-col items-center justify-center py-4">
      <div className="relative flex items-center justify-center">
        {(isListening || isRecording || isSpeaking) && (
          <>
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute h-40 w-40 sm:h-48 sm:w-48 rounded-full border ${
                isRecording
                  ? 'border-rose-500/40'
                  : isListening
                    ? 'border-blue-500/35'
                    : 'border-sky-500/25'
              } animate-orb-ring`}
            />
            <span
              aria-hidden="true"
              style={{transform: `scale(${ringScale})`}}
              className={`pointer-events-none absolute h-36 w-36 sm:h-44 sm:w-44 rounded-full transition-transform duration-100 ${
                isRecording
                  ? 'bg-rose-500/12'
                  : isListening
                    ? 'bg-blue-500/12'
                    : 'bg-sky-500/10'
              } animate-orb-breathe`}
            />
          </>
        )}

        <button
          type="button"
          onClick={onPress}
          disabled={isBusyWait || !speechSupported}
          aria-label={ariaLabel}
          data-voice-state={voiceState}
          className={`relative z-10 flex h-32 w-32 sm:h-36 sm:w-36 flex-col items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 ${orbSurface}`}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-1.5 rounded-full bg-gradient-to-b from-white/20 via-transparent to-transparent"
          />

          {!speechSupported ? (
            <MicOff className="relative h-9 w-9 sm:h-10 sm:w-10" aria-hidden="true" />
          ) : isBusyWait ? (
            <Loader2 className="relative h-9 w-9 sm:h-10 sm:w-10 animate-spin" aria-hidden="true" />
          ) : isInterrupted ? (
            <Radio className="relative h-9 w-9 sm:h-10 sm:w-10 animate-pulse" aria-hidden="true" />
          ) : isSpeaking || isListening || isRecording ? (
            <div className="relative flex h-9 items-center justify-center gap-1.5" aria-hidden="true">
              {WAVE_BAR_WEIGHTS.map((weight, idx) => {
                const dynamicHeight =
                  voiceLevel > 0.02
                    ? Math.round(12 + Math.min(22, voiceLevel * 55 * weight))
                    : Math.round(14 + weight * 16);
                return (
                  <span
                    key={idx}
                    style={{
                      height: `${dynamicHeight}px`,
                      animationDelay: `${idx * 110}ms`,
                    }}
                    className={`w-1.5 rounded-full bg-white/95 transition-all duration-75 ${
                      voiceLevel <= 0.02 ? 'animate-wave-bar' : ''
                    }`}
                  />
                );
              })}
            </div>
          ) : isError ? (
            <AlertCircle className="relative h-9 w-9 sm:h-10 sm:w-10" aria-hidden="true" />
          ) : (
            <Mic className="relative h-9 w-9 sm:h-10 sm:w-10" aria-hidden="true" />
          )}

          <span className="relative mt-2 px-2 text-center text-[11px] font-medium tracking-wide text-white/95">
            {shortLabel}
          </span>
        </button>
      </div>
    </div>
  );
}
````


---

### 6. Report & Engineering Lab Panels (`src/components/studio/*.tsx`)

#### File: `src/components/studio/AudioDspPanel.tsx`

````tsx
import {Activity, Mic, Waves} from 'lucide-react';
import {useEffect, useRef, useState} from 'react';
import {
  analyzePcmAudio,
  generateSyntheticSpeechSample,
  recordOnce,
  resamplePcm,
  type AudioAnalysisResult,
} from '../../lib/audioDsp';

function viridisColor(norm: number): [number, number, number] {
  const t = Math.max(0, Math.min(1, norm));
  const r = Math.round(255 * Math.min(1, Math.max(0, 0.267 + t * (1.8 * t - 0.7))));
  const g = Math.round(255 * Math.min(1, Math.max(0, 0.005 + 0.9 * t)));
  const b = Math.round(255 * Math.min(1, Math.max(0, 0.33 + 0.45 * Math.sin(Math.PI * t) - 0.2 * t)));
  return [r, g, b];
}

interface DspViewState {
  samples: Float32Array;
  analysis: AudioAnalysisResult;
}

function buildDspState(raw: Float32Array, rawRate: number, targetRate: number): DspViewState {
  const resampled = resamplePcm(raw, rawRate, targetRate);
  const analysis = analyzePcmAudio(raw, rawRate, {
    targetRate,
    nFft: 1024,
    hopLength: 256,
    nMels: 80,
  });
  return {samples: resampled, analysis};
}

export function AudioDspPanel() {
  const [targetRate, setTargetRate] = useState<16000 | 24000>(16000);
  const [dsp, setDsp] = useState<DspViewState>(() => {
    const sample = generateSyntheticSpeechSample(2.8, 24000);
    return buildDspState(sample, 24000, 16000);
  });
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const melCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const {samples, analysis} = dsp;

    const wc = waveCanvasRef.current;
    if (wc) {
      const ctx = wc.getContext('2d');
      if (ctx) {
        const w = wc.width;
        const h = wc.height;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = '#CBD5E1';
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.stroke();

        const step = Math.max(1, Math.floor(samples.length / w));
        ctx.strokeStyle = '#0284C7';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let x = 0; x < w; x++) {
          const idx = Math.min(samples.length - 1, x * step);
          const v = samples[idx] ?? 0;
          const y = h / 2 - v * (h * 0.44);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    const mc = melCanvasRef.current;
    if (mc && analysis.melSpectrogramDb.length > 0) {
      const ctx = mc.getContext('2d');
      if (ctx) {
        const nMels = analysis.melSpectrogramDb.length;
        const nFrames = analysis.melSpectrogramDb[0]?.length ?? 0;
        const w = mc.width;
        const h = mc.height;
        const imgData = ctx.createImageData(w, h);
        for (let py = 0; py < h; py++) {
          const melIdx = Math.min(nMels - 1, Math.floor(((h - 1 - py) / h) * nMels));
          const row = analysis.melSpectrogramDb[melIdx];
          for (let px = 0; px < w; px++) {
            const frameIdx = Math.min(nFrames - 1, Math.floor((px / w) * nFrames));
            const db = row?.[frameIdx] ?? -80;
            const norm = (db + 80) / 80;
            const [r, g, b] = viridisColor(norm);
            const offset = (py * w + px) * 4;
            imgData.data[offset] = r;
            imgData.data[offset + 1] = g;
            imgData.data[offset + 2] = b;
            imgData.data[offset + 3] = 255;
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }
    }
  }, [dsp]);

  const handleLoadSynthetic = () => {
    setError(null);
    const syn = generateSyntheticSpeechSample(3.2, 24000);
    setDsp(buildDspState(syn, 24000, targetRate));
  };

  const handleRecordLive = async () => {
    setError(null);
    setRecording(true);
    try {
      const clip = await recordOnce(4);
      if (clip.pcmSamples.length > 0) {
        setDsp(buildDspState(clip.pcmSamples, clip.sampleRate, targetRate));
      } else {
        setError('No PCM samples decoded from microphone clip.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to record microphone audio.');
    } finally {
      setRecording(false);
    }
  };

  const {analysis} = dsp;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Audio DSP · PCM Waveform, 80-Mel Spectrogram &amp; RMS VAD
            </h2>
            <p className="text-xs text-slate-600">
              Record 4 seconds via <code className="font-mono">recordOnce()</code> or synthesize harmonic speech for Radix-2 FFT + Mel filterbank analysis.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Target sample rate"
              value={targetRate}
              onChange={(e) => setTargetRate(Number(e.target.value) as 16000 | 24000)}
              className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3 text-xs font-mono text-slate-800"
            >
              <option value={16000}>16,000 Hz (Whisper ASR)</option>
              <option value={24000}>24,000 Hz (gTTS / Vocoder)</option>
            </select>
            <button
              type="button"
              onClick={handleLoadSynthetic}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-800 hover:bg-slate-100"
            >
              <Waves className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
              <span>Synthetic Speech Sample</span>
            </button>
            <button
              type="button"
              disabled={recording}
              onClick={() => void handleRecordLive()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{recording ? 'Recording 4s…' : 'Record 4s Live Mic'}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{error}</div>
        )}

        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 font-mono tabular-nums">
          <span>Input: {analysis.sampleRate} Hz</span>
          <span>Resampled: {analysis.resampledRate} Hz</span>
          <span>Duration: {analysis.durationSec.toFixed(2)} s</span>
          <span>Samples: {analysis.sampleCount.toLocaleString()}</span>
          <span>Mel shape: ({analysis.nMels}, {analysis.nFrames})</span>
          <span>RMS: {analysis.rms.toFixed(3)} · Peak: {analysis.peak.toFixed(3)}</span>
          <span>Silence: {(analysis.silenceRatio * 100).toFixed(0)}%</span>
        </div>

        <div className="space-y-4">
          <div>
            <div className="mb-1.5 text-xs font-medium text-slate-700">Raw Time-Domain PCM Waveform</div>
            <canvas
              ref={waveCanvasRef}
              width={760}
              height={130}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50"
            />
          </div>

          <div>
            <div className="mb-1.5 text-xs font-medium text-slate-700">
              Log Mel-Spectrogram ({analysis.nMels} mel bands · n_fft={analysis.fftSize} · hop={analysis.hopLength} · Viridis dB)
            </div>
            <canvas
              ref={melCanvasRef}
              width={760}
              height={200}
              className="w-full rounded-2xl border border-slate-200"
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white/85 p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
            <Activity className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>RMS Voice Activity Detection (VAD) Segments ({analysis.speechSegments.length} detected)</span>
          </div>
          <div className="flex flex-wrap gap-2 font-mono text-[11px]">
            {analysis.speechSegments.map((seg, i) => (
              <span
                key={i}
                className={`rounded-lg px-2.5 py-1 ${
                  seg.isSpeech ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {seg.isSpeech ? 'SPEECH' : 'SILENCE'} {seg.startSec.toFixed(2)}s – {seg.endSec.toFixed(2)}s ({seg.rmsDb.toFixed(0)} dB)
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
````

#### File: `src/components/studio/BenchmarksEvalPanel.tsx`

````tsx
import {CheckCircle2, Clock, FlaskConical, Play, Trash2, XCircle} from 'lucide-react';
import {useMemo, useState} from 'react';
import {runInAppEvalSuite, type EvalCaseResult} from '../../lib/evalSuite';
import type {LatencyMetricRecord} from '../../types';

interface BenchmarksEvalPanelProps {
  latencyRecords: LatencyMetricRecord[];
  onClearLatency: () => void;
}

const PROVIDER_COMPARISON_ROWS = [
  ['STT · Browser SpeechRecognition', 'Zero cost, client-side', 'Slowest if final-only (~1–3s endpointing)'],
  ['STT · faster-whisper (base.en / int8)', 'Local CPU/GPU (~150 MB)', 'VAD filters silence; zero cloud leak'],
  ['STT · Gemini Transcribe / Whisper-1', 'Cloud API', 'Strong Hinglish & mixed-accent robustness'],
  ['TTS · Browser SpeechSynthesis', 'Zero cost, offline', 'TTFB ~40–120 ms; mechanical variance by OS'],
  ['TTS · gTTS (Google Free Endpoint)', 'Free cloud MP3 (~350 ms)', 'Clear pronunciation; needs Stage 1 normaliser'],
  ['TTS · Gemini / OpenAI / ElevenLabs', 'Cloud Neural', 'Most natural prosody; 250–700 ms TTFB'],
  ['TTS · Piper / Coqui XTTS', 'Local Neural', 'Offline VITS / consent-guarded multilingual synthesis'],
];

export function BenchmarksEvalPanel({latencyRecords, onClearLatency}: BenchmarksEvalPanelProps) {
  const [evalResults, setEvalResults] = useState<EvalCaseResult[]>([]);
  const [running, setRunning] = useState(false);

  const handleRunEval = async () => {
    setRunning(true);
    try {
      const res = await runInAppEvalSuite();
      setEvalResults(res);
    } finally {
      setRunning(false);
    }
  };

  const passCount = evalResults.filter((r) => r.passed).length;

  const avgStats = useMemo(() => {
    if (latencyRecords.length === 0) return null;
    const sum = latencyRecords.reduce(
      (acc, r) => ({
        stt: acc.stt + r.sttMs,
        ttft: acc.ttft + r.llmTtftMs,
        llm: acc.llm + r.llmTotalMs,
        tts: acc.tts + r.ttsTtfbMs,
        e2e: acc.e2e + r.e2eMs,
      }),
      {stt: 0, ttft: 0, llm: 0, tts: 0, e2e: 0},
    );
    const n = latencyRecords.length;
    return {
      stt: Math.round(sum.stt / n),
      ttft: Math.round(sum.ttft / n),
      llm: Math.round(sum.llm / n),
      tts: Math.round(sum.tts / n),
      e2e: Math.round(sum.e2e / n),
    };
  }, [latencyRecords]);

  return (
    <div className="space-y-6">
      {/* Automated Evaluation Suite */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Automated Pipeline Verification Suite (8 End-to-End Checks)
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Runs deterministic tests across Normaliser, G2P, Audio Mel DSP, RAG, 4-Tier Memory, Voice Linter, 8-State Machine, and Server Tools.
            </p>
          </div>

          <button
            type="button"
            disabled={running}
            onClick={() => void handleRunEval()}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{running ? 'Running Checks…' : 'Run Automated Eval Suite'}</span>
          </button>
        </div>

        {evalResults.length > 0 && (
          <>
            <div className="font-mono text-xs font-semibold text-slate-800">
              Result: {passCount}/{evalResults.length} checks passed
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {evalResults.map((r) => (
                <div
                  key={r.id}
                  className={`rounded-2xl border p-3.5 text-xs space-y-1 ${
                    r.passed ? 'border-emerald-200 bg-emerald-50/55' : 'border-rose-200 bg-rose-50/65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
                      {r.passed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-600" aria-hidden="true" />
                      )}
                      {r.category} · {r.name}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">{r.durationMs} ms</span>
                  </div>
                  <p className="text-slate-700">{r.detail}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Live Turn Latency Telemetry */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Measured Stage Latency Telemetry ({latencyRecords.length} turns)
              </h2>
              {avgStats && (
                <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                  Avg STT {avgStats.stt} ms · LLM TTFT {avgStats.ttft} ms · LLM Total {avgStats.llm} ms · TTS TTFB {avgStats.tts} ms · E2E {avgStats.e2e} ms
                </p>
              )}
            </div>
          </div>

          {latencyRecords.length > 0 && (
            <button
              type="button"
              onClick={onClearLatency}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-rose-700 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Logs</span>
            </button>
          )}
        </div>

        {latencyRecords.length === 0 ? (
          <p className="text-xs text-slate-500">
            No live conversation turns measured yet. Speak or type in the Voice tab to record STT, LLM TTFT, TTS TTFB, and End-to-End timing here.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white/90">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-[11px] uppercase text-slate-600">
                <tr>
                  <th className="px-3 py-2">Pipeline (STT / LLM / TTS)</th>
                  <th className="px-3 py-2 text-right">STT</th>
                  <th className="px-3 py-2 text-right">TTFT</th>
                  <th className="px-3 py-2 text-right">LLM</th>
                  <th className="px-3 py-2 text-right">TTS TTFB</th>
                  <th className="px-3 py-2 text-right">E2E</th>
                  <th className="px-3 py-2 text-right">Words</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                {latencyRecords.slice(0, 15).map((r) => (
                  <tr key={r.id}>
                    <td className="px-3 py-2 text-slate-800">
                      {r.sttProvider} · {r.llmProvider} · {r.ttsProvider}
                    </td>
                    <td className="px-3 py-2 text-right">{r.sttMs} ms</td>
                    <td className="px-3 py-2 text-right text-blue-700">{r.llmTtftMs} ms</td>
                    <td className="px-3 py-2 text-right">{r.llmTotalMs} ms</td>
                    <td className="px-3 py-2 text-right">{r.ttsTtfbMs} ms</td>
                    <td className="px-3 py-2 text-right font-semibold">{r.e2eMs} ms</td>
                    <td className="px-3 py-2 text-right">{r.wordCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Engine Tradeoff Matrix */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-3">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Local vs Cloud STT &amp; TTS Engine Comparison
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white/90">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 text-[11px] uppercase text-slate-600">
              <tr>
                <th className="px-3 py-2">Engine</th>
                <th className="px-3 py-2">Deployment / Cost</th>
                <th className="px-3 py-2">Latency &amp; Quality Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PROVIDER_COMPARISON_ROWS.map(([eng, mode, note]) => (
                <tr key={eng}>
                  <td className="px-3 py-2 font-medium text-slate-900">{eng}</td>
                  <td className="px-3 py-2 font-mono text-[11px] text-slate-600">{mode}</td>
                  <td className="px-3 py-2 text-slate-600">{note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
````

#### File: `src/components/studio/NormaliseG2pPanel.tsx`

````tsx
import {CheckCircle2, Play, Sparkles, Volume2} from 'lucide-react';
import {useMemo, useState} from 'react';
import {DEFAULT_TTS_SAMPLE, normalise, text_to_phonemes} from '../../lib/textNormaliser';
import {tts} from '../../lib/providers';
import {voice_analysis} from '../../lib/voiceUtils';
import type {AppSettings} from '../../types';

interface NormaliseG2pPanelProps {
  settings: AppSettings;
}

const SAMPLE_PRESETS = [
  {
    label: 'Session 3 Standard Sample',
    text: DEFAULT_TTS_SAMPLE,
  },
  {
    label: 'Banking Alert Sample',
    text: 'Txn #408 for $125.50 on 04/15/2026 via RBI RTGS. Dr. Rao called at 6:30pm.',
  },
  {
    label: 'Markdown + Parentheses Linter Test',
    text: '1. **Check account** (immediately) via *official app* or call 1930 for help.',
  },
];

export function NormaliseG2pPanel({settings}: NormaliseG2pPanelProps) {
  const [inputText, setInputText] = useState(DEFAULT_TTS_SAMPLE);
  const [speaking, setSpeaking] = useState(false);

  const normalised = useMemo(() => normalise(inputText), [inputText]);
  const phonemeRows = useMemo(() => text_to_phonemes(normalised), [normalised]);
  const analysis = useMemo(() => voice_analysis(inputText), [inputText]);

  const handleSpeak = async () => {
    setSpeaking(true);
    try {
      await tts(normalised, settings);
    } finally {
      setSpeaking(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 5-Stage TTS Pipeline Diagram */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-3">
        <h2 className="font-display text-base font-semibold text-slate-900">
          5-Stage TTS &amp; Pronunciation Pipeline
        </h2>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 text-xs">
          {[
            ['1. Normalise', 'Currency, dates, #IDs, times, abbr, acronyms'],
            ['2. G2P (ARPAbet)', 'CMU dictionary lookup + heuristic fallback'],
            ['3. Acoustic + Vocoder', 'SpeechSynthesis / gTTS / Gemini / Piper'],
            ['4. Mel-Spectrogram', '80 mel bands · n_fft=1024 · hop=256'],
            ['5. PCM Waveform', 'Time-domain samples & live playback'],
          ].map(([title, desc]) => (
            <div key={title} className="rounded-2xl border border-slate-200/80 bg-white/80 p-3">
              <div className="font-semibold text-slate-900">{title}</div>
              <div className="mt-0.5 text-[11px] text-slate-500">{desc}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Stage 1 + Voice Friendliness Linter */}
        <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Stage 1 · Text Normalisation &amp; Voice Linter
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setInputText(p.text)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={3}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            aria-label="Raw text to normalise"
            className="w-full rounded-2xl border border-slate-200 bg-white p-3 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />

          <div className="rounded-2xl border border-blue-200/80 bg-blue-50/70 p-3.5 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-blue-800">
                Normalised Spoken Output
              </span>
              <button
                type="button"
                disabled={speaking || !normalised}
                onClick={() => void handleSpeak()}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-blue-700 px-3 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-50"
              >
                {speaking ? <Volume2 className="h-3.5 w-3.5 animate-pulse" /> : <Play className="h-3.5 w-3.5" />}
                <span>{speaking ? 'Speaking…' : 'Speak Normalised'}</span>
              </button>
            </div>
            <p className="text-xs font-medium leading-relaxed text-slate-900">{normalised}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white/85 p-3.5 text-xs space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-slate-900">
              {analysis.voiceFriendly ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
              )}
              <span>voice_analysis() Linter</span>
            </div>
            <p className={analysis.voiceFriendly ? 'text-emerald-700' : 'text-amber-800'}>
              {analysis.summary}
            </p>
            <div className="font-mono text-[11px] text-slate-500 tabular-nums">
              Words: {analysis.wordCount} · Markdown: {analysis.hasMarkdown ? 'Yes' : 'No'} · Lists:{' '}
              {analysis.hasLists ? 'Yes' : 'No'} · Parentheses: {analysis.hasParentheses ? 'Yes' : 'No'}
            </div>
          </div>
        </section>

        {/* Stage 2 · G2P Phoneme Table */}
        <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Stage 2 · Grapheme-to-Phoneme (ARPAbet)
              </h3>
              <p className="text-xs text-slate-600">
                CMU dictionary matches vs heuristic letter-to-sound fallbacks.
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {phonemeRows.length} tokens
            </span>
          </div>

          <div className="max-h-[340px] overflow-y-auto rounded-2xl border border-slate-200 bg-white/90">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-100/95 text-[11px] font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-3 py-2">Word</th>
                  <th className="px-3 py-2">Phonemes</th>
                  <th className="px-3 py-2">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {phonemeRows.map((row, idx) => (
                  <tr key={`${row.word}-${idx}`} className={row.source === 'heuristic' ? 'bg-amber-50/70' : ''}>
                    <td className="px-3 py-1.5 font-sans font-medium text-slate-900">{row.word}</td>
                    <td className="px-3 py-1.5 text-slate-700">{row.phonemes}</td>
                    <td className="px-3 py-1.5">
                      <span
                        className={
                          row.source === 'heuristic' ? 'font-semibold text-amber-800' : 'text-emerald-700'
                        }
                      >
                        {row.source}
                        {row.source === 'heuristic' ? ' (guessed)' : ''}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
````

#### File: `src/components/studio/ProjectReportPanel.tsx`

````tsx
import type {User} from 'firebase/auth';
import {
  BookOpen,
  Check,
  CheckCircle2,
  CloudUpload,
  Copy,
  Download,
  ExternalLink,
  FileDown,
  FileText,
  GraduationCap,
  LogOut,
  Printer,
  Search,
  Sliders,
  X,
} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {
  BEGINNER_GUIDE_CATEGORIES,
  BEGINNER_GUIDE_META,
  BEGINNER_GUIDE_TOPICS,
  filterBeginnerGuideTopics,
  renderBeginnerGuideHtml,
  renderBeginnerGuideMarkdown,
  type BeginnerGuideTopic,
} from '../../lib/beginnerGuide';
import {
  DriveApiError,
  googleSignIn,
  initDriveAuth,
  logoutDrive,
  uploadReportToGoogleDrive,
  type UploadedDriveFile,
} from '../../lib/googleDrive';
import {downloadBeginnerGuidePdf, downloadFinalReportPdf} from '../../lib/pdfExport';
import {
  PROJECT_REPORT_META,
  PROJECT_REPORT_SECTIONS,
  renderFinalReportHtml,
  renderFinalReportMarkdown,
} from '../../lib/projectReport';

type DocumentMode = 'report' | 'beginner';

export function ProjectReportPanel() {
  const [docMode, setDocMode] = useState<DocumentMode>('report');
  const [activeSectionId, setActiveSectionId] = useState<string>('all');
  const [copied, setCopied] = useState(false);

  // Beginner guide filter state
  const [guideQuery, setGuideQuery] = useState('');
  const [guideCategory, setGuideCategory] = useState<BeginnerGuideTopic['category'] | 'All'>('All');

  // Real Firebase Auth + Google Drive state (in-memory token only, zero seeded data)
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [driveUser, setDriveUser] = useState<User | null>(null);
  const [driveToken, setDriveToken] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [showUploadConfirmModal, setShowUploadConfirmModal] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<UploadedDriveFile | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initDriveAuth(
      (signedInUser, accessToken) => {
        setDriveUser(signedInUser);
        setDriveToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
      },
      () => {
        setDriveUser(null);
        setDriveToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      },
    );
    return unsubscribe;
  }, []);

  const filteredTopics = useMemo(
    () => filterBeginnerGuideTopics(guideQuery, guideCategory),
    [guideQuery, guideCategory],
  );

  const activeTitle =
    docMode === 'beginner' ? BEGINNER_GUIDE_META.title : PROJECT_REPORT_META.title;

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setAuthNotice(null);
    setUploadError(null);
    try {
      const res = await googleSignIn();
      setDriveUser(res.user);
      setDriveToken(res.accessToken);
      setNeedsAuth(false);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Sign-in was cancelled or pop-ups were blocked. Allow pop-ups and retry.';
      setAuthNotice(msg);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logoutDrive();
    setDriveUser(null);
    setDriveToken(null);
    setNeedsAuth(true);
    setUploadedFile(null);
    setUploadError(null);
  };

  const handleConfirmUpload = async () => {
    if (!driveToken) {
      setShowUploadConfirmModal(false);
      setNeedsAuth(true);
      setAuthNotice('Please sign in with Google again before uploading.');
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    try {
      const htmlContent =
        docMode === 'beginner' ? renderBeginnerGuideHtml() : renderFinalReportHtml();
      const doc = await uploadReportToGoogleDrive({
        title: activeTitle,
        htmlContent,
        accessToken: driveToken,
      });
      setUploadedFile(doc);
      setShowUploadConfirmModal(false);
    } catch (err) {
      setShowUploadConfirmModal(false);
      if (err instanceof DriveApiError && err.status === 401) {
        setDriveToken(null);
        setNeedsAuth(true);
        setAuthNotice('Your Google Drive session expired. Please sign in again to upload.');
      } else {
        setUploadError(
          err instanceof Error ? err.message : 'Unable to upload the document to Google Drive.',
        );
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleCopyMarkdown = async () => {
    try {
      const md =
        docMode === 'beginner' ? renderBeginnerGuideMarkdown() : renderFinalReportMarkdown();
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadMarkdown = () => {
    const md =
      docMode === 'beginner' ? renderBeginnerGuideMarkdown() : renderFinalReportMarkdown();
    const filename =
      docMode === 'beginner'
        ? 'SurakshaVoice_Beginner_Explained_Guide.md'
        : 'SurakshaVoice_Final_Project_Report.md';
    const blob = new Blob([md], {type: 'text/markdown;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadActivePdf = () => {
    if (docMode === 'beginner') {
      downloadBeginnerGuidePdf();
    } else {
      downloadFinalReportPdf();
    }
  };

  const visibleSections =
    activeSectionId === 'all'
      ? PROJECT_REPORT_SECTIONS
      : PROJECT_REPORT_SECTIONS.filter((s) => s.id === activeSectionId);

  return (
    <div className="space-y-4">
      {/* Document Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/80 glass-surface p-2">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Document mode">
          <button
            type="button"
            role="tab"
            aria-selected={docMode === 'report'}
            onClick={() => {
              setDocMode('report');
              setUploadedFile(null);
              setUploadError(null);
            }}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              docMode === 'report'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-700 hover:bg-white/80'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>9-Section Final Report</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={docMode === 'beginner'}
            onClick={() => {
              setDocMode('beginner');
              setUploadedFile(null);
              setUploadError(null);
            }}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              docMode === 'beginner'
                ? 'bg-blue-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-white/80'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Beginner&apos;s Guide &amp; Glossary ({BEGINNER_GUIDE_TOPICS.length} Terms)</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={downloadBeginnerGuidePdf}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50/90 px-3.5 py-1.5 text-xs font-semibold text-blue-900 hover:bg-blue-100 whitespace-nowrap"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download Beginner Guide (.pdf)</span>
          </button>

          <a
            href="/api/blueprint?download=1"
            download="SurakshaVoice_Complete_A_to_Z_Blueprint.md"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-white whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download A-Z Code &amp; Blueprint (.md)</span>
          </a>
        </div>
      </div>

      {/* Header & Export Actions */}
      <section className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
              {docMode === 'beginner'
                ? `${BEGINNER_GUIDE_META.institution} · ${BEGINNER_GUIDE_META.department}`
                : `${PROJECT_REPORT_META.institution} · ${PROJECT_REPORT_META.department}`}
            </p>
            <h2 className="font-display text-xl font-bold text-slate-900">{activeTitle}</h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {docMode === 'beginner'
                ? `${BEGINNER_GUIDE_META.subtitle} ${BEGINNER_GUIDE_META.audienceNote}`
                : `${PROJECT_REPORT_META.subtitle} · ${PROJECT_REPORT_META.submittedBy}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadActivePdf}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{docMode === 'beginner' ? 'Download Guide (.pdf)' : 'Download Report (.pdf)'}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopyMarkdown()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white/85 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-white whitespace-nowrap"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy MD'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadMarkdown}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white/85 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-white whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download .md</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white/85 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-white whitespace-nowrap"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print</span>
            </button>
          </div>
        </div>

        {/* Google Drive Sync Box */}
        <div className="mt-4 rounded-2xl border border-blue-200/70 bg-white/75 p-4">
          {isCheckingAuth ? (
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-300 border-t-blue-700" />
              <span>Checking Google Drive connection…</span>
            </div>
          ) : needsAuth ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                  <FileText className="h-4 w-4 text-blue-700" aria-hidden="true" />
                  <span>
                    Save {docMode === 'beginner' ? 'Beginner Guide' : 'Final Report'} to Google Drive
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Connect Google Drive to create “{activeTitle}” as a Google Doc in your Drive. Access
                  is limited strictly to files created by this app.
                </p>
                {authNotice && <p className="text-xs font-medium text-amber-800">{authNotice}</p>}
              </div>

              <button
                type="button"
                onClick={() => void handleGoogleSignIn()}
                disabled={isSigningIn}
                className="gsi-material-button inline-flex min-h-[42px] shrink-0 items-center gap-2.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-xs transition-all hover:bg-slate-50 active:scale-[0.98] disabled:opacity-60 whitespace-nowrap"
              >
                <svg
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 48 48"
                  className="h-4.5 w-4.5 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span>{isSigningIn ? 'Signing in…' : 'Sign in with Google'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-slate-900">
                    Connected to Google Drive as{' '}
                    <span className="text-blue-700">
                      {driveUser?.email || driveUser?.displayName || 'Google Account'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Ready to save “{activeTitle}” as a Google Doc.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sign out</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowUploadConfirmModal(true)}
                    disabled={isUploading}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60 whitespace-nowrap"
                  >
                    <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {docMode === 'beginner'
                        ? 'Upload Beginner Guide to Drive'
                        : 'Upload Report to Google Drive'}
                    </span>
                  </button>
                </div>
              </div>

              {uploadError && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900"
                >
                  {uploadError}
                </div>
              )}

              {uploadedFile && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-950">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                    <span>
                      Saved to Google Drive: <strong>{uploadedFile.name}</strong>
                    </span>
                  </div>
                  {uploadedFile.webViewLink && (
                    <a
                      href={uploadedFile.webViewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-emerald-800 underline-offset-2 hover:underline"
                    >
                      <span>Open in Google Drive</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {docMode === 'report' ? (
        <>
          {/* 9-Section Quick Jump Bar (clean wrap, zero horizontal clipping) */}
          <nav aria-label="Final report sections" className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveSectionId('all')}
              className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                activeSectionId === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'border border-white/80 glass-surface text-slate-700 hover:bg-white'
              }`}
            >
              All 9 Sections
            </button>
            {PROJECT_REPORT_SECTIONS.map((sec) => {
              const active = activeSectionId === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveSectionId(sec.id)}
                  className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'border border-white/80 glass-surface text-slate-700 hover:bg-white'
                  }`}
                >
                  {sec.number}. {sec.title}
                </button>
              );
            })}
          </nav>

          {/* Rendered Sections */}
          <div className="space-y-4">
            {visibleSections.map((sec) => (
              <article
                key={sec.id}
                className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-6 space-y-3"
              >
                <div className="border-b border-slate-200/70 pb-2.5">
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {sec.number}. {sec.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">{sec.summary}</p>
                </div>

                <div className="space-y-2.5 text-sm leading-relaxed text-slate-700">
                  {sec.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>

                {sec.bullets && sec.bullets.length > 0 && (
                  <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700">
                    {sec.bullets.map((b, idx) => (
                      <li key={idx}>{b}</li>
                    ))}
                  </ul>
                )}

                {sec.table && (
                  <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/75">
                    <table className="w-full text-left text-xs text-slate-700">
                      <thead className="border-b border-slate-200 bg-slate-50/90 text-slate-900">
                        <tr>
                          {sec.table.headers.map((h) => (
                            <th key={h} className="px-3.5 py-2.5 font-semibold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70">
                        {sec.table.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx} className="px-3.5 py-2.5 align-top leading-relaxed">
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </article>
            ))}
          </div>
        </>
      ) : (
        <>
          {/* Beginner Guide Search & Category Filter */}
          <section className="rounded-3xl border border-white/80 glass-surface p-4 sm:p-5 space-y-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={guideQuery}
                onChange={(e) => setGuideQuery(e.target.value)}
                aria-label="Search beginner terms and parameters"
                placeholder="Search any term (e.g. RAG, API key, temperature, tokens, whisper, mel, 1930)…"
                className="min-h-[42px] w-full rounded-2xl border border-slate-200 bg-white/90 pl-10 pr-4 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setGuideCategory('All')}
                className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  guideCategory === 'All'
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white/80 text-slate-700 hover:bg-white'
                }`}
              >
                All ({BEGINNER_GUIDE_TOPICS.length})
              </button>
              {BEGINNER_GUIDE_CATEGORIES.map((cat) => {
                const active = guideCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setGuideCategory(cat)}
                    className={`min-h-[34px] rounded-xl px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-blue-700 text-white'
                        : 'border border-slate-200 bg-white/80 text-slate-700 hover:bg-white'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Beginner Guide Cards */}
          {filteredTopics.length === 0 ? (
            <div className="rounded-3xl border border-white/80 glass-surface p-6 text-center space-y-2">
              <p className="text-sm font-medium text-slate-700">
                No beginner guide topics matched &ldquo;{guideQuery}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setGuideQuery('');
                  setGuideCategory('All');
                }}
                className="inline-flex min-h-[36px] items-center rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTopics.map((topic) => (
                <article
                  key={topic.id}
                  className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-6 space-y-3"
                >
                  <div className="border-b border-slate-200/70 pb-2.5">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-700">
                      {topic.category} · {topic.shortTag}
                    </div>
                    <h3 className="mt-0.5 font-display text-lg font-bold text-slate-900">
                      {topic.number}. {topic.term}
                    </h3>
                  </div>

                  <div className="space-y-2.5 text-sm leading-relaxed text-slate-700">
                    <p>
                      <strong className="text-slate-900">What it means (Definition): </strong>
                      {topic.plainDefinition}
                    </p>
                    <p>
                      <strong className="text-sky-900">Everyday analogy: </strong>
                      {topic.analogy}
                    </p>
                    <p>
                      <strong className="text-blue-900">How SurakshaVoice uses it: </strong>
                      {topic.howAppUsesIt}
                    </p>
                  </div>

                  {topic.parameters && topic.parameters.length > 0 && (
                    <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-3.5 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                        <Sliders className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
                        <span>Parameters &amp; Settings Inside This Feature</span>
                      </div>
                      <div className="space-y-2">
                        {topic.parameters.map((param) => (
                          <div
                            key={param.name}
                            className="rounded-xl border border-slate-200/70 bg-slate-50/75 px-3 py-2 text-xs"
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <code className="font-mono font-semibold text-slate-900">
                                {param.name}
                              </code>
                              <span className="font-mono text-[11px] text-blue-800">
                                {param.rangeAndDefault}
                              </span>
                            </div>
                            <p className="mt-1 leading-relaxed text-slate-600">{param.whatItDoes}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="rounded-2xl border-l-4 border-blue-600 bg-blue-50/80 px-4 py-3 text-xs sm:text-sm leading-relaxed text-slate-800">
                    <strong className="text-blue-950">Concrete Example: </strong>
                    {topic.example}
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {/* Explicit Confirmation Modal before uploading to Google Drive */}
      {showUploadConfirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="drive-upload-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-3xl border border-white/80 glass-surface p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <h3
                id="drive-upload-confirm-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                Upload {docMode === 'beginner' ? 'Beginner Guide' : 'Final Report'} to Google Drive?
              </h3>
              <button
                type="button"
                onClick={() => setShowUploadConfirmModal(false)}
                aria-label="Close confirmation dialog"
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              This will create a new Google Doc named{' '}
              <strong className="text-slate-900">“{activeTitle}”</strong> in your Google Drive (
              {driveUser?.email || 'signed-in account'}).
            </p>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowUploadConfirmModal(false)}
                disabled={isUploading}
                className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmUpload()}
                disabled={isUploading}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
              >
                <CloudUpload className="h-4 w-4" aria-hidden="true" />
                <span>{isUploading ? 'Uploading…' : 'Confirm Upload'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
````

#### File: `src/components/studio/RagPanel.tsx`

````tsx
import {Database, FileUp, Plus, RotateCcw, Search, Trash2} from 'lucide-react';
import {useState} from 'react';
import {
  buildRagDocument,
  createSeedRagDocumentsSync,
  extractPlainText,
  searchAndRerankRag,
  type RagSearchHit,
} from '../../lib/ragEngine';
import type {RagDocument} from '../../types';

interface RagPanelProps {
  documents: RagDocument[];
  onUpdateDocuments: (docs: RagDocument[]) => void;
}

export function RagPanel({documents, onUpdateDocuments}: RagPanelProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Custom Guide');
  const [rawText, setRawText] = useState('');
  const [chunkSize, setChunkSize] = useState(420);
  const [overlap, setOverlap] = useState(80);
  const [busy, setBusy] = useState(false);

  const [query, setQuery] = useState('How fast must I report unauthorized UPI fraud for zero liability?');
  const [hits, setHits] = useState<RagSearchHit[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string>(documents[0]?.id ?? '');

  const activeDoc = documents.find((d) => d.id === selectedDocId) ?? documents[0];

  const handleIngest = async (sourceType: 'paste' | 'upload', docTitle: string, docCategory: string, content: string) => {
    const clean = extractPlainText(content);
    if (!clean) return;
    setBusy(true);
    try {
      const built = await buildRagDocument({
        title: docTitle || 'Untitled Knowledge Document',
        category: docCategory || 'Custom Guide',
        rawText: clean,
        sourceType,
        chunkSize,
        overlap,
      });
      const next = [built, ...documents];
      onUpdateDocuments(next);
      setSelectedDocId(built.id);
      setTitle('');
      setRawText('');
    } finally {
      setBusy(false);
    }
  };

  const handleFileUpload = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    await handleIngest('upload', file.name.replace(/\.[^.]+$/, ''), 'Uploaded File', text);
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    setBusy(true);
    try {
      const res = await searchAndRerankRag(query.trim(), documents, 4);
      setHits(res);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Step 1-5: Ingest & Chunking */}
        <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                10-Step RAG Pipeline · Ingest &amp; Embed
              </h2>
              <p className="text-xs text-slate-600">
                Upload or paste guides, configure chunk size &amp; overlap, and compute embeddings via Gemini or local L2 vectors.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const seeded = createSeedRagDocumentsSync();
                onUpdateDocuments(seeded);
                setSelectedDocId(seeded[0]?.id ?? '');
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Built-ins</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="rag-chunk-size" className="flex justify-between text-xs font-medium text-slate-700">
                <span>Chunk Size (chars)</span>
                <span className="font-mono tabular-nums">{chunkSize}</span>
              </label>
              <input
                id="rag-chunk-size"
                type="range"
                min="200"
                max="800"
                step="40"
                value={chunkSize}
                onChange={(e) => setChunkSize(Number(e.target.value))}
                className="mt-1.5 w-full accent-blue-700"
              />
            </div>
            <div>
              <label htmlFor="rag-overlap" className="flex justify-between text-xs font-medium text-slate-700">
                <span>Overlap (chars)</span>
                <span className="font-mono tabular-nums">{overlap}</span>
              </label>
              <input
                id="rag-overlap"
                type="range"
                min="0"
                max="200"
                step="20"
                value={overlap}
                onChange={(e) => setOverlap(Number(e.target.value))}
                className="mt-1.5 w-full accent-blue-700"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Document title…"
              aria-label="Document title"
              className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Category…"
              aria-label="Document category"
              className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <textarea
            rows={4}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste bank circular, safety SOP, or reference markdown/text to chunk and index…"
            aria-label="Document content"
            className="w-full rounded-2xl border border-slate-200 bg-white p-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy || !rawText.trim()}
              onClick={() => void handleIngest('paste', title, category, rawText)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-45"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{busy ? 'Embedding…' : 'Chunk & Index Text'}</span>
            </button>

            <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-800 hover:bg-slate-100">
              <FileUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Upload .txt / .md / .json / .csv</span>
              <input
                type="file"
                accept=".txt,.md,.json,.csv"
                onChange={(e) => void handleFileUpload(e.target.files?.[0])}
                className="sr-only"
              />
            </label>
          </div>
        </section>

        {/* Step 6-10: Semantic Search + Hybrid Re-ranking */}
        <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Semantic Retrieval &amp; Hybrid Re-Ranking
            </h2>
            <p className="text-xs text-slate-600">
              Scores chunks with cosine similarity (65%) + keyword overlap (35%) and formats grounded citations.
            </p>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask a query to test retrieval…"
              aria-label="RAG test query"
              className="flex-1 min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSearch()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-blue-700 px-4 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-45"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retrieve</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {hits.length === 0 ? (
              <p className="text-xs text-slate-500">
                Click Retrieve to inspect cosine + lexical scores and grounded citations across {documents.length} documents.
              </p>
            ) : (
              hits.map((h) => (
                <div
                  key={h.chunk.id}
                  className="rounded-2xl border border-slate-200 bg-white/90 p-3 text-xs space-y-1"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      {h.chunk.docTitle} · Chunk #{h.chunk.chunkIndex + 1}
                    </span>
                    <span className="font-mono text-[11px] text-blue-700 tabular-nums">
                      score {(h.combinedScore * 100).toFixed(0)}% (vec {(h.vectorScore * 100).toFixed(0)}% · kw {(h.lexicalScore * 100).toFixed(0)}%)
                    </span>
                  </div>
                  <p className="text-slate-600 leading-relaxed">{h.chunk.text}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Indexed Vector Store Browser */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-blue-700" aria-hidden="true" />
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Indexed Vector Store ({documents.length} docs · {documents.reduce((acc, d) => acc + d.chunks.length, 0)} chunks)
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-2">
            {documents.map((doc) => {
              const selected = activeDoc?.id === doc.id;
              return (
                <div
                  key={doc.id}
                  className={`flex items-center justify-between gap-2 rounded-2xl border p-3 text-xs transition-colors ${
                    selected
                      ? 'border-blue-600 bg-blue-50/70'
                      : 'border-slate-200 bg-white/80 hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedDocId(doc.id)}
                    className="flex-1 text-left min-w-0"
                  >
                    <div className="font-semibold text-slate-900 truncate">{doc.title}</div>
                    <div className="text-[11px] text-slate-500">
                      {doc.category} · {doc.chunks.length} chunks · {doc.chunks[0]?.embeddingSource || 'local'} vec
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = documents.filter((d) => d.id !== doc.id);
                      onUpdateDocuments(next);
                      if (selectedDocId === doc.id) {
                        setSelectedDocId(next[0]?.id ?? '');
                      }
                    }}
                    aria-label={`Delete document ${doc.title}`}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white/85 p-4 space-y-2 max-h-[340px] overflow-y-auto">
            {activeDoc ? (
              <>
                <div className="flex items-center justify-between text-xs text-slate-500 pb-2 border-b border-slate-200/80">
                  <span className="font-semibold text-slate-900">{activeDoc.title}</span>
                  <span className="font-mono">
                    chunkSize={activeDoc.chunkSize} · overlap={activeDoc.overlap}
                  </span>
                </div>
                {activeDoc.chunks.map((c) => (
                  <div key={c.id} className="rounded-xl border border-slate-100 bg-slate-50/80 p-2.5 text-xs">
                    <div className="font-mono text-[10px] text-slate-500">
                      Chunk #{c.chunkIndex + 1} · {c.embedding.length}d {c.embeddingSource} vector
                    </div>
                    <p className="mt-1 text-slate-700 leading-relaxed">{c.text}</p>
                  </div>
                ))}
              </>
            ) : (
              <p className="text-xs text-slate-500">Select or add a document to inspect its chunks.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
````

#### File: `src/components/studio/TheoryDeckPanel.tsx`

````tsx
import {Cpu, GitCompare, Layers, Mic2, Sliders} from 'lucide-react';
import {useMemo, useState} from 'react';

type DeckTopic = 'asr' | 'cascade' | 'dl' | 'transformer';

const TOPICS: Array<{id: DeckTopic; label: string}> = [
  {id: 'asr', label: 'ASR, Whisper & wav2vec2'},
  {id: 'cascade', label: 'Cascade vs End-to-End'},
  {id: 'dl', label: 'Deep Learning Progression'},
  {id: 'transformer', label: 'Transformers & LLM Decoding'},
];

const DL_STAGES = [
  {
    name: 'Perceptron & ANN',
    era: 'Foundations',
    summary: 'Weighted linear sum + activation function (ReLU/Sigmoid) learns decision boundaries via gradient descent and backpropagation.',
    voiceRole: 'Early phoneme classifiers and simple VAD thresholds.',
  },
  {
    name: 'CNN (Convolutional NN)',
    era: '2D Spectrograms',
    summary: 'Translation-invariant filters slide across time-frequency Mel spectrograms to extract formants, harmonics, and consonant bursts.',
    voiceRole: 'Front-end acoustic feature extractors inside Whisper and wav2vec2.',
  },
  {
    name: 'RNN, LSTM & GRU',
    era: 'Sequence Modeling',
    summary: 'Gated recurrent memory cells carry hidden state step-by-step across audio frames, addressing vanishing gradients.',
    voiceRole: 'Legacy streaming acoustic encoders and lightweight wake-word detectors.',
  },
  {
    name: 'Transformer & Self-Attention',
    era: 'Modern Foundation',
    summary: 'Scaled dot-product attention relates every audio frame or text token to every other token in parallel with positional encoding.',
    voiceRole: 'Powers Whisper encoder-decoder, wav2vec2, Gemini, GPT-4o, and XTTS/VITS vocoders.',
  },
];

export function TheoryDeckPanel() {
  const [topic, setTopic] = useState<DeckTopic>('asr');
  const [samplePrompt, setSamplePrompt] = useState(
    'My UPI payment of ₹45,000 failed twice, help me report it to 1930 safely.',
  );
  const [simTemp, setSimTemp] = useState(0.3);
  const [simTopP, setSimTopP] = useState(0.9);
  const [promptTokens, setPromptTokens] = useState(320);

  const tokenStats = useMemo(() => {
    const words = samplePrompt.trim() ? samplePrompt.trim().split(/\s+/).length : 0;
    const estTokens = Math.max(1, Math.ceil(words * 1.35));
    const estAudioFrames = words * 18;
    const estTtftMs = Math.round(140 + promptTokens * 0.45);
    return {words, estTokens, estAudioFrames, estTtftMs};
  }, [promptTokens, samplePrompt]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {TOPICS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTopic(t.id)}
            className={`min-h-[40px] rounded-xl px-4 text-xs font-medium transition-colors ${
              topic === t.id
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white/85 text-slate-700 hover:bg-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {topic === 'asr' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Mic2 className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                ASR &amp; Whisper Encoder-Decoder Architecture
              </h2>
            </div>
            <ul className="space-y-2.5 text-xs leading-relaxed text-slate-700">
              <li>
                <strong>1. Resampling &amp; Framing:</strong> Raw mic audio (44.1/48 kHz) is converted to 16 kHz mono PCM and sliced into overlapping 25 ms Hann windows every 10 ms hop.
              </li>
              <li>
                <strong>2. Log-Mel Spectrogram:</strong> FFT extracts magnitudes mapped onto 80 triangular Mel filters, converting Hz pitch sensitivity into human logarithmic perception.
              </li>
              <li>
                <strong>3. Whisper Encoder-Decoder:</strong> Conv1D stem + Transformer Encoder maps 30s audio windows into 20ms acoustic tokens; Cross-Attention Decoder predicts text autoregressively.
              </li>
              <li>
                <strong>4. Beam Search &amp; VAD:</strong> <code className="font-mono">beam_size=5</code> explores top 5 hypotheses, while <code className="font-mono">vad_filter=True</code> strips silence to prevent empty-room repetition hallucinations.
              </li>
            </ul>
          </section>

          <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-700" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Self-Supervised wav2vec 2.0 Pre-training &amp; CTC Fine-tuning
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-slate-700">
              Unlike Whisper (680k hrs weak supervision), <strong>wav2vec 2.0</strong> learns speech representations from unlabeled audio:
            </p>
            <ol className="space-y-2 text-xs text-slate-700 list-decimal pl-4">
              <li>CNN feature encoder turns 16 kHz raw waveform directly into latent frames <code className="font-mono">Z</code>.</li>
              <li>~49% of spans are masked and quantized into discrete codebook targets <code className="font-mono">Q</code>.</li>
              <li>Contrastive loss trains the Transformer context network to identify the true quantized frame among distractors.</li>
              <li>Fine-tune with CTC loss on just 10 minutes to 1 hour of labeled Hinglish banking audio for domain adaptation.</li>
            </ol>
          </section>
        </div>
      )}

      {topic === 'cascade' && (
        <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
          <div className="flex items-center gap-2">
            <GitCompare className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Cascaded Pipeline vs End-to-End Speech Models
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
            <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 space-y-2">
              <div className="font-display text-sm font-semibold text-slate-900">
                Streaming Cascaded (SurakshaVoice Production Choice)
              </div>
              <p className="font-mono text-[11px] text-blue-800">
                Mic -&gt; VAD -&gt; STT -&gt; RAG + Memory + Tools -&gt; LLM SSE -&gt; Normaliser -&gt; Sentence TTS
              </p>
              <ul className="space-y-1.5 text-slate-700">
                <li><strong>Auditability:</strong> Every intermediate transcript, tool call, and 1930 disclaimer is inspectable and deterministic.</li>
                <li><strong>Guardrails:</strong> Deterministic OTP/PIN redaction and fraud confirmation gates happen cleanly in text before speech output.</li>
                <li><strong>Modularity:</strong> Swap STT (Browser/Whisper/Gemini), LLM (Gemini/OpenAI), and TTS independently.</li>
                <li><strong>Trade-off:</strong> Loses paralinguistic emotion; hides latency via SSE sentence-level TTS streaming.</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white/85 p-4 space-y-2">
              <div className="font-display text-sm font-semibold text-slate-900">
                End-to-End Multimodal Speech-to-Speech
              </div>
              <p className="font-mono text-[11px] text-slate-600">
                Audio Stream &lt;-&gt; Single Native Audio Transformer &lt;-&gt; Audio Stream
              </p>
              <ul className="space-y-1.5 text-slate-700">
                <li><strong>Sub-350ms Turn Latency:</strong> Skips intermediate text tokenization between acoustic encoder and vocoder.</li>
                <li><strong>Paralinguistic Richness:</strong> Directly perceives tone, panic, laughter, and code-switching cadence.</li>
                <li><strong>Trade-off in Finance:</strong> Harder to enforce strict deterministic rules, regex PII redaction, or verifiable tool audit logs without a hybrid text side-channel.</li>
              </ul>
            </div>
          </div>
        </section>
      )}

      {topic === 'dl' && (
        <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Deep Learning Progression for Voice AI
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {DL_STAGES.map((stage, i) => (
              <div key={stage.name} className="rounded-2xl border border-slate-200 bg-white/85 p-4 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-semibold text-slate-900">
                    {i + 1}. {stage.name}
                  </span>
                  <span className="font-mono text-[11px] text-blue-700">{stage.era}</span>
                </div>
                <p className="text-slate-700 leading-relaxed">{stage.summary}</p>
                <p className="text-slate-500">
                  <strong>Voice Role:</strong> {stage.voiceRole}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {topic === 'transformer' && (
        <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Interactive Transformer &amp; Decoding Explorer
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 text-xs">
            <div className="space-y-3">
              <label htmlFor="tok-input" className="block font-medium text-slate-700">
                Tokenization &amp; Acoustic Frame Estimator
              </label>
              <textarea
                id="tok-input"
                rows={3}
                value={samplePrompt}
                onChange={(e) => setSamplePrompt(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white p-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
                <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                  <div className="text-[10px] text-slate-500">Words</div>
                  <div className="text-sm font-bold text-slate-900">{tokenStats.words}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                  <div className="text-[10px] text-slate-500">Est. BPE Tokens</div>
                  <div className="text-sm font-bold text-blue-700">{tokenStats.estTokens}</div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-2.5">
                  <div className="text-[10px] text-slate-500">20ms Audio Frames</div>
                  <div className="text-sm font-bold text-slate-900">{tokenStats.estAudioFrames}</div>
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200 bg-white/85 p-4">
              <div>
                <label htmlFor="sim-temp" className="flex justify-between font-medium text-slate-700">
                  <span>Temperature (Logit Scaling z / T)</span>
                  <span className="font-mono tabular-nums">{simTemp.toFixed(1)}</span>
                </label>
                <input
                  id="sim-temp"
                  type="range"
                  min="0"
                  max="1.5"
                  step="0.1"
                  value={simTemp}
                  onChange={(e) => setSimTemp(Number(e.target.value))}
                  className="mt-1.5 w-full accent-blue-700"
                />
                <p className="mt-1 text-slate-600">
                  {simTemp <= 0.3
                    ? 'Factual Voice Mode (0.0–0.3): sharp distribution; ideal for UPI safety & tool calls.'
                    : simTemp <= 0.8
                      ? 'Balanced Conversational Mode (0.4–0.8): natural phrasing variety.'
                      : 'Creative / Chaotic Mode (>0.9): flattened distribution; unsafe for banking advice.'}
                </p>
              </div>

              <div>
                <label htmlFor="sim-topp" className="flex justify-between font-medium text-slate-700">
                  <span>Nucleus Sampling (Top-p)</span>
                  <span className="font-mono tabular-nums">{simTopP.toFixed(2)}</span>
                </label>
                <input
                  id="sim-topp"
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={simTopP}
                  onChange={(e) => setSimTopP(Number(e.target.value))}
                  className="mt-1.5 w-full accent-blue-700"
                />
              </div>

              <div>
                <label htmlFor="sim-ctx" className="flex justify-between font-medium text-slate-700">
                  <span>Prefill Context Tokens (System + Window + RAG)</span>
                  <span className="font-mono tabular-nums">{promptTokens} tok -&gt; ~{tokenStats.estTtftMs} ms TTFT</span>
                </label>
                <input
                  id="sim-ctx"
                  type="range"
                  min="60"
                  max="2500"
                  step="40"
                  value={promptTokens}
                  onChange={(e) => setPromptTokens(Number(e.target.value))}
                  className="mt-1.5 w-full accent-blue-700"
                />
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
````

#### File: `src/components/studio/ToolsPromptsPanel.tsx`

````tsx
import {Play, Sparkles, Terminal, Wrench} from 'lucide-react';
import {useEffect, useState} from 'react';
import {voice_analysis} from '../../lib/voiceUtils';
import type {LlmProviderId, ToolCallTrace} from '../../types';

interface ToolCatalogItem {
  name: string;
  description: string;
  parametersSchema: Record<string, unknown>;
}

interface ToolsPromptsPanelProps {
  llmProvider: LlmProviderId;
}

const DEFAULT_PROMPT_A = 'You are a helpful AI assistant.';
const DEFAULT_PROMPT_B =
  'You are SurakshaVoice, a calm Indian banking and AI voice assistant. Speak in 1 to 2 brief spoken sentences. Never use lists, markdown, or parentheses.';

export function ToolsPromptsPanel({llmProvider}: ToolsPromptsPanelProps) {
  const [catalog, setCatalog] = useState<ToolCatalogItem[]>([]);
  const [selectedTool, setSelectedTool] = useState('calculator');
  const [argsJson, setArgsJson] = useState('{"expression": "(15000 * 0.18) + 450"}');
  const [toolResult, setToolResult] = useState<ToolCallTrace | null>(null);
  const [toolBusy, setToolBusy] = useState(false);

  const [transcript, setTranscript] = useState('How do I report an unauthorized UPI debit immediately?');
  const [promptA, setPromptA] = useState(DEFAULT_PROMPT_A);
  const [promptB, setPromptB] = useState(DEFAULT_PROMPT_B);
  const [abBusy, setAbBusy] = useState(false);
  const [abError, setAbError] = useState<string | null>(null);
  const [abOutput, setAbOutput] = useState<{
    resultA: {reply: string; latencyMs: number};
    resultB: {reply: string; latencyMs: number};
  } | null>(null);

  useEffect(() => {
    fetch('/api/tools')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: {tools?: ToolCatalogItem[]} | null) => {
        if (data?.tools) setCatalog(data.tools);
      })
      .catch(() => {
        // Ignore offline error
      });
  }, []);

  const selectPreset = (name: string, args: Record<string, unknown>) => {
    setSelectedTool(name);
    setArgsJson(JSON.stringify(args, null, 2));
  };

  const handleRunTool = async () => {
    setToolBusy(true);
    try {
      let parsed: Record<string, unknown> = {};
      try {
        parsed = JSON.parse(argsJson) as Record<string, unknown>;
      } catch {
        setToolResult({
          name: selectedTool,
          args: {},
          result: 'Invalid JSON arguments.',
          durationMs: 0,
          status: 'error',
        });
        return;
      }
      const res = await fetch('/api/tools/execute', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name: selectedTool, args: parsed}),
      });
      const data = (await res.json()) as ToolCallTrace;
      setToolResult(data);
    } finally {
      setToolBusy(false);
    }
  };

  const handleRunAbTest = async () => {
    setAbBusy(true);
    setAbError(null);
    try {
      const res = await fetch('/api/ab-test', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({transcript, promptA, promptB, llmProvider}),
      });
      const data = (await res.json()) as {
        resultA?: {reply: string; latencyMs: number};
        resultB?: {reply: string; latencyMs: number};
        error?: string;
      };
      if (!res.ok || !data.resultA || !data.resultB) {
        setAbError(data.error || 'Prompt A/B request failed (check GEMINI_API_KEY on server).');
        return;
      }
      setAbOutput({resultA: data.resultA, resultB: data.resultB});
    } catch (err) {
      setAbError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setAbBusy(false);
    }
  };

  const analysisA = abOutput ? voice_analysis(abOutput.resultA.reply) : null;
  const analysisB = abOutput ? voice_analysis(abOutput.resultB.reply) : null;

  return (
    <div className="space-y-6">
      {/* Tool Registry & Live Dispatcher */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              Deterministic Tool Registry &amp; Sandbox Dispatcher
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => selectPreset('calculator', {expression: '(45000 * 0.18) + 1930'})}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
            >
              Safe Calculator
            </button>
            <button
              type="button"
              onClick={() => selectPreset('get_weather', {city: 'Mumbai'})}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
            >
              Live Weather (Open-Meteo)
            </button>
            <button
              type="button"
              onClick={() => selectPreset('lookup_upi_safety_protocol', {category: 'unauthorized_upi'})}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
            >
              1930 Safety SOP
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="space-y-2">
            {catalog.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => setSelectedTool(t.name)}
                className={`w-full rounded-2xl border p-3 text-left text-xs transition-colors ${
                  selectedTool === t.name
                    ? 'border-blue-600 bg-blue-50/70'
                    : 'border-slate-200 bg-white/80 hover:border-slate-300'
                }`}
              >
                <div className="font-mono font-semibold text-slate-900">{t.name}()</div>
                <p className="mt-0.5 text-slate-600">{t.description}</p>
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <label htmlFor="tool-args-json" className="block text-xs font-medium text-slate-700">
              Arguments JSON for <span className="font-mono">{selectedTool}</span>
            </label>
            <textarea
              id="tool-args-json"
              rows={4}
              value={argsJson}
              onChange={(e) => setArgsJson(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-white p-3 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="button"
              disabled={toolBusy}
              onClick={() => void handleRunTool()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-45"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{toolBusy ? 'Executing…' : 'Execute Server Tool'}</span>
            </button>

            {toolResult && (
              <div className="rounded-2xl border border-slate-200 bg-slate-900 p-3.5 text-xs text-slate-100 space-y-1">
                <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Terminal className="h-3 w-3" aria-hidden="true" />
                    {toolResult.name} · {toolResult.status}
                  </span>
                  <span className="tabular-nums">{toolResult.durationMs} ms</span>
                </div>
                <pre className="whitespace-pre-wrap font-mono text-[11px] text-emerald-300">
                  {toolResult.result}
                </pre>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Prompt A/B Testing */}
      <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-700" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-slate-900">
              System Prompt A/B Test &amp; Voice-Friendliness Comparison
            </h2>
          </div>
          <span className="font-mono text-xs text-slate-500">Model: {llmProvider}</span>
        </div>

        <input
          type="text"
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          aria-label="Test user transcript"
          placeholder="Enter user spoken transcript…"
          className="min-h-[42px] w-full rounded-xl border border-slate-200 bg-white px-3.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prompt-a" className="block text-xs font-medium text-slate-700">
              Prompt A (Generic Chatbot)
            </label>
            <textarea
              id="prompt-a"
              rows={3}
              value={promptA}
              onChange={(e) => setPromptA(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-white p-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="prompt-b" className="block text-xs font-medium text-slate-700">
              Prompt B (Voice-Optimized)
            </label>
            <textarea
              id="prompt-b"
              rows={3}
              value={promptB}
              onChange={(e) => setPromptB(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-white p-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="button"
          disabled={abBusy || !transcript.trim()}
          onClick={() => void handleRunAbTest()}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-blue-700 px-4 text-xs font-medium text-white hover:bg-blue-800 disabled:opacity-45"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{abBusy ? 'Running Live A/B Test…' : 'Run Live Prompt A/B Test'}</span>
        </button>

        {abError && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{abError}</p>
        )}

        {abOutput && analysisA && analysisB && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[
              {title: 'Prompt A Output', data: abOutput.resultA, analysis: analysisA},
              {title: 'Prompt B Output', data: abOutput.resultB, analysis: analysisB},
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-white/90 p-4 text-xs space-y-2">
                <div className="flex items-center justify-between font-semibold text-slate-900">
                  <span>{item.title}</span>
                  <span className="font-mono text-slate-500 tabular-nums">
                    {item.data.latencyMs} ms · {item.analysis.wordCount} words (~{Math.round((item.analysis.wordCount / 150) * 60)}s speech)
                  </span>
                </div>
                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{item.data.reply}</p>
                <div
                  className={`rounded-xl px-3 py-2 font-medium ${
                    item.analysis.voiceFriendly
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  {item.analysis.summary}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
````


---

### 7. Automated TypeScript Unit Tests (`src/lib/*.test.ts`)

#### File: `src/lib/audioDspAndTools.test.ts`

````ts
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analyzePcmAudio,
  generateSyntheticSpeechSample,
  resamplePcm,
} from './audioDsp';
import {evaluateSafeMathExpression, executeServerTool} from '../../server/toolRegistry';
import {describeVoiceState, transitionVoiceState} from './voiceStateMachine';

test('Audio DSP produces 80-band Mel spectrogram and detects speech/silence VAD segments', () => {
  const raw = generateSyntheticSpeechSample(2.4, 24000);
  const resampled = resamplePcm(raw, 24000, 16000);
  assert.ok(Math.abs(resampled.length - 38400) < 10);

  const analysis = analyzePcmAudio(raw, 24000, {
    targetRate: 16000,
    nFft: 1024,
    hopLength: 256,
    nMels: 80,
  });

  assert.equal(analysis.nMels, 80);
  assert.equal(analysis.melSpectrogramDb.length, 80);
  assert.ok(analysis.nFrames > 100);
  assert.ok(analysis.speechSegments.some((s) => s.isSpeech));
  assert.ok(analysis.speechSegments.some((s) => !s.isSpeech));
});

test('8-state voice machine handles cascade and barge-in transitions deterministically', () => {
  let state = transitionVoiceState('idle', 'START_LISTENING');
  assert.equal(state, 'listening');
  state = transitionVoiceState(state, 'TRANSCRIPT_READY');
  assert.equal(state, 'thinking');
  state = transitionVoiceState(state, 'FIRST_AUDIO_BYTE');
  assert.equal(state, 'speaking');
  state = transitionVoiceState(state, 'BARGE_IN');
  assert.equal(state, 'interrupted');
  assert.equal(describeVoiceState(state).isBusy, true);
  state = transitionVoiceState(state, 'START_LISTENING');
  assert.equal(state, 'listening');
});

test('Safe math evaluator & server tool registry validate inputs without eval()', async () => {
  assert.equal(evaluateSafeMathExpression('(45000 - 12500) / 2'), 16250);
  assert.throws(() => evaluateSafeMathExpression('process.exit(1)'));

  const calcTrace = await executeServerTool('calculator', {expression: '1930 + 70'});
  assert.equal(calcTrace.status, 'ok');
  assert.ok(calcTrace.result.includes('2000'));

  const missingArg = await executeServerTool('get_weather', {city: ''});
  assert.equal(missingArg.status, 'error');

  const upiTrace = await executeServerTool('lookup_upi_safety_protocol', {
    category: 'digital_arrest',
  });
  assert.equal(upiTrace.status, 'ok');
  assert.ok(upiTrace.result.includes('1930'));
});
````

#### File: `src/lib/bankDemoEngine.test.ts`

````ts
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialBankDemoState,
  processBankDemoTurn,
} from './bankDemoEngine';

test('processBankDemoTurn enforces two-step confirmation before freezing demo account', () => {
  const initial = createInitialBankDemoState('sbi', true);
  assert.equal(initial.accountStatus, 'ACTIVE');
  assert.equal(initial.pendingFreeze, false);

  // Step 1: User reports fraud / asks to block account
  const step1 = processBankDemoTurn(initial, 'Mere account se paise chale gaye, block my account');
  assert.equal(step1.actionTaken, 'pending_confirmation');
  assert.equal(step1.nextState.pendingFreeze, true);
  assert.equal(step1.nextState.accountStatus, 'ACTIVE');

  // Step 2: User confirms freeze
  const step2 = processBankDemoTurn(step1.nextState, 'Haan freeze karo');
  assert.equal(step2.actionTaken, 'frozen');
  assert.equal(step2.nextState.accountStatus, 'FROZEN');
  assert.equal(step2.nextState.upiStatus, 'BLOCKED');
  assert.equal(step2.nextState.pendingFreeze, false);
  assert.ok(step2.nextState.demoReferenceId?.startsWith('DEMO-SV-'));
  assert.equal(step2.nextState.transactions[0].status, 'DISPUTED');
});

test('processBankDemoTurn safely aborts pending freeze when user says cancel or nahi', () => {
  const initial = createInitialBankDemoState('hdfc', true);
  const step1 = processBankDemoTurn(initial, 'Freeze recent transactions');
  assert.equal(step1.nextState.pendingFreeze, true);

  const step2 = processBankDemoTurn(step1.nextState, 'Nahi cancel karo');
  assert.equal(step2.actionTaken, 'cancelled');
  assert.equal(step2.nextState.pendingFreeze, false);
  assert.equal(step2.nextState.accountStatus, 'ACTIVE');
  assert.equal(step2.nextState.upiStatus, 'ACTIVE');
});

test('processBankDemoTurn stays inactive when demo sandbox is turned off', () => {
  const disabled = createInitialBankDemoState('icici', false);
  const res = processBankDemoTurn(disabled, 'Block my account immediately');
  assert.equal(res.actionTaken, 'none');
  assert.equal(res.nextState.accountStatus, 'ACTIVE');
});
````

#### File: `src/lib/beginnerGuide.test.ts`

````ts
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BEGINNER_GUIDE_TOPICS,
  filterBeginnerGuideTopics,
  renderBeginnerGuideHtml,
  renderBeginnerGuideMarkdown,
} from './beginnerGuide.ts';
import {
  buildBeginnerGuidePdfDoc,
  buildFinalReportPdfDoc,
  toPdfSafeText,
} from './pdfExport.ts';

test('beginner guide covers core AI, RAG, API keys, parameters, and safety concepts', () => {
  assert.ok(BEGINNER_GUIDE_TOPICS.length >= 20);

  const requiredKeywords = [
    'rag',
    'api key',
    'temperature',
    'maxtokens',
    'stt',
    'tts',
    'mel-spectrogram',
    'barge-in',
    'historywindowturns',
    'two-step',
    'drive.file',
  ];

  const fullText = BEGINNER_GUIDE_TOPICS.map(
    (t) =>
      `${t.term} ${t.plainDefinition} ${t.analogy} ${t.howAppUsesIt} ${t.example} ${(t.parameters || [])
        .map((p) => `${p.name} ${p.rangeAndDefault} ${p.whatItDoes}`)
        .join(' ')}`,
  )
    .join(' ')
    .toLowerCase();

  for (const kw of requiredKeywords) {
    assert.ok(fullText.includes(kw), `Expected beginner guide to cover "${kw}"`);
  }

  for (const topic of BEGINNER_GUIDE_TOPICS) {
    assert.ok(topic.plainDefinition.length > 40);
    assert.ok(topic.analogy.length > 25);
    assert.ok(topic.howAppUsesIt.length > 35);
    assert.ok(topic.example.length > 25);
  }
});

test('filterBeginnerGuideTopics filters by query and category', () => {
  const ragMatches = filterBeginnerGuideTopics('RAG', 'All');
  assert.ok(ragMatches.length >= 1);
  assert.ok(ragMatches.some((t) => t.id === 'rag-retrieval-augmented-generation'));

  const tempMatches = filterBeginnerGuideTopics('temperature', 'LLM Brain & Prompts');
  assert.equal(tempMatches.length, 1);
  assert.equal(tempMatches[0].id, 'temperature-parameter');

  const none = filterBeginnerGuideTopics('xyznonexistentterm123', 'All');
  assert.equal(none.length, 0);
});

test('toPdfSafeText normalizes Indian Rupee symbols and Unicode punctuation cleanly', () => {
  const cleaned = toPdfSafeText('“Rs. 45,000” — ₹45,000 → 1930 · 2× faster');
  assert.ok(!cleaned.includes('₹'));
  assert.ok(!cleaned.includes('→'));
  assert.ok(!cleaned.includes('—'));
  assert.ok(cleaned.includes('Rs. 45,000'));
  assert.ok(cleaned.includes('->'));
});

test('buildBeginnerGuidePdfDoc and buildFinalReportPdfDoc generate valid multi-page PDFs', () => {
  const guidePdf = buildBeginnerGuidePdfDoc();
  const guideBytes = new Uint8Array(guidePdf.output('arraybuffer'));
  const guideHeader = new TextDecoder().decode(guideBytes.slice(0, 5));
  assert.equal(guideHeader, '%PDF-');
  assert.ok(guideBytes.byteLength > 10000);
  assert.ok(guidePdf.getNumberOfPages() >= 5);

  const reportPdf = buildFinalReportPdfDoc();
  const reportBytes = new Uint8Array(reportPdf.output('arraybuffer'));
  const reportHeader = new TextDecoder().decode(reportBytes.slice(0, 5));
  assert.equal(reportHeader, '%PDF-');
  assert.ok(reportBytes.byteLength > 8000);
  assert.ok(reportPdf.getNumberOfPages() >= 3);

  assert.ok(renderBeginnerGuideMarkdown().includes('Retrieval-Augmented Generation'));
  assert.ok(renderBeginnerGuideHtml().includes('API Keys'));
});
````

#### File: `src/lib/fraudWorkflow.test.ts`

````ts
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assessFraudIntent,
  buildIncidentBrief,
  getDeterministicGuidance,
  INDIAN_BANKS_AND_APPS,
} from './fraudWorkflow';

test('assessFraudIntent detects Hindi, Hinglish, and English fraud scenarios accurately', () => {
  assert.deepEqual(
    assessFraudIntent('Mere account se paise chale gaye UPI se, block karo').category,
    'unauthorized_upi',
  );
  assert.equal(
    assessFraudIntent('Mere account se anjaan UPI debit ho gaya, kya karoon?').category,
    'unauthorized_upi',
  );
  assert.equal(
    assessFraudIntent('Someone asked me to install AnyDesk for KYC').category,
    'remote_access_scam',
  );
  assert.equal(
    assessFraudIntent('CBI officer on video call saying digital arrest').category,
    'digital_arrest',
  );
  assert.equal(
    assessFraudIntent('He sent a QR code to receive money on OLX').category,
    'qr_collect_scam',
  );
  assert.equal(assessFraudIntent('What is the weather in Jaipur today?').isFraud, false);
});

test('getDeterministicGuidance includes 1930, cybercrime.gov.in, and honest capability disclosure', () => {
  const guidance = getDeterministicGuidance('unauthorized_upi', 'en-IN');
  assert.ok(guidance.immediateSteps.some((s) => s.includes('1930')));
  assert.ok(guidance.officialChannels.some((c) => c.value === '1930'));
  assert.ok(guidance.officialChannels.some((c) => c.value === 'cybercrime.gov.in'));
  assert.ok(guidance.whatWeCannotDo.includes('cannot freeze'));
});

test('buildIncidentBrief never invents fake ticket IDs or balances', () => {
  const brief = buildIncidentBrief({
    category: 'unauthorized_upi',
    institutionName: 'SBI',
    approximateAmount: '₹12,000',
    incidentTime: '10 minutes ago',
    utrOrRef: '',
    screenShareUsed: false,
    sharedCredential: false,
  });
  assert.ok(brief.includes('SBI'));
  assert.ok(brief.includes('₹12,000'));
  assert.ok(brief.includes('1930'));
  assert.ok(!/SV-\d{4}-\d+/i.test(brief));
});

test('INDIAN_BANKS_AND_APPS contains verified real Indian banks and UPI entry', () => {
  assert.ok(INDIAN_BANKS_AND_APPS.some((b) => b.id === 'sbi' && b.tollFree.includes('1800')));
  assert.ok(INDIAN_BANKS_AND_APPS.some((b) => b.id === 'hdfc'));
  assert.ok(INDIAN_BANKS_AND_APPS.some((b) => b.id === 'upi_apps'));
});
````

#### File: `src/lib/projectReport.test.ts`

````ts
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PROJECT_REPORT_META,
  PROJECT_REPORT_SECTIONS,
  renderFinalReportHtml,
  renderFinalReportMarkdown,
} from './projectReport';
import {transitionVoiceState} from './voiceStateMachine';

const EXPECTED_SECTIONS = [
  'Introduction',
  'Literature Review',
  'Components and Tools Used',
  'System Design and Architecture',
  'Methodology and Working Principle',
  'Implementation and Experimental Setup',
  'Results and Observations',
  'Applications and Future Scope',
  'References',
];

test('projectReport contains all 9 required sections in exact order', () => {
  assert.equal(PROJECT_REPORT_SECTIONS.length, 9);
  const titles = PROJECT_REPORT_SECTIONS.map((s) => s.title);
  assert.deepEqual(titles, EXPECTED_SECTIONS);
  for (const s of PROJECT_REPORT_SECTIONS) {
    assert.ok(s.paragraphs.length > 0, `Section ${s.title} must have paragraphs`);
  }
});

test('renderFinalReportMarkdown and renderFinalReportHtml include metadata and sections', () => {
  const md = renderFinalReportMarkdown();
  const html = renderFinalReportHtml();

  assert.ok(md.includes(PROJECT_REPORT_META.title));
  assert.ok(html.includes(PROJECT_REPORT_META.title));
  assert.ok(html.startsWith('<!DOCTYPE html>'));

  for (const title of EXPECTED_SECTIONS) {
    assert.ok(md.includes(title), `Markdown missing ${title}`);
    assert.ok(html.includes(title), `HTML missing ${title}`);
  }
});

test('voiceStateMachine cleanly exits thinking state on FIRST_AUDIO_BYTE or PLAYBACK_COMPLETE', () => {
  assert.equal(transitionVoiceState('thinking', 'FIRST_AUDIO_BYTE'), 'speaking');
  assert.equal(transitionVoiceState('thinking', 'PLAYBACK_COMPLETE'), 'idle');
  assert.equal(transitionVoiceState('speaking', 'PLAYBACK_COMPLETE'), 'idle');
});
````

#### File: `src/lib/ragAndMemory.test.ts`

````ts
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildMemoryContextString,
  extractUserFactsFromTurn,
  get_history_window,
  show_conversation,
  summarizeOverflowTurns,
} from './memoryStore';
import {
  buildRagDocument,
  chunkDocumentText,
  createSeedRagDocumentsSync,
  searchAndRerankRag,
} from './ragEngine';
import type {ChatMessage, ReferenceNote} from '../types';

test('Chunking and hybrid RAG retrieval return relevant RBI/1930 citations', async () => {
  const chunks = chunkDocumentText(
    'Sentence one explains 1930 helpline reporting in India. '.repeat(12),
    180,
    40,
  );
  assert.ok(chunks.length >= 2);

  const customDoc = await buildRagDocument({
    id: 'test-doc',
    title: 'UPI Freeze SOP',
    rawText: 'Dial 1930 within sixty minutes of unauthorized UPI debit and share the twelve-digit UTR.',
    sourceType: 'paste',
    category: 'SOP',
    chunkSize: 200,
    overlap: 30,
  });

  const allDocs = [customDoc, ...createSeedRagDocumentsSync()];
  const hits = await searchAndRerankRag('How to report unauthorized UPI debit on 1930 with UTR?', allDocs, 3);
  assert.ok(hits.length >= 1);
  assert.ok(hits[0].combinedScore > 0.2);
});

test('4-Tier Memory handles sliding window, overflow summary, fact extraction, and notes', () => {
  const convo: ChatMessage[] = Array.from({length: 10}, (_, i) => ({
    id: `m-${i}`,
    role: i % 2 === 0 ? 'user' : 'assistant',
    text: i === 0 ? 'My name is Raghav and I live in Gwalior using SBI.' : `Turn message ${i}`,
    timestamp: Date.now() + i,
    latencyMs: i % 2 === 1 ? 420 : undefined,
  }));

  const win = get_history_window(convo, 3, true);
  assert.equal(win.turnCount, 5);
  assert.equal(win.windowMessages.length, 6);
  assert.equal(win.overflowMessages.length, 4);
  assert.equal(win.messagesInPromptCount, 7);

  const summary = summarizeOverflowTurns(win.overflowMessages);
  assert.ok(summary.includes('Raghav'));

  const facts = extractUserFactsFromTurn('My name is Aarav and I live in Pune with HDFC Bank.', []);
  assert.ok(facts.some((f) => f.key === 'Caller Name' && f.value === 'Aarav'));
  assert.ok(facts.some((f) => f.key === 'City' && f.value === 'Pune'));
  assert.ok(facts.some((f) => f.key === 'Primary Bank or App' && f.value === 'HDFC'));

  const notes: ReferenceNote[] = [
    {id: 'n1', title: 'Rule', content: 'Never share OTP.', pinned: true, updatedAt: 1},
  ];
  const ctx = buildMemoryContextString({summary, facts, notes});
  assert.ok(ctx.includes('Known user facts'));
  assert.ok(ctx.includes('Pinned reference notes'));

  const transcript = show_conversation(convo, 3, true);
  assert.ok(transcript.includes('(outside window)'));
});
````

#### File: `src/lib/textNormaliser.test.ts`

````ts
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  _abbr,
  _acro,
  _date,
  _money,
  _time,
  int_to_words,
  normalise,
  ordinal_word,
  text_to_phonemes,
  year_to_words,
} from './textNormaliser';
import {voice_analysis} from './voiceUtils';

test('Session 3 canonical normalise() and G2P output match course test case', () => {
  const raw = 'Order #42 cost $9.99 on 12/3/2025. Dr. Smith from NASA called at 5pm.';
  const norm = normalise(raw);
  assert.equal(
    norm,
    'Order number forty two cost nine dollars and ninety nine cents on December third twenty twenty five. Doctor Smith from NASA called at five P-M.',
  );

  const g2p = text_to_phonemes(norm);
  const nasa = g2p.find((row) => row.word === 'NASA');
  assert.ok(nasa, 'Expected NASA token in G2P table');
  assert.equal(nasa.source, 'heuristic');
  assert.equal(nasa.phonemes, 'N AE S AE');

  const dictHit = g2p.find((row) => row.word === 'Order');
  assert.equal(dictHit?.source, 'dict');
  assert.equal(dictHit?.phonemes, 'AO R D ER');
});

test('Indian currency & helpline normaliser helpers work cleanly', () => {
  assert.equal(int_to_words(45000), 'forty five thousand');
  assert.equal(year_to_words(2026), 'twenty twenty six');
  assert.equal(ordinal_word(21), 'twenty first');
  assert.equal(_date('12/3/2025', '12', '3', '2025'), 'December third twenty twenty five');
  assert.equal(_money('₹45,000', '₹', '45,000'), 'forty five thousand rupees');
  assert.equal(_time('5:00pm', '5', '00', 'p'), "five o'clock PM");
  assert.equal(_abbr('Dr.'), 'Doctor');
  assert.equal(_acro('UPI'), 'U-P-I');
  assert.equal(_acro('NASA'), 'NASA');
});

test('Session 4 voice_analysis() flags markdown, lists, parentheses, and excess length', () => {
  const clean = voice_analysis('Call 1930 right away and keep your transaction number handy.');
  assert.equal(clean.voiceFriendly, true);
  assert.equal(clean.issues.length, 0);

  const noisy = voice_analysis(
    '1. **Check** your bank\n2. Call (1930) ' + 'word '.repeat(60),
  );
  assert.equal(noisy.voiceFriendly, false);
  assert.equal(noisy.hasMarkdown, true);
  assert.equal(noisy.hasLists, true);
  assert.equal(noisy.hasParentheses, true);
  assert.ok(noisy.issues.length >= 3);
});
````

#### File: `src/lib/voiceUtils.test.ts`

````ts
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeVoiceFriendliness,
  buildContextWindow,
  computeRmsEnergy,
  detectSensitiveInput,
  normalizeIndianSpeechText,
  shouldTriggerVoiceBargeIn,
  splitForSpeechChunks,
  stripMarkdownForTTS,
} from './voiceUtils';
import type {ChatMessage} from '../types';

test('detectSensitiveInput redacts OTP, UPI PIN, CVV, and card numbers while leaving 1930 intact', () => {
  const otpCheck = detectSensitiveInput('Caller asked and my OTP is 482910');
  assert.equal(otpCheck.hasSensitive, true);
  assert.ok(otpCheck.types.includes('OTP'));
  assert.ok(!otpCheck.redactedText.includes('482910'));

  const pinCheck = detectSensitiveInput('Maine galti se UPI PIN 2580 daal diya');
  assert.equal(pinCheck.hasSensitive, true);
  assert.ok(pinCheck.types.includes('UPI/ATM PIN'));
  assert.ok(!pinCheck.redactedText.includes('2580'));

  const safeCheck = detectSensitiveInput('How do I call 1930 for a 45000 rupee UPI scam?');
  assert.equal(safeCheck.hasSensitive, false);
  assert.equal(safeCheck.redactedText, 'How do I call 1930 for a 45000 rupee UPI scam?');
});

test('stripMarkdownForTTS and normalizeIndianSpeechText prepare clean spoken output', () => {
  const raw = '**Call 1930** immediately! Check `UPI` for ₹45,000 at https://cybercrime.gov.in/test';
  const stripped = stripMarkdownForTTS(raw);
  assert.ok(!stripped.includes('**'));
  assert.ok(!stripped.includes('`'));
  assert.ok(!stripped.includes('https://'));

  const spoken = normalizeIndianSpeechText(raw);
  assert.ok(spoken.includes('1 9 3 0'));
  assert.ok(spoken.includes('U P I'));
  assert.ok(spoken.includes('45,000 rupees'));
});

test('splitForSpeechChunks keeps chunks under maxLength on sentence boundaries', () => {
  const text =
    'Please stay calm. First call 1930 right away to report the transaction. Next open your bank app and block your UPI channel immediately. Never share any OTP or PIN with anyone on call.';
  const chunks = splitForSpeechChunks(text, 90);
  assert.ok(chunks.length >= 2);
  for (const chunk of chunks) {
    assert.ok(chunk.length <= 90, `Chunk exceeded 90 chars: ${chunk}`);
  }
});

test('analyzeVoiceFriendliness flags markdown and bullet lists', () => {
  const bad = '1. **Step one**\n2. *Step two*';
  const good = 'Stay calm and call 1930 right away. Then call your bank official helpline.';
  assert.equal(analyzeVoiceFriendliness(bad).voiceFriendly, false);
  assert.equal(analyzeVoiceFriendliness(good).voiceFriendly, true);
});

test('buildContextWindow limits messages to last N turn pairs and skips error messages', () => {
  const messages: ChatMessage[] = [];
  for (let i = 1; i <= 6; i++) {
    messages.push({id: `u${i}`, role: 'user', text: `User ${i}`, timestamp: i});
    messages.push({id: `a${i}`, role: 'assistant', text: `Assistant ${i}`, timestamp: i});
  }
  messages.push({id: 'err', role: 'assistant', text: 'Failed', timestamp: 99, error: true});

  const win = buildContextWindow(messages, 4);
  assert.equal(win.length, 8);
  assert.equal(win[0].content, 'User 3');
  assert.equal(win[7].content, 'Assistant 6');
});

test('computeRmsEnergy and shouldTriggerVoiceBargeIn enforce warmup and sustained speech hits', () => {
  const silent = new Uint8Array([128, 128, 128, 128]);
  assert.equal(computeRmsEnergy(silent), 0);

  const loud = new Uint8Array([170, 86, 170, 86]);
  const rms = computeRmsEnergy(loud);
  assert.ok(rms > 0.25);

  const duringWarmup = shouldTriggerVoiceBargeIn(rms, 150, 0);
  assert.equal(duringWarmup.triggered, false);
  assert.equal(duringWarmup.nextHits, 0);

  const hit1 = shouldTriggerVoiceBargeIn(rms, 500, 0);
  const hit2 = shouldTriggerVoiceBargeIn(rms, 560, hit1.nextHits);
  const hit3 = shouldTriggerVoiceBargeIn(rms, 620, hit2.nextHits);
  assert.equal(hit1.triggered, false);
  assert.equal(hit2.triggered, false);
  assert.equal(hit3.triggered, true);
});
````


---

### 8. Companion Python Voice Lab (`python_voice_lab/*`)

#### File: `python_voice_lab/README.md`

````markdown
# SurakshaVoice Python Voice Lab (`python_voice_lab`)

Modular Python companion modules matching the 17 project requirements:

- `text_normaliser.py`: `normalise()`, `int_to_words()`, `year_to_words()`, `ordinal_word()`, `_date()`, `_money()`, `_time()`, `_abbr()`, `_acro()`, `text_to_phonemes()`, `heuristic_g2p()`
- `stt_whisper.py`: `record()`, `_patched_av_open_factory()`, `WhisperSTT` (`WhisperModel.transcribe(..., beam_size=5, vad_filter=True)`), `resample_and_preprocess()`, `wav2vec2_finetune_recipe()`
- `tts_engines.py`: `call_gtts()`, `call_openai_tts()`, `call_elevenlabs_tts()`, `call_piper_tts()`, `call_coqui_xtts()` (speaker-consent check)
- `audio_dsp.py`: `compute_librosa_mel_spectrogram()` (`n_fft=1024, hop_length=256, n_mels=80, power_to_db`), `generate_synthetic_speech()`, `analyze_pcm_metrics()`
- `llm_brain.py`: `llm()`, `call_llm()`, consolidated `call_llm_with_retry()`, `word_count()`, `has_markdown()`, `has_lists()`, `voice_analysis()`, `ConversationMemorySession`
- `tools_and_rag.py`: safe AST `calculator()`, live `get_weather()`, `ToolRegistry`, RAG chunker & cosine vector retrieval
- `test_suite.py`: Offline `unittest` verification (`python3 -m unittest python_voice_lab/test_suite.py`)
````

#### File: `python_voice_lab/audio_dsp.py`

````python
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
````

#### File: `python_voice_lab/llm_brain.py`

````python
"""
Modular LLM Brain, Voice-Quality Linter, Consolidated Retry Helper & Sliding Window Memory
Implements:
  - llm(transcript, system_prompt=None)
  - call_llm(system_prompt, user_text, temperature=0.3, max_tokens=300, messages=None)
  - call_llm_with_retry(...) consolidating resilient/safe/backoff retries
  - word_count(), has_markdown(), has_lists(), voice_analysis()
  - get_history_window(), chat(), show_conversation(), clear_history()
"""

import os
import re
import time
from typing import Callable, Dict, List, Optional, Tuple


DEFAULT_VOICE_PROMPT = (
    "You are SurakshaVoice, a friendly voice assistant for Indian users. "
    "Keep replies concise (1-2 spoken sentences) because they will be read aloud. "
    "Never use lists, markdown, hashtags, or parentheses."
)

PROMPT_A_GENERIC = "You are a helpful AI assistant."
PROMPT_B_VOICE = (
    "You are Mira, the voice concierge. Speak in 1-2 brief sentences. "
    "Be warm and direct. Never use lists, markdown, or parentheses."
)

TRANSIENT_CODES = ("503", "UNAVAILABLE", "429", "RESOURCE_EXHAUSTED", "500", "502", "504")


def word_count(text: str) -> int:
    if not text:
        return 0
    return len(re.findall(r"\b\w+(?:[-']\w+)*\b", text))


def has_markdown(text: str) -> bool:
    if not text:
        return False
    patterns = [
        r"```",
        r"(?m)^\s{0,3}#{1,6}\s+",
        r"\*\*.*?\*\*|__.*?__",
        r"(?<!\w)\*[^*\n]+\*(?!\w)|(?<!\w)_[^_\n]+_(?!\w)",
        r"\[[^\]]+\]\([^)]+\)",
    ]
    return any(re.search(p, text) for p in patterns)


def has_lists(text: str) -> bool:
    if not text:
        return False
    return bool(re.search(r"(?m)^\s*(?:[-*+]|\d+\.)\s+", text))


def voice_analysis(text: str) -> str:
    wc = word_count(text)
    md_flag = has_markdown(text)
    list_flag = has_lists(text)
    paren_flag = "(" in text or ")" in text
    issues: List[str] = []
    if wc > 40:
        issues.append(f"Too long ({wc} words). Voice replies should be under 30-40 words.")
    if md_flag:
        issues.append("Contains markdown characters (*, _, #). TTS will read these aloud.")
    if list_flag:
        issues.append("Contains list formatting. TTS will read bullet markers aloud.")
    if paren_flag:
        issues.append("Contains parentheses.")
    if not issues:
        return f"Voice-friendly ({wc} words, no markdown, no lists)"
    return " | ".join(issues)


def call_llm(
    system_prompt: str,
    user_text: str,
    temperature: float = 0.3,
    max_tokens: int = 300,
    messages: Optional[List[Dict[str, str]]] = None,
    provider: str = "gemini",
    model: Optional[str] = None,
) -> Tuple[str, int]:
    """Unified single-turn / multi-turn LLM call across Gemini and OpenAI GPT-4o-mini."""
    start = time.perf_counter()

    if provider == "openai":
        from openai import OpenAI  # type: ignore

        client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY", "").strip())
        msg_list: List[Dict[str, str]] = [{"role": "system", "content": system_prompt}]
        if messages:
            msg_list.extend({"role": m["role"], "content": m["content"]} for m in messages)
        else:
            msg_list.append({"role": "user", "content": user_text})
        resp = client.chat.completions.create(
            model=model or "gpt-4o-mini",
            messages=msg_list,
            temperature=temperature,
            max_tokens=max_tokens,
        )
        reply = (resp.choices[0].message.content or "").strip()
    elif provider == "gemini":
        from google import genai  # type: ignore

        client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY", "").strip())
        target_model = model or "gemini-3.5-flash-lite"
        if messages:
            input_data = [
                {
                    "role": "model" if m["role"] == "assistant" else "user",
                    "parts": [{"text": m["content"]}],
                }
                for m in messages
            ]
        else:
            input_data = user_text
        resp = client.models.generate_content(
            model=target_model,
            contents=input_data,
            config={
                "system_instruction": system_prompt,
                "max_output_tokens": max_tokens,
                "temperature": temperature,
            },
        )
        reply = (resp.text or "").strip()
    else:
        raise ValueError(f"Unsupported provider: {provider}")

    latency_ms = round((time.perf_counter() - start) * 1000)
    return reply, latency_ms


def call_llm_with_retry(
    system_prompt: str,
    user_text: str,
    temperature: float = 0.3,
    max_tokens: int = 300,
    messages: Optional[List[Dict[str, str]]] = None,
    provider: str = "gemini",
    max_retries: int = 3,
    delay_sec: float = 0.0,
    call_fn: Optional[Callable[..., Tuple[str, int]]] = None,
) -> Tuple[str, int]:
    """Consolidated exponential-backoff retry mechanism for transient 429/5xx LLM errors."""
    if delay_sec > 0:
        time.sleep(delay_sec)
    invoker = call_fn or call_llm
    for attempt in range(max_retries + 1):
        try:
            return invoker(
                system_prompt,
                user_text,
                temperature=temperature,
                max_tokens=max_tokens,
                messages=messages,
                provider=provider,
            )
        except Exception as exc:
            msg = str(exc)
            is_transient = any(code in msg for code in TRANSIENT_CODES)
            if is_transient and attempt < max_retries:
                time.sleep(2 ** attempt)
                continue
            raise
    raise RuntimeError("Unreachable retry state")


def llm(transcript: str, system_prompt: Optional[str] = None, provider: str = "gemini") -> str:
    """Single-turn convenience helper: transcript -> spoken reply."""
    reply, _ = call_llm_with_retry(system_prompt or DEFAULT_VOICE_PROMPT, transcript, provider=provider)
    return reply


class ConversationMemorySession:
    """4-tier sliding-window conversation manager matching Session 4 Labs."""

    def __init__(self, system_prompt: str = DEFAULT_VOICE_PROMPT, window_size: int = 4, history_enabled: bool = True):
        self.system_prompt = system_prompt
        self.window_size = window_size
        self.history_enabled = history_enabled
        self.conversation: List[Dict[str, object]] = []

    def get_history_window(self) -> List[Dict[str, str]]:
        if not self.history_enabled:
            return []
        max_msgs = self.window_size * 2
        sliced = self.conversation[-max_msgs:] if len(self.conversation) > max_msgs else list(self.conversation)
        return [{"role": str(m["role"]), "content": str(m["content"])} for m in sliced]

    def chat(
        self,
        user_text: str,
        provider: str = "gemini",
        call_fn: Optional[Callable[..., Tuple[str, int]]] = None,
    ) -> Tuple[str, int]:
        window = self.get_history_window()
        msgs = window + [{"role": "user", "content": user_text}]
        reply, ms = call_llm_with_retry(
            self.system_prompt,
            user_text,
            temperature=0.3,
            messages=msgs,
            provider=provider,
            call_fn=call_fn,
        )
        self.conversation.append({"role": "user", "content": user_text})
        self.conversation.append({"role": "assistant", "content": reply, "latency_ms": ms})
        return reply, ms

    def show_conversation(self) -> str:
        window = self.get_history_window()
        start_idx = len(self.conversation) - len(window)
        turn = len(self.conversation) // 2
        lines = [
            f"Turn {turn} | History: {'ON' if self.history_enabled else 'OFF'} | "
            f"Window: {self.window_size} turns | Messages in prompt: {len(window) + 1} (incl. system)",
            "---",
        ]
        for i, m in enumerate(self.conversation):
            tag = "" if i >= start_idx else " (outside window)"
            role_label = "You" if m["role"] == "user" else "Agent"
            lat = f" ({m.get('latency_ms', '?')} ms)" if m["role"] == "assistant" else ""
            lines.append(f"{role_label}: {m['content']}{lat}{tag}")
        return "\n".join(lines)

    def clear_history(self) -> None:
        self.conversation = []
````

#### File: `python_voice_lab/requirements.txt`

````text
google-genai>=1.0.0
openai>=1.40.0
faster-whisper>=1.0.3
av>=12.0.0
gTTS>=2.5.1
librosa>=0.10.2
soundfile>=0.12.1
sounddevice>=0.5.0
numpy>=1.26.0
matplotlib>=3.9.0
transformers>=4.44.0
torch>=2.3.0
TTS>=0.22.0
````

#### File: `python_voice_lab/stt_whisper.py`

````python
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
````

#### File: `python_voice_lab/test_suite.py`

````python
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
````

#### File: `python_voice_lab/text_normaliser.py`

````python
"""
Stage 1 & 2 TTS Pipeline: Text Normalisation + Grapheme-to-Phoneme (G2P)
Implements:
  normalise(raw), int_to_words(), year_to_words(), ordinal_word(),
  _date(), _money(), _time(), _abbr(), _acro(),
  text_to_phonemes(), heuristic_g2p()
"""

import re
from typing import List, Tuple

ONES = [
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
    "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
    "seventeen", "eighteen", "nineteen",
]
TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]
MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
]
ORDINALS = {
    1: "first", 2: "second", 3: "third", 4: "fourth", 5: "fifth", 6: "sixth",
    7: "seventh", 8: "eighth", 9: "ninth", 10: "tenth", 11: "eleventh",
    12: "twelfth", 13: "thirteenth", 14: "fourteenth", 15: "fifteenth",
    16: "sixteenth", 17: "seventeenth", 18: "eighteenth", 19: "nineteenth",
    20: "twentieth", 21: "twenty first", 22: "twenty second", 23: "twenty third",
    30: "thirtieth", 31: "thirty first",
}
ABBREVIATIONS = {
    "dr.": "Doctor", "dr": "Doctor", "mr.": "Mister", "mr": "Mister",
    "mrs.": "Misses", "mrs": "Misses", "ms.": "Miss", "ms": "Miss",
    "prof.": "Professor", "prof": "Professor", "st.": "Saint",
    "ave.": "Avenue", "ave": "Avenue", "blvd.": "Boulevard", "blvd": "Boulevard",
    "approx.": "approximately", "etc.": "et cetera", "vs.": "versus", "vs": "versus",
    "e.g.": "for example", "i.e.": "that is",
}
SPOKEN_ACRONYMS = {"NASA", "NATO", "UNESCO", "SCUBA", "RADAR", "LASER", "SONAR"}

PHONEME_DICT = {
    "a": "AH", "an": "AE N", "the": "DH AH", "i": "AY", "you": "Y UW",
    "he": "HH IY", "she": "SH IY", "it": "IH T", "we": "W IY", "they": "DH EY",
    "and": "AE N D", "or": "AO R", "of": "AH V", "in": "IH N", "on": "AA N",
    "at": "AE T", "to": "T UW", "from": "F R AH M", "with": "W IH DH", "for": "F AO R",
    "is": "IH Z", "are": "AA R", "was": "W AA Z", "were": "W ER", "be": "B IY",
    "have": "HH AE V", "has": "HH AE Z", "had": "HH AE D", "do": "D UW",
    "hello": "HH AH L OW", "hi": "HH AY", "thanks": "TH AE NG K S", "please": "P L IY Z",
    "world": "W ER L D", "time": "T AY M", "day": "D EY", "year": "Y IH R",
    "voice": "V OY S", "agent": "EY JH AH N T", "speech": "S P IY CH", "sound": "S AW N D",
    "model": "M AA D AH L", "machine": "M AH SH IY N", "learning": "L ER N IH NG",
    "deep": "D IY P", "neural": "N UH R AH L", "network": "N EH T W ER K",
    "doctor": "D AA K T ER", "mister": "M IH S T ER", "miss": "M IH S",
    "misses": "M IH S IH Z", "professor": "P R AH F EH S ER",
    "dollar": "D AA L ER", "dollars": "D AA L ER Z", "cent": "S EH N T",
    "cents": "S EH N T S", "number": "N AH M B ER", "percent": "P ER S EH N T",
    "smith": "S M IH TH", "called": "K AO L D", "call": "K AO L", "cost": "K AO S T",
    "order": "AO R D ER", "forty": "F AO R T IY", "two": "T UW", "nine": "N AY N",
    "five": "F AY V", "ninety": "N AY N T IY", "december": "D IH S EH M B ER",
    "third": "TH ER D", "twenty": "T W EH N T IY", "thousand": "TH AW Z AH N D",
    "am": "AE M", "pm": "P IY EH M", "p-m": "P IY EH M",
}


def int_to_words(n: int) -> str:
    if n < 0:
        return f"minus {int_to_words(abs(n))}"
    if n < 20:
        return ONES[n]
    if n < 100:
        t, o = divmod(n, 10)
        return TENS[t] if o == 0 else f"{TENS[t]} {ONES[o]}"
    if n < 1000:
        h, r = divmod(n, 100)
        return f"{ONES[h]} hundred" if r == 0 else f"{ONES[h]} hundred {int_to_words(r)}"
    if n < 1_000_000:
        th, r = divmod(n, 1000)
        return f"{int_to_words(th)} thousand" if r == 0 else f"{int_to_words(th)} thousand {int_to_words(r)}"
    return str(n)


def year_to_words(n: int) -> str:
    if 1100 <= n < 2000:
        a, b = divmod(n, 100)
        if b == 0:
            return f"{int_to_words(a)} hundred"
        if b < 10:
            return f"{int_to_words(a)} oh {ONES[b]}"
        return f"{int_to_words(a)} {int_to_words(b)}"
    if 2000 <= n < 2100:
        b = n % 100
        if b == 0:
            return "two thousand"
        if b < 10:
            return f"two thousand {ONES[b]}"
        return f"twenty {int_to_words(b)}"
    return int_to_words(n)


def ordinal_word(n: int) -> str:
    if n in ORDINALS:
        return ORDINALS[n]
    if n < 100:
        t, o = divmod(n, 10)
        if o == 0:
            return TENS[t].replace("y", "ieth")
        return f"{TENS[t]} {ORDINALS.get(o, f'{int_to_words(o)}th')}"
    return f"{int_to_words(n)}th"


def _date(m: re.Match) -> str:
    mo, d, y = int(m.group(1)), int(m.group(2)), int(m.group(3))
    if not (1 <= mo <= 12 and 1 <= d <= 31):
        return m.group(0)
    return f"{MONTHS[mo - 1]} {ordinal_word(d)} {year_to_words(y)}"


def _money(m: re.Match) -> str:
    d = int(m.group(1))
    cents = m.group(2)
    r = f"{int_to_words(d)} dollar" + ("" if d == 1 else "s")
    if cents:
        c = int(cents.ljust(2, "0"))
        if c > 0:
            r += f" and {int_to_words(c)} cent" + ("" if c == 1 else "s")
    return r


def _time(m: re.Match) -> str:
    h = int(m.group(1))
    mm = m.group(2)
    ap = m.group(3).lower()
    r = int_to_words(h)
    if mm:
        mv = int(mm)
        r += " o'clock" if mv == 0 else f" {int_to_words(mv)}"
    return r + (" AM" if ap == "a" else " PM")


def _abbr(m: re.Match) -> str:
    w = m.group(0)
    return ABBREVIATIONS.get(w.lower(), w)


def _acro(m: re.Match) -> str:
    w = m.group(0)
    if w in SPOKEN_ACRONYMS:
        return w
    return "-".join(w)


def normalise(raw: str) -> str:
    out = raw
    out = re.sub(r"\b(\d{1,2})/(\d{1,2})/(\d{4})\b", _date, out)
    out = re.sub(r"\$(\d+)(?:\.(\d{1,2}))?", _money, out)
    out = re.sub(r"#(\d+)", lambda m: f"number {int_to_words(int(m.group(1)))}", out)
    out = re.sub(r"\b(\d{1,2})(?::(\d{2}))?\s*([ap])m\b", _time, out, flags=re.IGNORECASE)
    out = re.sub(r"\b(?:19|20)\d{2}\b", lambda m: year_to_words(int(m.group(0))), out)
    out = re.sub(r"\b[A-Za-z]+\.?", _abbr, out)
    out = re.sub(r"\b[A-Z]{2,5}\b", _acro, out)
    out = re.sub(r"\b\d{1,4}\b", lambda m: int_to_words(int(m.group(0))), out)
    return re.sub(r"\s+", " ", out).strip()


def heuristic_g2p(word: str) -> str:
    w = word.lower()
    out: List[str] = []
    i = 0
    digraphs = {
        "th": "TH", "sh": "SH", "ch": "CH", "ng": "NG", "ph": "F", "ck": "K",
        "qu": "K W", "wh": "W", "oo": "UW", "ee": "IY", "ea": "IY", "ai": "EY",
        "ay": "EY", "ou": "AW", "ow": "OW", "oi": "OY", "oy": "OY",
    }
    while i < len(w):
        three = w[i:i + 3]
        two = w[i:i + 2]
        if three == "tch":
            out.append("CH")
            i += 3
            continue
        if three == "ing":
            out.append("IH NG")
            i += 3
            continue
        if two in digraphs:
            out.append(digraphs[two])
            i += 2
            continue
        c = w[i]
        last = i == len(w) - 1
        m = {
            "a": "AE", "e": "EH", "i": "IH", "o": "AA", "u": "AH",
            "y": "IY" if last else "Y", "b": "B", "c": "K", "d": "D", "f": "F",
            "g": "G", "h": "HH", "j": "JH", "k": "K", "l": "L", "m": "M",
            "n": "N", "p": "P", "r": "R", "s": "S", "t": "T", "v": "V",
            "w": "W", "x": "K S", "z": "Z",
        }
        if c in m:
            out.append(m[c])
        i += 1
    if w.endswith("e") and len(w) > 2 and len(out) > 1 and out[-1] == "EH":
        out.pop()
    return " ".join(out)


def text_to_phonemes(text: str) -> List[Tuple[str, str, str]]:
    rows: List[Tuple[str, str, str]] = []
    for tok in re.split(r"(\s+|[.,!?;:()'\"])", text):
        if not tok or re.fullmatch(r"\s+|[.,!?;:()'\"]+", tok or ""):
            continue
        dict_key = re.sub(r"[^a-z'-]", "", tok.lower())
        key = re.sub(r"[^a-z']", "", tok.lower())
        if not key and not dict_key:
            continue
        if dict_key in PHONEME_DICT:
            rows.append((tok, PHONEME_DICT[dict_key], "dict"))
        elif key in PHONEME_DICT:
            rows.append((tok, PHONEME_DICT[key], "dict"))
        else:
            rows.append((tok, heuristic_g2p(key or dict_key), "heuristic"))
    return rows
````

#### File: `python_voice_lab/tools_and_rag.py`

````python
"""
Tool Calling Dispatch Loop & Pure-Python 10-Step RAG Pipeline
Implements:
  - calculator(expression) using AST parsing (no eval)
  - get_weather(city) via Open-Meteo API
  - ToolRegistry with argument validation, retries, and max-calls guard
  - RAG Chunker, Hash/Trigram Embeddings, Cosine Similarity, Hybrid Re-rank & Citations
"""

import ast
import json
import math
import operator
import re
import time
import urllib.parse
import urllib.request
from typing import Callable, Dict, List, Tuple


_SAFE_OPS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.Mod: operator.mod,
    ast.USub: operator.neg,
    ast.UAdd: operator.pos,
}


def calculator(expression: str) -> float:
    """Safely evaluate basic arithmetic expressions via Python AST."""
    tree = ast.parse(expression.strip(), mode="eval")

    def _eval(node: ast.AST) -> float:
        if isinstance(node, ast.Expression):
            return _eval(node.body)
        if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
            return float(node.value)
        if isinstance(node, ast.BinOp) and type(node.op) in _SAFE_OPS:
            return _SAFE_OPS[type(node.op)](_eval(node.left), _eval(node.right))
        if isinstance(node, ast.UnaryOp) and type(node.op) in _SAFE_OPS:
            return _SAFE_OPS[type(node.op)](_eval(node.operand))
        raise ValueError("Unsupported operation in calculator expression.")

    result = _eval(tree)
    return round(result, 6)


def get_weather(city: str) -> Dict[str, object]:
    """Fetch live weather for a city using Open-Meteo (no API key required)."""
    clean_city = city.strip()
    if not clean_city:
        raise ValueError("city must be non-empty.")
    geo_url = (
        "https://geocoding-api.open-meteo.com/v1/search?name="
        + urllib.parse.quote(clean_city)
        + "&count=1&language=en&format=json"
    )
    with urllib.request.urlopen(geo_url, timeout=6) as resp:
        geo = json.loads(resp.read().decode("utf-8"))
    results = geo.get("results") or []
    if not results:
        return {"status": "not_found", "city": clean_city}
    place = results[0]
    wx_url = (
        f"https://api.open-meteo.com/v1/forecast?latitude={place['latitude']}"
        f"&longitude={place['longitude']}&current=temperature_2m,relative_humidity_2m,wind_speed_10m"
    )
    with urllib.request.urlopen(wx_url, timeout=6) as resp:
        wx = json.loads(resp.read().decode("utf-8"))
    cur = wx.get("current") or {}
    return {
        "status": "ok",
        "city": place.get("name"),
        "temperature_c": cur.get("temperature_2m"),
        "humidity_pct": cur.get("relative_humidity_2m"),
        "wind_kmh": cur.get("wind_speed_10m"),
    }


class ToolRegistry:
    def __init__(self, max_calls_per_turn: int = 4):
        self.max_calls_per_turn = max_calls_per_turn
        self.handlers: Dict[str, Tuple[Callable[..., object], List[str]]] = {
            "calculator": (lambda expression: {"result": calculator(expression)}, ["expression"]),
            "get_weather": (lambda city: get_weather(city), ["city"]),
        }

    def execute_batch(self, calls: List[Tuple[str, Dict[str, object]]], max_retries: int = 1) -> List[Dict[str, object]]:
        traces: List[Dict[str, object]] = []
        for name, args in calls[: self.max_calls_per_turn]:
            t0 = time.perf_counter()
            if name not in self.handlers:
                traces.append({"name": name, "status": "error", "result": f"Unknown tool: {name}", "ms": 0})
                continue
            fn, req_keys = self.handlers[name]
            missing = [k for k in req_keys if not args.get(k)]
            if missing:
                traces.append({"name": name, "status": "error", "result": f"Missing args: {missing}", "ms": 0})
                continue
            last_err = None
            for _ in range(max_retries + 1):
                try:
                    out = fn(**args)
                    traces.append({
                        "name": name,
                        "status": "ok",
                        "result": out,
                        "ms": round((time.perf_counter() - t0) * 1000),
                    })
                    last_err = None
                    break
                except Exception as exc:
                    last_err = str(exc)
            if last_err:
                traces.append({
                    "name": name,
                    "status": "error",
                    "result": last_err,
                    "ms": round((time.perf_counter() - t0) * 1000),
                })
        return traces


def chunk_text(text: str, chunk_size: int = 320, overlap: int = 60) -> List[str]:
    clean = re.sub(r"\s+", " ", text).strip()
    if not clean:
        return []
    if len(clean) <= chunk_size:
        return [clean]
    chunks: List[str] = []
    start = 0
    while start < len(clean):
        end = min(len(clean), start + chunk_size)
        chunks.append(clean[start:end].strip())
        if end >= len(clean):
            break
        start = max(start + 1, end - overlap)
    return chunks


def local_embed(text: str, dim: int = 96) -> List[float]:
    vec = [0.0] * dim
    tokens = re.findall(r"[a-z0-9]+", text.lower())
    for tok in tokens:
        idx = sum(ord(ch) * (i + 1) for i, ch in enumerate(tok)) % dim
        vec[idx] += 1.0
    norm = math.sqrt(sum(v * v for v in vec))
    return [v / norm for v in vec] if norm > 0 else vec


def cosine_sim(a: List[float], b: List[float]) -> float:
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb) if na > 0 and nb > 0 else 0.0


def search_rag(query: str, chunks: List[Dict[str, object]], top_k: int = 3) -> List[Dict[str, object]]:
    q_vec = local_embed(query)
    q_terms = set(re.findall(r"[a-z0-9]{2,}", query.lower()))
    scored = []
    for ch in chunks:
        c_vec = ch.get("embedding") or local_embed(str(ch["text"]))
        vec_score = max(0.0, cosine_sim(q_vec, c_vec))
        hay = str(ch["text"]).lower()
        lex = sum(1 for t in q_terms if t in hay) / max(1, len(q_terms))
        combined = 0.65 * vec_score + 0.35 * lex
        scored.append({**ch, "score": round(combined, 4)})
    scored.sort(key=lambda item: float(item["score"]), reverse=True)
    return scored[:top_k]
````

#### File: `python_voice_lab/tts_engines.py`

````python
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
````

---

## PART E — Quick Verification Checklist (After Copying to New System)

1. Run `npm run lint` -> must exit with `0` errors (`tsc --noEmit`).
2. Run `npx --yes tsx --test src/lib/*.test.ts` -> all 28 unit tests must pass.
3. Run `npm run dev` -> open `http://localhost:3000` (mobile & desktop).
4. Check `GET /api/health` -> verify `geminiConfigured: true` and `gttsServerAvailable: true`.
5. Tap Voice Orb (or type `"Mere account se 45000 UPI fraud hua, block karo"`) -> verify live reply, **DemoBankCard** auto-expand (`Confirm Freeze` -> `FROZEN`), and **Call 1930** button.
