# Judge Demo Script (3 minutes)

**Setup (30s before judge arrives)**
- Open app at `http://localhost:5173` (or deployed URL).
- Click reset icon once → ACTIVE state.
- Keep headphones on; browser = Chrome.

**Opening line**
“Good afternoon. Our project is SurakshaVoice — a voice AI agent for the worst minute of a banking customer’s life: they just saw an unauthorized ₹45,000 UPI debit.”

**Act 1 — the problem (20s)**
Point to red alert: risk 92/100, unknown payee `helpdesk.verify98@payupi`, time 16:32. “In FY25, 12.64 lakh UPI frauds (₹981 crore) were reported; most victims never complain. We compress minutes to seconds.”

**Act 2 — live demo (90s)**
1. Press mic (or Judge Demo) and say:  
   **“Mere account se anjaan ₹45,000 ka UPI transaction hua hai, turant block karo.”**
2. Agent replies with verification + risk summary. Show tool calls appearing one by one.
3. Say: **“Haan freeze karo”** (or `1234`).
4. Watch account flip to FROZEN, banner appear, ticket ID created, audit log updated.
5. Ask: **“1930 pe complaint kaise karein?”** — agent explains golden hour.

**Act 3 — engineering credibility (30s)**
Open Architecture modal. “Cascaded Audio→ASR→LLM→TTS, four-state turn machine, barge-in, confirmation + demo PIN, offline fallback. SIP outcome: listens, understands, tools, speaks.”

**Close**
“SurakshaVoice is not a chatbot with a mic. It is a guardrail-first emergency rail for UPI fraud — built to be safe even when the customer is panicking.”

**Judge challenge handling**
- “What if mic fails?” → Typed input / Judge Demo, and “Open in new tab” button — previews cannot grant mic; Chrome tab can (lock icon → Site settings → Microphone → Allow).
- “Real bank?” → synthetic by design; production path documented in SRS.
- “Where is SQL?” → localStorage demo store; LedgerAdapter documented for SQLite/Supabase.
- “Why not end-to-end speech?” → cascade = debuggable tools + RBI-style guardrails, per Day 1 trade-off table.
