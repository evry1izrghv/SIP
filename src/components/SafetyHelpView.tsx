import {ExternalLink, Lock, Mic, Phone, QrCode, SearchX, ShieldAlert, Smartphone} from 'lucide-react';

interface SafetyHelpViewProps {
  onStartVoice: () => void;
}

const COMMON_SCAMS = [
  {
    title: 'QR Scan & Collect Scam',
    detail: 'UPI PIN is only for sending money—never scan a QR code to receive money.',
    Icon: QrCode,
    tone: 'bg-blue-600/10 text-blue-700',
  },
  {
    title: 'Screen-Share & Fake APKs',
    detail: 'Never install AnyDesk, TeamViewer, or WhatsApp APKs for bank KYC.',
    Icon: Smartphone,
    tone: 'bg-amber-600/10 text-amber-700',
  },
  {
    title: 'Digital Arrest Video Calls',
    detail: 'Police, CBI, or TRAI never arrest anyone over WhatsApp or Skype video.',
    Icon: ShieldAlert,
    tone: 'bg-rose-600/10 text-rose-700',
  },
  {
    title: 'Fake Customer Care Numbers',
    detail: 'Check your debit card or official bank app—skip sponsored search ads.',
    Icon: SearchX,
    tone: 'bg-emerald-600/10 text-emerald-700',
  },
];

const VOICE_EXAMPLES = [
  '“Mere account se ₹10,000 anjaan UPI se kat gaye, block kaise karoon?”',
  '“Digital arrest scam kya hota hai?”',
  '“Explain RBI zero-liability rules in simple Hindi.”',
];

export function SafetyHelpView({onStartVoice}: SafetyHelpViewProps) {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 pt-5 pb-24 md:py-8 space-y-6">
      <section className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Help &amp; Financial Safety Guide
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-slate-600">
              Spot Indian UPI scams quickly and speak with SurakshaVoice in Hindi, Hinglish, or English.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onStartVoice}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 whitespace-nowrap"
            >
              <Mic className="h-4 w-4" aria-hidden="true" />
              <span>Ask Voice Agent</span>
            </button>
            <a
              href="tel:1930"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-white/80 bg-white/80 px-4 py-2.5 text-sm font-medium text-slate-900 transition-colors hover:bg-white whitespace-nowrap"
            >
              <Phone className="h-4 w-4 text-rose-700" aria-hidden="true" />
              <span>1930 Helpline</span>
            </a>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-white/80 bg-white/80 px-4 py-2.5 text-sm font-medium text-slate-900 transition-colors hover:bg-white whitespace-nowrap"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>NCRP Portal</span>
            </a>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-6">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Common Scam Patterns
          </h2>

          <div className="mt-4 space-y-3">
            {COMMON_SCAMS.map(({title, detail, Icon, tone}) => (
              <div
                key={title}
                className="flex items-start gap-3.5 rounded-2xl border border-white/80 bg-white/60 p-3.5"
              >
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-sm font-semibold text-slate-900">{title}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <div className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Speak &amp; Interrupt Anytime
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Just start speaking while the assistant replies to interrupt hands-free, or ask:
            </p>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-700">
              {VOICE_EXAMPLES.map((ex) => (
                <li key={ex} className="rounded-2xl border border-white/80 bg-white/75 px-3.5 py-2.5">
                  {ex}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-white/80 glass-surface p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-slate-700" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Privacy &amp; Credential Protection
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              SurakshaVoice never requests real OTPs, UPI PINs, CVVs, or passwords. Sensitive digits are automatically masked before processing.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
