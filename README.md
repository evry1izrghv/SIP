# SurakshaVoice

SurakshaVoice is a mobile-first voice-first safety assistant for people in India. It helps users describe suspected digital-payment fraud in Hindi, Hinglish or Indian English, get deterministic safety guidance, and find official escalation routes. The app combines browser speech features, optional consent-gated AI, a clearly local synthetic-account simulation, and an educational Engineering Studio.

## Safety boundary

- SurakshaVoice is an independent educational assistant, not a bank, RBI, NPCI, or government service.
- It has **no live bank, UPI, payment, law-enforcement, or complaint-system integration**. The bank panel uses synthetic sample data; confirming a demo freeze changes only the local simulation.
- It cannot freeze or unblock a real account, reverse a payment, recover money, or file an official complaint. For a suspected Indian cyber-fraud incident, contact **1930** and use the official portal at [cybercrime.gov.in](https://cybercrime.gov.in); contact your bank through a verified official channel.
- Never enter or share a real OTP, UPI PIN, ATM PIN, CVV, password, or full card number. The app attempts to mask common credential patterns before sending chat text, but this is not exhaustive and is not a reason to submit secrets.
- Gemini and OpenAI chat use server-side API keys. The optional Puter.js provider sends the redacted chat text and selected context directly from the browser to Puter and its model provider, and is blocked until the user explicitly opts in under Settings. Puter sign-in, account terms, usage limits, and possible costs are separate from SurakshaVoice; review the in-app disclosure before enabling it.

## Features

- React 19 + TypeScript + Vite progressive web app, optimized for mobile voice use.
- Browser speech recognition/synthesis; Gemini/OpenAI server-side chat and speech adapters; and an optional, consent-gated browser-side Puter.js chat provider.
- Deterministic fraud triage and a local, synthetic account-freeze flow with explicit account selection and confirmation.
- Local conversation history, structured memory, retrieval grounding, and built-in India-specific banking/UPI FAQs. The assistant cannot access real accounts or execute bank actions.
- Engineering Studio: interactive RAG, DSP/Mel analysis, voice state and tool panels, benchmarks/evaluation, and architecture labs. The Final Report & Drive tab is not included in the app UI.
- Express API for local development; the same API routes run as a Vercel serverless function.

## Requirements and local setup

- Node.js **22.12 or newer**, npm 10+ (including the Vercel project’s configured Node 26 runtime)
- A server-side provider key is optional for deterministic guidance and the sandbox. Gemini/OpenAI server-side chat and cloud STT/TTS need their respective keys; Puter chat does not use a Gemini/OpenAI key but requires explicit consent and may request Puter authorization.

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
3. Add provider credentials (for example `GEMINI_API_KEY`) as Vercel **server-side** environment variables. Never put them in Vite/client variables. Puter chat is a separate client-side opt-in and does not require exposing a provider API key.
4. Create a **Preview** deployment first. The production alias should only be promoted after the preview has been reviewed.

API endpoints have request-size limits, input bounds, server-side credential masking, response security headers, and best-effort in-memory rate limits. Serverless instances do not share that in-memory limiter; production deployments that expose paid AI keys should also enable Vercel Firewall or a shared rate-limiting service and monitor provider spend.

See [docs/DEPLOYMENT_AND_SAFETY.md](docs/DEPLOYMENT_AND_SAFETY.md) for the deployment and operational checklist.
