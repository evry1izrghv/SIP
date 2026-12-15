# Voice Tech — Natural Indian Voice Without Robotic Output

## Demo default (what the app ships with)
- **Provider:** `Natural` in the Agent Console.
- **Engine:** unofficial Google Translate TTS (`translate_tts?client=tw-in-gtts`) for Hindi (`tl=hi`) and English (`tl=en`).
- **Why:** human-like Indian prosody, zero API keys, instant fallback — judges hear the product, not the limitations.
- **Fallback:** browser `SpeechSynthesis` with Hindi/English voice preference when Natural TTS is blocked, offline, or fails.
- **Reliability notes:** sentence chunking (<=170 chars), rate/pitch tuned, and `stopSpeaking()` for barge-in cancel.

## Production path (recommended for a real bank)
| Provider | Hindi voice | English India voice | Notes |
|---|---|---|---|
| Azure AI Speech | SwaraNeural | NeerjaNeural / PrabhatNeural | Strong hi-IN coverage, SSML, VNet |
| Google Cloud TTS | hi-IN-Neural2 / WaveNet | en-IN-Neural2 | Enterprise SLA, IAM |
| Amazon Polly | Kajal (Neural) | Raveena / Aditi (Neural) | Managed, low ops |
| ElevenLabs | Custom Indian voices | Custom Indian voices | Best expressiveness, costlier |

## What not to do
- Do not scrape voices without license for production.
- Do not ship API keys in frontend code; use a serverless proxy (`/api/tts`) with rate limits.
- Do not use one global voice for Hindi+English mixed utterances; pick per dominant language or use bilingual voices.

## Why it feels human
1. Indian-accent neural voice instead of OS beep.
2. Short spoken sentences (under two breaths).
3. Confirmation phrasing designed for anxious users (“Haan freeze karo”).
4. Barge-in supported: user can interrupt the agent mid-sentence.
5. Always visible text transcript for trust and accessibility.
