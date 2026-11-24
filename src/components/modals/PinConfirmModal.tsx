import React, { useEffect, useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../data/mockData';

export const PinConfirmModal: React.FC = () => {
  const {
    pendingConfirmation,
    closePinConfirmation,
    userProfile,
  } = useApp();

  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (pendingConfirmation) {
      setPin('');
      setError(null);
    }
  }, [pendingConfirmation]);

  if (!pendingConfirmation) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() !== userProfile.transactionPin) {
      setError(`Incorrect 4-digit PIN. (Demo PIN: ${userProfile.transactionPin})`);
      return;
    }
    const action = pendingConfirmation.onConfirm;
    closePinConfirmation();
    action();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#041239]/60 backdrop-blur-[2px]">
      <div className="w-full max-w-md bg-[var(--bg-surface)] rounded-2xl shadow-2xl border border-[var(--border-subtle)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-[var(--text-primary)]">
                {pendingConfirmation.title}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {pendingConfirmation.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closePinConfirmation}
            aria-label="Cancel transaction"
            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="p-4 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] space-y-2.5 text-xs">
            {pendingConfirmation.details.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-3">
                <span className="text-[var(--text-muted)]">{item.label}</span>
                <span className="font-semibold text-[var(--text-primary)] text-right tabular-nums">
                  {item.value}
                </span>
              </div>
            ))}
            <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between">
              <span className="font-semibold text-[var(--text-primary)]">Amount</span>
              <span className="font-display font-extrabold text-lg text-[#0E5BEA] dark:text-blue-400 tabular-nums">
                {formatNaira(pendingConfirmation.amount)}
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="tx-pin" className="text-xs font-semibold text-[var(--text-secondary)]">
                Enter 4-Digit Transaction PIN
              </label>
              <span className="text-[11px] text-[var(--text-muted)] font-mono">
                PIN: {userProfile.transactionPin}
              </span>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="tx-pin"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setError(null);
                }}
                placeholder="••••"
                autoFocus
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-center font-mono text-lg tracking-[0.5em] font-bold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs font-medium text-red-700 dark:text-red-400">
              {error}
            </div>
          )}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={closePinConfirmation}
              className="flex-1 py-2.5 px-4 rounded-full border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={pin.length !== 4}
              className="flex-1 py-2.5 px-4 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] disabled:opacity-50 text-white text-xs font-bold transition-colors"
            >
              Authorize & Pay
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
