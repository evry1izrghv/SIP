# Test Plan — SurakshaVoice

## Build & static checks
- `npm run build` → TypeScript strict + Vite production build must pass.
- `npm run typecheck` → no TS errors.

## Manual exhibition test cases

| ID | Steps | Expected |
|---|---|---|
| T-01 | Fresh load | Account ACTIVE, ₹85,000, suspicious ₹45,000 row red, agent welcome visible |
| T-02 | Click **Judge Demo** | User bubble with fraud phrase appears; agent asks confirmation; tool calls verify/ledger/risk visible |
| T-03 | Say/type `haan freeze karo` | Account FROZEN, banner shown, txn DISPUTED, ticket created, audit logs prepend |
| T-04 | After freeze, ask `Balance batao` | Agent answers balance and notes frozen status |
| T-05 | After freeze, say fraud phrase again | Agent guides to existing frozen state / confirm flow safely; no duplicate crash |
| T-06 | Click reset icon | ACTIVE state, ₹85,000, seed ticket/audit restored |
| T-07 | Mic denied in browser prompt | Warning chip appears; typed send still works |
| T-08 | During agent speech, press mic | TTS cancels (barge-in) and listening starts |
| T-09 | Refresh page mid-demo | FROZEN state persists via localStorage |
| T-10 | `npm run build` after edits | No type/syntax errors |

## Voice-specific checks (Chrome recommended)
- `hi-IN` recognition uses Devanagari/Hinglish phrases from quick prompts.
- `en-IN` recognition handles “block my account”, “balance”, “1930”.
- Voice provider defaults to **Natural**; Preview button speaks a human-like Indian sample.
- If Natural TTS is blocked/offline, agent automatically falls back to device voice; text reply always appears.

## Regression checklist for final demo day
- Laptop charged + headphones; browser permissions pre-granted.
- Internet not required for core demonstration.
- Local reset before every judge; ticket number differs per run.
- If projector fails, use phone hotspot? No — demo is local-only; only Gemini optional path needs network.

## Known limitations
- Web Speech recognition quality varies by OS voice packs.
- Browser TTS voices are platform-dependent.
- `localStorage` is per-browser, not multi-user.
- Risk score is rule-based demo logic, not a trained ML model.
