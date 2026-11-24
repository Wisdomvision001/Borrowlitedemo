import React, { useState } from 'react';
import { Check, CheckCircle2, Copy, Printer, Repeat, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../data/mockData';
import { NavRoute } from '../../types';

export const ReceiptModal: React.FC = () => {
  const { selectedReceipt, setSelectedReceipt, navigate } = useApp();
  const [copiedRef, setCopiedRef] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);

  if (!selectedReceipt) return null;

  const handleCopy = (val: string, kind: 'ref' | 'token') => {
    navigator.clipboard?.writeText(val);
    if (kind === 'ref') {
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 1800);
    } else {
      setCopiedToken(true);
      setTimeout(() => setCopiedToken(false), 1800);
    }
  };

  const handleRepeat = () => {
    const routeMap: Record<string, NavRoute> = {
      airtime: 'airtime',
      data: 'data',
      electricity: 'electricity',
      cable: 'cable',
      borrow: 'borrow',
      repayment: 'repayments',
    };
    const target = routeMap[selectedReceipt.category];
    if (target) {
      navigate(target, {
        provider: selectedReceipt.provider.toLowerCase(),
        accountNumber: selectedReceipt.recipient,
        amount: selectedReceipt.amount,
      });
    }
    setSelectedReceipt(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#041239]/60 backdrop-blur-[2px]">
      <div className="w-full max-w-md bg-[var(--bg-surface)] rounded-2xl shadow-2xl border border-[var(--border-subtle)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <span className="font-display font-bold text-base text-[var(--text-primary)]">
            Transaction Receipt
          </span>
          <button
            type="button"
            onClick={() => setSelectedReceipt(null)}
            aria-label="Close receipt"
            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="text-center pb-5 border-b border-dashed border-[var(--border-subtle)]">
            <div className="w-12 h-12 mx-auto rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <p className="text-xs font-medium text-[var(--text-muted)]">{selectedReceipt.title}</p>
            <p className="font-display font-bold text-3xl text-[var(--text-primary)] mt-1 tabular-nums">
              {selectedReceipt.type === 'credit' ? '+' : '-'} {formatNaira(selectedReceipt.amount)}
            </p>
            <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
              {selectedReceipt.status}
            </p>
          </div>

          {selectedReceipt.token && (
            <div className="mt-4 p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-center">
              <p className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                Prepaid Meter Token
              </p>
              <div className="flex items-center justify-center gap-2 mt-1">
                <span className="font-mono font-bold text-base tracking-wider text-[var(--text-primary)]">
                  {selectedReceipt.token}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(selectedReceipt.token!, 'token')}
                  className="p-1 rounded hover:bg-amber-200/50 dark:hover:bg-amber-500/20 text-amber-800 dark:text-amber-300"
                  aria-label="Copy token"
                >
                  {copiedToken ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          <dl className="mt-4 space-y-2.5 text-[13px]">
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Reference</dt>
              <dd className="flex items-center gap-1.5 font-mono font-medium text-[var(--text-primary)]">
                <span>{selectedReceipt.reference}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(selectedReceipt.reference, 'ref')}
                  className="text-[var(--text-muted)] hover:text-[#0E5BEA] dark:hover:text-blue-400"
                  aria-label="Copy reference"
                >
                  {copiedRef ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Provider</dt>
              <dd className="font-semibold text-[var(--text-primary)]">{selectedReceipt.provider}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Account / Recipient</dt>
              <dd className="font-medium text-[var(--text-primary)] tabular-nums">
                {selectedReceipt.recipient}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Date & Time</dt>
              <dd className="text-[var(--text-secondary)] tabular-nums">{selectedReceipt.date}</dd>
            </div>
            {selectedReceipt.note && (
              <div className="flex items-start justify-between gap-4">
                <dt className="text-[var(--text-muted)] shrink-0">Details</dt>
                <dd className="text-right text-[var(--text-secondary)]">{selectedReceipt.note}</dd>
              </div>
            )}
          </dl>

          <div className="mt-6 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-[var(--border-subtle)] hover:bg-[var(--bg-surface-subtle)] text-xs font-semibold text-[var(--text-primary)] transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>
            {selectedReceipt.category !== 'funding' && (
              <button
                type="button"
                onClick={handleRepeat}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-xs font-semibold text-white transition-colors"
              >
                <Repeat className="w-4 h-4" />
                <span>Repeat</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
