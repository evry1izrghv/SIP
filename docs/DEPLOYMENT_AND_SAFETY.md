# Deployment and safety notes

## Runtime layout

- `src/` is the client-only React/PWA application.
- `server/apiApp.ts` owns the API handlers shared by local development and Vercel.
- `server.ts` mounts that API with Vite middleware locally; `api/[...path].ts` adapts the same Express app to Vercel Functions.
- `vercel.json` builds the client into `dist` and configures the API function. Keep the function route and `maxDuration` aligned with the provider timeouts.
- The downloadable A-to-Z blueprint is served from `public/assets/`; it is a static product document, not a runtime dependency of the API.

## Required preview checks

1. `npm ci`
2. `npm test`
3. `npm run typecheck`
4. `npm run build`
5. Start `npm run dev` and verify `/`, `/api/health`, `/api/tools`, the demo confirm/cancel flow, and the Studio exports. For chat, test a server-key provider when configured or select Puter.js and explicitly accept its data-sharing notice first.
6. Deploy a Vercel Preview and verify `/`, deep-link refresh, `/api/health`, `/api/tools`, `/api/chat/stream`, `/api/transcribe` size handling, and the static blueprint download. Do not promote a preview as part of routine validation.

## Secrets and integrations

- Gemini and OpenAI provider secrets belong only in the Vercel server environment or a local ignored `.env.local` file. Never use `VITE_` prefixes for provider keys.
- Optional Puter.js chat runs from the browser and does not use a Gemini/OpenAI key. It is blocked until a user opts in under Settings; the notice covers current chat text/transcripts, selected history, custom prompt, and included memory/RAG/demo context sent to Puter and its model provider. Speech-to-text remains a separate provider. If tools are enabled, tool arguments go to this app’s same-origin tools endpoint; weather lookups may pass a city name to Open-Meteo.
- The app’s Firebase web configuration is intentionally public client configuration. Restrict its Google API key by allowed referrers/APIs, and configure Firebase Authentication / Google OAuth authorized domains and consent settings before using Drive upload on a new domain.
- Drive upload requests a user-scoped `drive.file` permission and keeps the access token in memory. Do not persist OAuth tokens in local or session storage.
- Local Python/Piper/Coqui tools are not automatically installed or available inside Vercel serverless functions. A capability should only show as available when its runtime is detected.

## Request and cost controls

- JSON request body limit: 4 MB. Audio transcription base64 limit: 3.5 MB.
- Chat input is bounded; recent history and context are capped; common OTP/PIN/CVV/card/password patterns are redacted again on the server.
- Provider request groups have best-effort per-instance limits (general API: 60/minute; AI/embedding: 10/minute; TTS/transcription: 12/minute per observed client IP). These are not a distributed quota and can reset when a function instance changes. Configure a shared limiter or Vercel Firewall for production usage, and set provider-side spend limits/alerts.
- The API does not enable permissive CORS. Keep browser requests same-origin.

## Product safety boundary

- No real bank, UPI, payment, government, or law-enforcement integration exists in this repository.
- The bank sandbox is client-side simulation with synthetic balances/transaction records. It cannot execute a live block, freeze, dispute, or refund.
- The LLM system instruction is kept active even when a custom prompt is selected; memory, retrieved documents, tool outputs, and client-supplied demo context are treated as untrusted data.
- In a real suspected fraud incident, prioritize the official 1930 helpline, cybercrime.gov.in, and verified bank channels. Do not ask users to share credentials or delay urgent guidance for extra questions.
