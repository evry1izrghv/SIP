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
      'SurakshaVoice separates the AI brain from the voice pipeline through a shared provider interface. You can use Google Gemini Flash Lite (the default), Gemini 4 Hydrogen, OpenAI GPT-4o-mini, or the optional browser-side Puter.js GPT-5 Nano adapter. Puter is off until you explicitly consent to send chat text and included context to Puter and its model provider.',
    parameters: [
      {
        name: 'llmProvider',
        rangeAndDefault:
          '"gemini-flash-lite" (default) | "gemini-hydrogen" | "openai-gpt4o-mini" | "puter-gpt5-nano" (explicit consent required)',
        whatItDoes:
          'Selects which AI provider writes replies: Gemini and OpenAI use server-side keys; Puter runs in the browser after a separate opt-in and sends chat text plus selected context to Puter and its model provider.',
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
