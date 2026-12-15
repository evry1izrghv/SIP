# Bank Integration Guide (HDFC-style)
**How SurakshaVoice goes from exhibition demo → real bank-grade integration.**
This is the honest boundary document: what is simulated, what is real, and what a bank would harden.

## 1. Integration surface (the only two seams that matter)

```
        ┌────────────────── core banking (CBS) ──────────────────┐
        │  Customer master · Account ledger · Card registry      │
        │  Fraud engine · Ticket system · Call recording         │
        └───────▲──────────────────────▲───────────────▲─────────┘
                │ LedgerAdapter         │ Tool API      │ Audit Sink
        ┌───────┴───────────────────────┴───────────────┴─────────┐
        │              SurakshaVoice Voice Agent                   │
        │  STT (browser / telephony) → NLU (deterministic) →       │
        │  Tools (15) → TTS                                        │
        └──────────────────────────────────────────────────────────┘
```

### Seam A — `LedgerAdapter` (read path)
```ts
interface LedgerAdapter {
  getAccount(customerId: string): Promise<Account>
  listTransactions(accountId: string, days: number): Promise<Transaction[]>
}
```
Today: mock adapter seeded in `src/data/mockBank.ts` (synthetic identity, no real customer data).
Bank: swap implementation to CBS read API with OAuth2 + mutual TLS; same interface, zero agent changes.

### Seam B — Tool API (write path, the dangerous part)
Every `ToolCall` in `src/agent/engine.ts` maps 1:1 to a bank API. Writes are **never** executed on interpretation — they need explicit confirmation (and PIN in demo):

| Tool (engine.ts) | Production endpoint (example) | Authz | Idempotency | Audit |
|---|---|---|---|---|
| `freeze_account` | `POST /cbs/v1/accounts/{id}/freeze` | step-up PIN + call-centre role | `Idempotency-Key` per call | immutably logged |
| `flag_transaction` | `POST /cbs/v1/transactions/{id}/dispute` | post-confirm token | txn + reason | logged |
| `create_fraud_ticket` | `POST /fraud-ops/v1/tickets` | post-confirm token | ticket UUID | logged + CRM ref |
| `notify_1930` | `POST /cti/v1/golden-hour` | post-confirm token | ticket ref | logged |
| read tools (`fetch_balance`, `fetch_statement`, `inspect_ledger`, `verify_customer_context`) | `GET /cbs/v1/...` | session token | n/a | logged |
| `lookup_1930_sop` / `fraud_awareness_kb` / `branch_directory` | static knowledge services | none beyond session | n/a | logged |

## 2. Guardrails (demo → production delta)

| Guardrail | Demo | Production |
|---|---|---|
| Two-step confirmation | fraud confirm → demo PIN `1234` | OTP/PIN step-up + voice biometric |
| Irreversible actions | `freeze_account`, `debit_card_block` | Same + supervisor dual-control for high-value (RBI control) |
| Prompt injection | `PROMPT_INJECTION_PATTERNS` in engine | Same + WAF + model firewall + allowlisted actions only |
| Input language | hi-IN/en-IN auto | Add: regionals, noise VAD, telephony codecs |
| Data residency | localStorage on device | CBS VPC, encryption at rest/transit, RBI PSS compliant |
| Audit | `auditTrail` in localStorage | Immutable append-only store (WORM) + 1930 Fraud Helpline hand-off + bank FCC |
| Escalation | `escalate_to_human` tool → ticket | Real queue routing to fraud ops (SLA 15 min) |
| PII | Synthetic “Raghav Parashar XXXX 8921” | Tokenised PAN/account; no card data in prompts |

## 3. Regulatory & ecosystem tie-ins (India)

- **1930 Fraud Helpline**: demo logs `complaint_to_1930` action + shows the number; production = CTI-integrated complaint hand-off with call reference ID.
- **RBI (Digital Banking / fraud reporting)**: freeze-then-report flow mirrors “report within 3 working days → zero liability” guidance for unauthorised transactions.
- **CERT-In / bank SOC**: tool-call log = incident evidence pack (timestamps, entities, confirmation state).
- **Cooling-off period**: card-freeze is reversible-on-review; message tells customer the reversal path (`LIMITED REVERSAL` ticket) — avoids “agent froze my account wrongly” escalations.

## 4. Failure modes & fallbacks

| Failure | Behaviour | Recovery |
|---|---|---|
| ASR wrong (accent/noise) | Low-confidence → agent asks to repeat (`NeedRepeat`) | Text input always available |
| CBS down | Tool layer throws → agent apologises, logs, offers 1930 checklist instead of pretending the freeze worked | `create_fraud_ticket` once CRM is back; customer told to call 1930 immediately |
| Wrongful freeze confirmed | Customer calls branch / 1800 helpline; reversal executed by fraud cell with second human approver | Reversal workflow (dual-control) — never voice-only |
| Mic blocked (embedded iframe) | `MIC_BLOCKED` guidance + “Open in new tab” button | Judge Demo + typed input never blocked |
| Browser lacks SpeechRecognition | `UNSUPPORTED` guidance | Judge Demo + typed input |
| Network drop mid-call | localStorage keeps state; resume on reload | Idempotent tools make retries safe |

## 5. Latency budget (exhibition SLA)

Target <800 ms perceived per turn. Measured budget in-app (`performance.now()`):
ASR (browser) 0–300 ms → NLU 1–5 ms → Tools 4–16 ms (simulated network) → TTS first-audio ~200–400 ms.
Production: ASR via telephony STT (streaming), TTS via CDN-cached neural voices, tools over co-located VPC calls — sub-second stays realistic.
