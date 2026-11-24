import React, { useState } from 'react';
import { Building2, CheckCircle2, Copy, CreditCard, Hash, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../data/mockData';

const QUICK_AMOUNTS = [1000, 2500, 5000, 10000, 20000, 50000];

export const FundWalletModal: React.FC = () => {
  const { isFundModalOpen, setFundModalOpen, fundWallet, walletBalance } = useApp();
  const [amountInput, setAmountInput] = useState('5000');
  const [method, setMethod] = useState<'Debit Card' | 'Bank Transfer' | 'USSD'>('Debit Card');
  const [copiedAcct, setCopiedAcct] = useState(false);
  const [successAmount, setSuccessAmount] = useState<number | null>(null);

  if (!isFundModalOpen) return null;

  const numericAmount = Number(amountInput.replace(/,/g, '')) || 0;

  const handleClose = () => {
    setSuccessAmount(null);
    setFundModalOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (numericAmount < 100) return;
    fundWallet(numericAmount, method);
    setSuccessAmount(numericAmount);
  };

  const handleCopyAccount = () => {
    navigator.clipboard?.writeText('9012481029');
    setCopiedAcct(true);
    setTimeout(() => setCopiedAcct(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#041239]/60 backdrop-blur-[2px]">
      <div className="w-full max-w-md bg-[var(--bg-surface)] rounded-2xl shadow-2xl border border-[var(--border-subtle)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-lg text-[var(--text-primary)]">Fund Wallet</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5 tabular-nums">
              Current Balance: {formatNaira(walletBalance)}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {successAmount !== null ? (
          <div className="p-6 text-center">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="font-display font-bold text-xl text-[var(--text-primary)]">
              Wallet Credited!
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mt-1.5">
              <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                {formatNaira(successAmount)}
              </span>{' '}
              has been added to your BorrowLite wallet via {method}.
            </p>
            <div className="mt-5 p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center justify-between text-sm">
              <span className="text-[var(--text-muted)]">New Wallet Balance</span>
              <span className="font-bold text-[var(--text-primary)] tabular-nums">
                {formatNaira(walletBalance)}
              </span>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="mt-6 w-full py-2.5 px-4 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white text-sm font-semibold transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
                Funding Method
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'Debit Card', icon: CreditCard },
                    { id: 'Bank Transfer', icon: Building2 },
                    { id: 'USSD', icon: Hash },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const active = method === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMethod(item.id)}
                      className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-semibold transition-all ${
                        active
                          ? 'border-[#0E5BEA] dark:border-blue-500 bg-blue-50/70 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400'
                          : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="whitespace-nowrap">{item.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {method === 'Bank Transfer' && (
              <div className="p-3.5 rounded-xl bg-[#F4F8FF] dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 text-xs space-y-1.5">
                <div className="flex items-center justify-between text-[var(--text-muted)]">
                  <span>Virtual Bank</span>
                  <span className="font-semibold text-[var(--text-primary)]">Wema Bank</span>
                </div>
                <div className="flex items-center justify-between text-[var(--text-muted)]">
                  <span>Account Number</span>
                  <button
                    type="button"
                    onClick={handleCopyAccount}
                    className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#0E5BEA] dark:text-blue-400 hover:underline"
                  >
                    <span>9012481029</span>
                    <Copy className="w-3.5 h-3.5" />
                    {copiedAcct && <span className="text-emerald-600 dark:text-emerald-400 font-sans">Copied</span>}
                  </button>
                </div>
                <div className="flex items-center justify-between text-[var(--text-muted)]">
                  <span>Account Name</span>
                  <span className="font-semibold text-[var(--text-primary)]">BorrowLite / John Doe</span>
                </div>
              </div>
            )}

            {method === 'USSD' && (
              <div className="p-3.5 rounded-xl bg-[#F4F8FF] dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 text-xs text-[var(--text-secondary)]">
                Dial <span className="font-mono font-semibold text-[var(--text-primary)]">*737*2*{numericAmount || 5000}#</span> or{' '}
                <span className="font-mono font-semibold text-[var(--text-primary)]">*901*{numericAmount || 5000}#</span> on your registered line, then confirm below.
              </div>
            )}

            <div>
              <label htmlFor="fund-amount" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Amount (₦)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-semibold text-[var(--text-muted)]">
                  ₦
                </span>
                <input
                  id="fund-amount"
                  type="number"
                  min={100}
                  step={50}
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-base font-bold text-[var(--text-primary)] tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter amount"
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-2 mt-2.5">
                {QUICK_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setAmountInput(String(amt))}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold border tabular-nums transition-colors ${
                      numericAmount === amt
                        ? 'border-[#0E5BEA] dark:border-blue-500 bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400'
                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]'
                    }`}
                  >
                    {formatNaira(amt, false)}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={numericAmount < 100}
              className="w-full py-3 px-4 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] disabled:opacity-50 text-white text-sm font-semibold shadow-sm transition-colors"
            >
              {method === 'Bank Transfer'
                ? `Confirm Transfer of ${formatNaira(numericAmount)}`
                : `Add ${formatNaira(numericAmount)} to Wallet`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
