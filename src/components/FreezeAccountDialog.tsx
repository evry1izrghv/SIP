import {CheckCircle2, Lock, RotateCcw, ShieldAlert, X} from 'lucide-react';
import {DEMO_BANK_PROFILES} from '../lib/bankDemoEngine';
import type {DemoBankId, DemoBankState} from '../types';
import {BankEmblem} from './BankEmblem';

interface FreezeAccountDialogProps {
  open: boolean;
  bankState: DemoBankState;
  onSelectBank: (bankId: DemoBankId) => void;
  onRequestFreeze: () => void;
  onConfirmFreeze: () => void;
  onCancelFreeze: () => void;
  onResetSimulation: () => void;
  onClose: () => void;
}

const SAMPLE_ACCOUNTS: Array<{id: DemoBankId; label: string}> = [
  {id: 'sbi', label: 'SBI'},
  {id: 'hdfc', label: 'HDFC'},
  {id: 'icici', label: 'ICICI'},
  {id: 'suraksha', label: 'UPI'},
];

export function FreezeAccountDialog({
  open,
  bankState,
  onSelectBank,
  onRequestFreeze,
  onConfirmFreeze,
  onCancelFreeze,
  onResetSimulation,
  onClose,
}: FreezeAccountDialogProps) {
  if (!open) return null;

  const profile = DEMO_BANK_PROFILES[bankState.bankId];
  const sampleTransaction = bankState.transactions.find((transaction) => transaction.suspicious)
    ?? bankState.transactions[0];
  const isPending = bankState.pendingFreeze && bankState.accountStatus !== 'FROZEN';
  const isFrozen = bankState.accountStatus === 'FROZEN';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="freeze-account-title"
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 p-5 pb-4 sm:p-6 sm:pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="freeze-account-title" className="font-display text-lg font-semibold text-slate-900">
                Freeze my account
              </h2>
              <p className="mt-0.5 text-xs text-slate-600">
                Choose a sample account, then review the change.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close freeze account dialog"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="mx-5 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 px-3.5 py-3 text-xs leading-relaxed text-amber-950 sm:mx-6">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p>
            <strong>Local simulation only.</strong> This screen has no bank connection and cannot freeze a real account or stop a payment.
          </p>
        </div>

        {!isPending && !isFrozen && (
          <div className="p-5 pt-4 sm:p-6 sm:pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Select a sample account
            </p>
            <div role="tablist" aria-label="Sample account" className="grid grid-cols-4 gap-1 rounded-2xl bg-slate-100 p-1">
              {SAMPLE_ACCOUNTS.map((account) => {
                const selected = bankState.bankId === account.id;
                return (
                  <button
                    key={account.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => onSelectBank(account.id)}
                    className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-medium transition-colors ${
                      selected
                        ? 'bg-white text-slate-950 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <BankEmblem bankId={account.id} size="sm" />
                    <span>{account.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4">
              <div className="flex items-center gap-3">
                <BankEmblem bankId={bankState.bankId} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{profile.bankName}</p>
                  <p className="mt-0.5 text-xs text-slate-500">Sample account · {bankState.accountMask}</p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold tracking-wide text-emerald-800">
                  LOCAL ACTIVE
                </span>
              </div>
              {sampleTransaction && (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-white bg-white/90 px-3 py-2.5">
                  <div className="min-w-0">
                    <p className="text-[10px] font-medium uppercase tracking-wide text-slate-500">Sample UPI debit</p>
                    <p className="mt-0.5 truncate text-xs font-medium text-slate-800">{sampleTransaction.merchantOrVpa}</p>
                  </div>
                  <p className="shrink-0 font-mono text-sm font-semibold text-slate-900">
                    −₹{sampleTransaction.amount.toLocaleString('en-IN')}
                  </p>
                </div>
              )}
              {!bankState.enabled && (
                <p className="mt-3 text-xs font-medium text-amber-800">The local simulation is paused. Turn it on in account details to continue.</p>
              )}
            </div>

            <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Not now
              </button>
              <button
                type="button"
                onClick={onRequestFreeze}
                disabled={!bankState.enabled}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-rose-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-800 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                Review freeze request
              </button>
            </div>
          </div>
        )}

        {isPending && (
          <div className="p-5 pt-4 sm:p-6 sm:pt-4">
            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
              <div className="flex items-center gap-3">
                <BankEmblem bankId={bankState.bankId} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{profile.bankName}</p>
                  <p className="text-xs text-slate-600">Sample account · {bankState.accountMask}</p>
                </div>
                <span className="ml-auto shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold tracking-wide text-amber-900">
                  AWAITING CONFIRMATION
                </span>
              </div>
              <p className="mt-3 text-sm font-medium text-amber-950">Confirm the local simulation update?</p>
              <p className="mt-1 text-xs leading-relaxed text-amber-900">
                Confirming changes only this sample account on this screen. No bank, UPI, or payment system is contacted.
              </p>
            </div>
            <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  onCancelFreeze();
                  onClose();
                }}
                className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Cancel request
              </button>
              <button
                type="button"
                onClick={onConfirmFreeze}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-rose-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-800"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                Confirm local freeze
              </button>
            </div>
          </div>
        )}

        {isFrozen && (
          <div className="p-5 pt-4 sm:p-6 sm:pt-4">
            <div className="rounded-2xl border border-rose-200 bg-rose-50/80 p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-rose-950">Local simulation updated</p>
                  <p className="mt-0.5 text-xs text-rose-900">
                    This sample account now shows FROZEN; its sample UPI status is BLOCKED.
                  </p>
                </div>
              </div>
              {bankState.demoReferenceId && (
                <p className="mt-3 font-mono text-xs text-rose-900">
                  Local reference · {bankState.demoReferenceId}
                </p>
              )}
            </div>
            <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  onResetSimulation();
                  onClose();
                }}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset sample
              </button>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[42px] rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
