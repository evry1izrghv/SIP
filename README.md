# SurakshaVoice · Project v2

SurakshaVoice is a voice-first safety assistant for people in India. This version is based on the Google Drive `surakshavoice.zip` source and keeps its React/PWA interface, Hindi/Hinglish/Indian English support, fraud-response guidance, synthetic bank sandbox, and Engineering Studio.

## Safety boundary

- SurakshaVoice is an independent educational assistant, not a bank, RBI, NPCI, or government service.
- It has **no live bank, UPI, payment, law-enforcement, or complaint-system integration**. The bank panel uses synthetic sample data; confirming a demo freeze changes only the local simulation.
- It cannot freeze or unblock a real account, reverse a payment, recover money, or file an official complaint. For a suspected Indian cyber-fraud incident, contact **1930** and use the official portal at [cybercrime.gov.in](https://cybercrime.gov.in); contact your bank through a verified official channel.
- Never enter or share a real OTP, UPI PIN, ATM PIN, CVV, password, or full card number. The app masks common credential patterns before sending chat text to the server, but this is a safeguard—not a reason to submit secrets.

## Features

- React 19 + TypeScript + Vite progressive web app, optimized for mobile voice use.
- Browser speech recognition/synthesis and optional server-side Gemini, OpenAI, ElevenLabs, gTTS, Piper, and Coqui speech adapters.
- Deterministic fraud triage and an explicitly synthetic two-step bank demo.
- Local conversation history, structured memory, retrieval grounding, and offline-friendly safety resources.
- Engineering Studio: DSP/Mel analysis, voice state and tool panels, benchmarks/evaluation, report and beginner-guide exports, and optional Google Drive report upload.
- Express API for local development; the same API routes run as a Vercel serverless function.

## Requirements and local setup

- Node.js **22.12 or newer**, npm 10+ (including the Vercel project’s configured Node 26 runtime)
- A server-side provider key is optional for deterministic guidance and the sandbox; cloud LLM/STT/TTS features need the corresponding key.

```bash
npm ci
cp .env.example .env.local
# Add provider secrets to .env.local only when needed.
npm run dev
```

Open the address printed by the server (normally `http://localhost:3000`). `.env.local` is ignored by Git. Keep API keys server-side: **do not prefix them with `VITE_`** and never commit them.

## Checks

```bash
npm test
npm run typecheck
npm run build
```

## Vercel deployment

The repo includes `vercel.json` and `api/[...path].ts`. Vercel builds the Vite app into `dist` and deploys the API catch-all as a Node function; do not deploy this project as a static-only site. The function is configured with a 60-second maximum duration for AI and streaming requests.

1. Use Node 22.12+ and `npm ci` as the install command.
2. Use `npm run build` and `dist` as the output directory.
3. Add provider credentials (for example `GEMINI_API_KEY`) as Vercel **server-side** environment variables. Never put them in Vite/client variables.
4. Configure the Firebase/Google OAuth app and authorized domains before enabling the optional Drive upload feature. The Firebase web config in the repo is public client configuration, not a server secret; restrict its API key and OAuth origins in the Firebase/Google Cloud console.
5. Create a **Preview** deployment first. The production alias should only be promoted after the preview has been reviewed.

API endpoints have request-size limits, input bounds, server-side credential masking, response security headers, and best-effort in-memory rate limits. Serverless instances do not share that in-memory limiter; production deployments that expose paid AI keys should also enable Vercel Firewall or a shared rate-limiting service and monitor provider spend.

See [docs/DEPLOYMENT_AND_SAFETY.md](docs/DEPLOYMENT_AND_SAFETY.md) for the deployment and operational checklist.
