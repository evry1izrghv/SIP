import {Check, Copy, ExternalLink, Info, Phone, Search, ShieldAlert} from 'lucide-react';
import {useMemo, useState} from 'react';
import {
  buildIncidentBrief,
  FRAUD_CATEGORY_LABELS,
  getDeterministicGuidance,
  INDEPENDENT_DISCLOSURE,
  INDIAN_BANKS_AND_APPS,
} from '../lib/fraudWorkflow';
import type {FraudCategory, LanguageMode} from '../types';
import {BankEmblem} from './BankEmblem';
import {SafetyHelpView} from './SafetyHelpView';

interface FraudGuidanceViewProps {
  language: LanguageMode;
  initialCategory?: FraudCategory;
  onStartVoice?: () => void;
}

export function FraudGuidanceView({
  language,
  initialCategory = 'unauthorized_upi',
  onStartVoice = () => {},
}: FraudGuidanceViewProps) {
  const [subTab, setSubTab] = useState<'action-1930' | 'safety-guide'>('action-1930');
  const [category, setCategory] = useState<FraudCategory>(
    initialCategory === 'none' ? 'unauthorized_upi' : initialCategory,
  );
  const [institutionName, setInstitutionName] = useState('');
  const [approximateAmount, setApproximateAmount] = useState('');
  const [incidentTime, setIncidentTime] = useState('');
  const [utrOrRef, setUtrOrRef] = useState('');
  const [screenShareUsed, setScreenShareUsed] = useState(false);
  const [sharedCredential, setSharedCredential] = useState(false);
  const [bankQuery, setBankQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const guidance = getDeterministicGuidance(category, language);

  const brief = useMemo(
    () =>
      buildIncidentBrief({
        category,
        institutionName,
        approximateAmount,
        incidentTime,
        utrOrRef,
        screenShareUsed,
        sharedCredential,
      }),
    [approximateAmount, category, incidentTime, institutionName, screenShareUsed, sharedCredential, utrOrRef],
  );

  const filteredBanks = useMemo(() => {
    const q = bankQuery.trim().toLowerCase();
    if (!q) return INDIAN_BANKS_AND_APPS;
    return INDIAN_BANKS_AND_APPS.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.shortCode.toLowerCase().includes(q) ||
        b.tollFree.toLowerCase().includes(q),
    );
  }, [bankQuery]);

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(brief);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (subTab === 'safety-guide') {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-5 pb-24 md:py-8 space-y-5">
        <div className="inline-flex rounded-2xl border border-white/80 glass-surface p-1">
          <button
            type="button"
            onClick={() => setSubTab('action-1930')}
            className="min-h-[40px] rounded-xl px-4 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            1930 Action &amp; Bank Help
          </button>
          <button
            type="button"
            onClick={() => setSubTab('safety-guide')}
            className="min-h-[40px] rounded-xl bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white"
          >
            Scam &amp; Safety Guide
          </button>
        </div>
        <SafetyHelpView onStartVoice={onStartVoice} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 pt-5 pb-24 md:py-8 space-y-6">
      <div className="inline-flex rounded-2xl border border-white/80 glass-surface p-1">
        <button
          type="button"
          onClick={() => setSubTab('action-1930')}
          className="min-h-[40px] rounded-xl bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white"
        >
          1930 Action &amp; Bank Help
        </button>
        <button
          type="button"
          onClick={() => setSubTab('safety-guide')}
          className="min-h-[40px] rounded-xl px-4 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900"
        >
          Scam &amp; Safety Guide
        </button>
      </div>

      {/* Header & Immediate 1930 Action with Golden Hour Visual */}
      <section className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 max-w-2xl">
            <svg viewBox="0 0 64 64" className="hidden sm:block h-16 w-16 shrink-0" aria-hidden="true">
              <circle cx="32" cy="32" r="28" fill="none" stroke="#E2E8F0" strokeWidth="6" />
              <circle
                cx="32"
                cy="32"
                r="28"
                fill="none"
                stroke="#BE123C"
                strokeWidth="6"
                strokeDasharray="132 176"
                strokeLinecap="round"
                transform="rotate(-90 32 32)"
              />
              <text x="32" y="30" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="700">60m</text>
              <text x="32" y="42" textAnchor="middle" fill="#64748B" fontSize="8" fontWeight="600">GOLDEN</text>
            </svg>
            <div>
              <div className="flex items-center gap-2 text-rose-700">
                <ShieldAlert className="h-5 w-5" aria-hidden="true" />
                <span className="text-xs font-semibold tracking-wide">
                  Golden Hour Action
                </span>
              </div>
              <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
                1930 Cyber Crime &amp; Bank Fraud Help
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {guidance.goldenHourSummary}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href="tel:1930"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-rose-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-rose-800 whitespace-nowrap"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Call 1930 Now</span>
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white/90 px-5 py-3 text-sm font-medium text-slate-900 transition-colors hover:bg-white whitespace-nowrap"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>cybercrime.gov.in</span>
            </a>
          </div>
        </div>

        {/* Independent Disclosure */}
        <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-white/80 bg-white/55 p-3.5 text-xs leading-relaxed text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
          <p>{INDEPENDENT_DISCLOSURE}</p>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
        {/* Left: Immediate Steps & Incident Readiness Brief */}
        <section className="space-y-6">
          <div className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 shadow-sm">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Immediate Protective Steps
            </h2>
            <ol className="mt-4 space-y-3">
              {guidance.immediateSteps.map((step, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 shadow-sm">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              1930 Call Readiness Brief
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Organise facts locally to read aloud on 1930 or paste into cybercrime.gov.in. Never enter OTPs, UPI PINs, passwords, or CVVs.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="brief-category" className="block text-xs font-medium text-slate-700">
                  Suspected scam type
                </label>
                <select
                  id="brief-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as FraudCategory)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  {Object.entries(FRAUD_CATEGORY_LABELS)
                    .filter(([k]) => k !== 'none')
                    .map(([val, label]) => (
                      <option key={val} value={val}>
                        {label}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label htmlFor="brief-bank" className="block text-xs font-medium text-slate-700">
                  Bank or UPI app
                </label>
                <input
                  id="brief-bank"
                  type="text"
                  value={institutionName}
                  onChange={(e) => setInstitutionName(e.target.value)}
                  placeholder="e.g. SBI / PhonePe"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="brief-amount" className="block text-xs font-medium text-slate-700">
                  Approximate amount (₹)
                </label>
                <input
                  id="brief-amount"
                  type="text"
                  value={approximateAmount}
                  onChange={(e) => setApproximateAmount(e.target.value)}
                  placeholder="e.g. ₹15,000"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="brief-time" className="block text-xs font-medium text-slate-700">
                  Approximate date &amp; time
                </label>
                <input
                  id="brief-time"
                  type="text"
                  value={incidentTime}
                  onChange={(e) => setIncidentTime(e.target.value)}
                  placeholder="e.g. Today 4:15 PM"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="brief-utr" className="block text-xs font-medium text-slate-700">
                  UTR / Txn Reference (optional)
                </label>
                <input
                  id="brief-utr"
                  type="text"
                  value={utrOrRef}
                  onChange={(e) => setUtrOrRef(e.target.value)}
                  placeholder="12-digit UTR from SMS/app"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-col gap-2">
              <label className="flex min-h-[36px] items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={screenShareUsed}
                  onChange={(e) => setScreenShareUsed(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-700"
                />
                <span>Caller made me install AnyDesk / TeamViewer / unknown APK</span>
              </label>
              <label className="flex min-h-[36px] items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sharedCredential}
                  onChange={(e) => setSharedCredential(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-700"
                />
                <span>I clicked an unknown link or shared an OTP / PIN (do not type it here)</span>
              </label>
            </div>

            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
              <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-800">
                {brief}
              </pre>
            </div>

            <button
              type="button"
              onClick={handleCopyBrief}
              className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Copied readiness brief</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy readiness brief</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Right: Official Indian Bank & UPI Directory */}
        <section className="rounded-3xl border border-slate-200/80 glass-surface p-5 sm:p-6 shadow-sm">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Bank &amp; UPI contact directory
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            This independent guide does not contact banks. Bank numbers shown are static references and may change—verify the current number in your bank’s official app, on your card/passbook, or on its official website before dialing. Never trust numbers from search ads or unsolicited callers.
          </p>

          <div className="relative mt-4">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="bank-search" className="sr-only">
              Filter banks or UPI apps
            </label>
            <input
              id="bank-search"
              type="search"
              value={bankQuery}
              onChange={(e) => setBankQuery(e.target.value)}
              placeholder="Search SBI, HDFC, ICICI, Axis, UPI…"
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="mt-4 divide-y divide-slate-200/70">
            {filteredBanks.map((bank) => {
              // The only one-tap number is the national 1930 helpline; bank-specific numbers must be verified first.
              const verifiedTel = bank.id === 'upi_apps' ? '1930' : null;
              return (
                <div key={bank.id} className="py-4 first:pt-2 last:pb-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <BankEmblem bankId={bank.id} size="md" />
                      <div className="min-w-0">
                        <h3 className="font-display text-sm font-semibold text-slate-900">
                          {bank.name}
                        </h3>
                        <p className="mt-0.5 font-mono text-xs text-slate-600 tabular-nums">
                          {bank.tollFree}
                          {bank.alternateNumber ? ` · ${bank.alternateNumber}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {verifiedTel && (
                        <a
                          href={`tel:${verifiedTel}`}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Call 1930</span>
                        </a>
                      )}
                      <a
                        href={bank.officialPortal}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Site</span>
                      </a>
                    </div>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {bank.fraudActionNote}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
