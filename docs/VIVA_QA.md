# Viva Q&A — SurakshaVoice (SIP Evaluation Day)

**Q1. What real problem does this solve?**  
UPI fraud reporting in India: crores are lost and most victims never complain because the process is slow. SurakshaVoice compresses detection → decision → action into under a minute, in the customer’s own language.

**Q2. Why voice, not a chatbot?**  
In a panic (“I just saw ₹45,000 debited”) users cannot navigate menus. Voice is the fastest hands-free emergency channel, exactly like calling 1930 — but automated and structured.

**Q3. Is this connected to a real bank?**  
No. It is a fully synthetic ledger (`Suraksha Bank`). Real integration would need licensed APIs (UPI/NPCI), regulated authorization, and bank partnership — intentionally out of scope for a student SIP.

**Q4. Where is the LLM?**  
The reasoning layer is `src/agent/engine.ts`: intent classification + guardrails + tool orchestration, with an optional Gemini path via `VITE_GEMINI_API_KEY`. The demo deliberately keeps a deterministic offline fallback so the exhibit cannot fail because of network/API keys.

**Q5. What tools can the agent call?**  
Verify customer context, inspect ledger, score fraud risk, verify demo PIN, freeze account, flag transaction, create fraud ticket, load 1930 SOP.

**Q5a. Why does the voice sound natural?**  
The default voice is a neural Indian voice via Google Translate TTS with sentence chunking. If blocked, it falls back to SpeechSynthesis. For production we would use Azure/Google Cloud/Amazon Polly/ElevenLabs licensed neural voices.

**Q6. How is safety handled?**  
Confirmation before irreversible freeze, demo PIN step-up, no OTP/CVV/PIN collection, fictional data, clear SIMULATED labels, full audit trail.

**Q7. What SIP concepts are visible in this project?**  
Audio→ASR→LLM→TTS pipeline, cascaded architecture, VAD/endpointing (interrupt handling), four-state turn machine, tool use, conversation memory, latency measurement, barge-in.

**Q8. Why cascaded instead of end-to-end speech model?**  
Debuggability and modularity: each stage can be swapped/tested independently. Matches Day 1 comparison table (cascade = business tasks, tools, student projects).

**Q9. How does barge-in work?**  
Mic press during `speechSynthesis` calls `cancel()`, state flips to `interrupted`, then a fresh recognition session starts.

**Q10. How do you measure latency?**  
`performance.now()` around the engine turn + per-tool latencies shown in the Tool Calls panel and the latency sparkline. Target <800ms after ASR.

**Q11. What is the risk score 92 based on?**  
Demo features: new payee, high amount, call-assisted approval pattern, ledger anomaly vs. customer’s 30-day baseline. It is explainable, not a black box.

**Q12. Why localStorage instead of SQL?**  
Exhibition reliability and zero-setup deployment. Architecture includes a `LedgerAdapter` boundary so SQLite/Supabase can replace it later; persistence semantics stay identical.

**Q13. Can it run on a phone?**  
Yes — responsive layout + Chrome Android speech APIs. Laptop recommended for demo projection.

**Q14. What happens if someone says “yes” to freeze by accident?**  
Two-step confirmation (fraud → confirm+PIN) prevents accidental freezes. “nahi/cancel” aborts safely.

**Q15. How would this scale to production?**  
Replace synthetic ledger with core-banking adapter, real 1930/NCRP API integration after approvals, speaker verification, real OTP-based step-up via bank channels, on-prem ASR (faster-whisper) for data residency, and model risk management per RBI rules.

**Q16. Data privacy?**  
No real PII; synthetic phone/account; localStorage cleared by reset; no third-party calls in offline mode.

**Q17. What is “golden hour”?**  
The first ~60 minutes after a fraudulent debit when banks/NPCI can still freeze the beneficiary account if reported via 1930.

**Q18. What did you learn?**  
Voice UX is an orchestration problem — latency, turn-taking, interruption and trust matter more than raw model size.

**Q19. Biggest limitation?**  
Rule-based risk logic and browser TTS/ASR variance. A real deployment needs regulated model validation and certified bank integration.

**Q20. Why is the name SurakshaVoice?**  
“Suraksha” = protection. The product thesis: when seconds decide recovery, protection must be reachable by voice, in the customer’s language.
