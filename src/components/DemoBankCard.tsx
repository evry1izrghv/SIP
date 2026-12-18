import {CheckCircle2, ChevronDown, ChevronUp, Lock, RotateCcw, ShieldAlert, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {DEMO_BANK_PROFILES} from '../lib/bankDemoEngine';
import type {DemoBankId, DemoBankState} from '../types';
import {BankEmblem} from './BankEmblem';

interface DemoBankCardProps {
  bankState: DemoBankState;
  onSelectBank: (bankId: DemoBankId) => void;
  onOpenFreezeFlow: () => void;
  onToggleEnabled: () => void;
  onConfirmFreeze: () => void;
  onCancelFreeze: () => void;
  onResetDemo: () => void;
}

const BANK_TABS: Array<{id: DemoBankId; label: string}> = [
  {id: 'sbi', label: 'SBI'},
  {id: 'hdfc', label: 'HDFC'},
  {id: 'icici', label: 'ICICI'},
  {id: 'suraksha', label: 'Suraksha UPI'},
];

export function DemoBankCard({
  bankState,
  onSelectBank,
  onOpenFreezeFlow,
  onToggleEnabled,
  onConfirmFreeze,
  onCancelFreeze,
  onResetDemo,
}: DemoBankCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const suspiciousTxn =
    bankState.transactions.find((t) => t.suspicious) ?? bankState.transactions[0];
  const isFrozen = bankState.accountStatus === 'FROZEN';
  const isPending = bankState.pendingFreeze && !isFrozen;

  // Automatically reveal the card details whenever a voice freeze flow is triggered
  useEffect(() => {
    if (isPending || isFrozen) {
      setIsExpanded(true);
    }
  }, [isPending, isFrozen]);

  return (
    <section
      aria-label="Sample account status and local simulation"
      data-testid="demo-bank-card"
      className="rounded-3xl border border-white/80 glass-surface p-3.5 sm:p-4 transition-all"
    >
      {/* Compact Header Strip */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <BankEmblem bankId={bankState.bankId} size="md" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate font-display text-sm font-semibold text-slate-900">
                {DEMO_BANK_PROFILES[bankState.bankId].bankName}
              </h2>
              <span className="shrink-0 rounded-md bg-slate-900/5 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600 tabular-nums">
                {bankState.accountMask}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500">
              <span
                data-testid={!isExpanded ? 'demo-account-status' : undefined}
                className={`font-semibold ${
                  !bankState.enabled
                    ? 'text-slate-400'
                    : isFrozen
                      ? 'text-rose-700'
                      : isPending
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                }`}
              >
                {!bankState.enabled
                  ? 'SIMULATION OFF'
                  : isFrozen
                    ? 'SIMULATED FROZEN'
                    : isPending
                      ? 'AWAITING CONFIRMATION'
                      : 'SIMULATED ACTIVE'}
              </span>
              {suspiciousTxn && bankState.enabled && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-slate-700">
                    -₹{suspiciousTxn.amount.toLocaleString('en-IN')} UPI
                  </span>
                </>
              )}
              <span className="text-slate-500">· Local simulation only</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={onOpenFreezeFlow}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-rose-800 whitespace-nowrap"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{isPending ? 'Review request' : isFrozen ? 'View status' : 'Freeze my account'}</span>
            <span className="sm:hidden">{isPending ? 'Review' : isFrozen ? 'Status' : 'Freeze'}</span>
          </button>
          {isExpanded && (
            <>
              <button
                type="button"
                onClick={onResetDemo}
                aria-label="Reset local simulation"
                className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-slate-200/80 bg-white/80 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-white whitespace-nowrap"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span className="hidden sm:inline">Reset</span>
              </button>

              <button
                type="button"
                onClick={onToggleEnabled}
                aria-label={bankState.enabled ? 'Pause local simulation' : 'Resume local simulation'}
                aria-pressed={bankState.enabled}
                className={`inline-flex min-h-[34px] items-center rounded-xl border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  bankState.enabled
                    ? 'border-blue-600/30 bg-blue-50/90 text-blue-800'
                    : 'border-slate-200 bg-white/70 text-slate-500'
                }`}
              >
                {bankState.enabled ? 'Pause' : 'Resume'}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setIsExpanded((v) => !v)}
            aria-expanded={isExpanded}
            aria-label={isExpanded ? 'Hide sample account details' : 'View sample account details'}
            className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-slate-200/80 bg-white/80 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-white whitespace-nowrap"
          >
            <span>{isExpanded ? 'Hide' : 'Accounts'}</span>
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Expandable Controls & Simulated Bank Sandbox */}
      {isExpanded && (
        <div className="mt-3 space-y-2.5 border-t border-slate-200/60 pt-3">
          <div
            role="tablist"
            aria-label="Choose sample account"
            className="grid grid-cols-4 gap-1.5 rounded-2xl glass-pill-bar p-1"
          >
            {BANK_TABS.map((tab) => {
              const active = bankState.bankId === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectBank(tab.id)}
                  className={`flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl px-2 py-1 text-xs font-medium transition-all whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <BankEmblem bankId={tab.id} size="sm" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.id === 'suraksha' ? 'UPI' : tab.label}</span>
                </button>
              );
            })}
          </div>

          {bankState.enabled && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-2xl border border-white/80 bg-white/60 px-3 py-2">
                  <div className="text-[11px] text-slate-500">Account Status</div>
                  <div
                    data-testid="demo-account-status"
                    className={`mt-0.5 flex items-center gap-1.5 font-display text-xs font-bold tracking-wide ${
                      isFrozen
                        ? 'text-rose-700'
                        : isPending
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {isFrozen ? (
                      <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : isPending ? (
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {isFrozen
                        ? 'SIMULATED FROZEN'
                        : isPending
                          ? 'AWAITING CONFIRMATION'
                          : 'SIMULATED ACTIVE'}
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/80 bg-white/60 px-3 py-2">
                  <div className="text-[11px] text-slate-500">UPI Channel</div>
                  <div
                    data-testid="demo-upi-status"
                    className={`mt-0.5 font-display text-xs font-bold tracking-wide ${
                      bankState.upiStatus === 'BLOCKED' ? 'text-rose-700' : 'text-emerald-700'
                    }`}
                  >
                    {bankState.upiStatus}
                  </div>
                </div>
              </div>

              {suspiciousTxn && (
                <div
                  className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-2 ${
                    suspiciousTxn.status === 'DISPUTED' || isPending
                      ? 'border-rose-200/90 bg-rose-50/70'
                      : 'border-white/80 bg-white/60'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-medium text-slate-900">
                      {suspiciousTxn.merchantOrVpa}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {suspiciousTxn.channel} · {suspiciousTxn.timeLabel}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      -₹{suspiciousTxn.amount.toLocaleString('en-IN')}
                    </div>
                    <div
                      className={`font-mono text-[10px] font-semibold ${
                        suspiciousTxn.status === 'DISPUTED'
                          ? 'text-rose-700'
                          : isPending
                            ? 'text-amber-700'
                            : 'text-slate-500'
                      }`}
                    >
                      {suspiciousTxn.status === 'DISPUTED'
                        ? 'DISPUTED'
                        : isPending
                          ? 'FLAGGED'
                          : 'RECENT DEBIT'}
                    </div>
                  </div>
                </div>
              )}

              {isPending && (
                <div
                  data-testid="demo-pending-confirm-bar"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300/80 bg-amber-50/85 px-3.5 py-2.5"
                >
                  <p className="text-xs font-medium text-amber-950">
                    Confirm only if you want to update this local simulation. No real bank is connected.
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={onCancelFreeze}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Cancel</span>
                    </button>
                    <button
                      type="button"
                      onClick={onConfirmFreeze}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-xl bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800 whitespace-nowrap"
                    >
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Confirm local freeze</span>
                    </button>
                  </div>
                </div>
              )}

              {isFrozen && bankState.demoReferenceId && (
                <div
                  data-testid="demo-freeze-ref"
                  className="flex items-center justify-between gap-2 rounded-2xl border border-rose-200/80 bg-rose-50/75 px-3.5 py-2 text-xs text-rose-900"
                >
                  <span>Local sample state updated</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {bankState.demoReferenceId}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
