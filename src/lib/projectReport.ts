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
