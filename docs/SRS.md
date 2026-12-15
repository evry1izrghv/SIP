# Software Requirements Specification — SurakshaVoice

## 1. Purpose
SurakshaVoice is a SIP 2026 mini-project demonstrating a banking voice AI agent that helps customers report UPI fraud in natural Hindi/English and executes a safe, simulated emergency response.

## 2. Scope
**In scope:** synthetic customer dashboard, voice/typed commands, fraud reporting, confirmation flow, simulated account freeze, fraud ticket creation, audit trail, 1930 golden-hour guidance, demo reset.

**Out of scope:** real bank integration, real UPI/IMPS/NEFT calls, real KYC/OTP/PIN collection, real law-enforcement filing, payment of refunds.

## 3. Stakeholders
- Student team / SIP evaluators
- Fictional customer (Raghav Parashar)
- Fictional bank fraud desk (Suraksha Bank)
- RBI/NPCI/1930 awareness context (informational only)

## 4. Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | System displays synthetic account, balance, branch, IFSC, KYC, mobile | Must |
| FR-02 | System lists recent transactions and flags high-risk ₹45,000 UPI debit | Must |
| FR-03 | User can interact by voice (hi-IN/en-IN) or typed text | Must |
| FR-04 | Agent detects fraud intent keywords (fraud, unauthorized, unknown, anjaan, block, digital arrest, OTP) | Must |
| FR-05 | Agent asks confirmation + demo PIN before irreversible freeze | Must |
| FR-06 | On confirmation, account status changes ACTIVE→FROZEN and suspicious txn marked DISPUTED | Must |
| FR-07 | System creates fraud ticket with transaction reference and timeline | Must |
| FR-08 | System speaks response via SpeechSynthesis | Must |
| FR-09 | Tool calls, latencies and guardrails are visible | Must |
| FR-10 | Demo state persists via localStorage and can be reset | Should |
| FR-11 | Offline fallback works without Gemini/API keys | Must |
| FR-12 | Architecture modal maps implementation to SIP days | Should |
| FR-13 | Audit log records intent, freeze, ticket, 1930 guidance | Must |

## 5. Non-functional requirements

| ID | Requirement | Target |
|---|---|---|
| NFR-01 | Response latency after ASR | < 800 ms typical on laptop |
| NFR-02 | Availability | Works offline after `npm install`; voice needs browser capability |
| NFR-03 | Safety | No real credentials requested; all flows labelled simulated |
| NFR-04 | Reliability | Judge Demo runs without mic/network via scripted path |
| NFR-05 | Maintainability | TypeScript, componentized UI, deterministic agent engine |
| NFR-06 | Accessibility | Keyboard text input fallback; reduced-motion CSS; semantic labels |

## 6. Use cases

### UC-01: Report fraud by voice
1. Judge says: “Mere account se anjaan ₹45,000 chale gaye, block karo.”
2. Agent verifies context, scans ledger, scores risk 92/100.
3. Agent asks confirmation + demo PIN.
4. Customer says “haan freeze karo”/“1234”.
5. System freezes account, disputes transaction, creates ticket, speaks next steps.

### UC-02: Balance check
User: “Balance batao” → Agent reads synthetic balance.

### UC-03: 1930 complaint guidance
User: “1930 pe complaint kaise karein?” → Agent gives golden-hour checklist.

### UC-04: Digital arrest scam awareness
User: “Digital arrest kya hota hai?” → Agent explains impersonation scam and 1930.

## 7. Acceptance criteria
- Fresh build passes `npm run build`.
- Judge Demo creates FROZEN state, ticket and audit entries.
- Reset returns ledger to ACTIVE.
- Typed path works if mic denied.
- All UI labels mention simulation/demo.
