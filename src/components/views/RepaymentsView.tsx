import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Handshake, RefreshCw, Wallet } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../data/mockData';
import { BorrowRecord } from '../../types';

export const RepaymentsView: React.FC = () => {
  const {
    userProfile,
    walletBalance,
    activeBorrowingTotal,
    hasOverdueBorrowing,
    availableCreditLimit,
    totalCreditLimit,
    borrowings,
    repayBorrowing,
    simulateDueDateCheck,
    requestPinConfirmation,
    setFundModalOpen,
    setSelectedReceipt,
    navigate,
  } = useApp();

  const [payingRecord, setPayingRecord] = useState<BorrowRecord | null>(null);
  const [customPayAmount, setCustomPayAmount] = useState('');
  const [error, setError] = useState<string | null>(null);

  const activeRecords = borrowings.filter((b) => b.status !== 'Settled');
  const settledRecords = borrowings.filter((b) => b.status === 'Settled');

  const openRepayModal = (rec: BorrowRecord) => {
    const remaining = rec.totalDue - rec.amountPaid;
    setPayingRecord(rec);
    setCustomPayAmount(String(remaining));
    setError(null);
  };

  const handleConfirmRepay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingRecord) return;
    setError(null);
    const amt = Number(customPayAmount) || 0;
    const remaining = payingRecord.totalDue - payingRecord.amountPaid;
    const pay = Math.min(remaining, Math.max(0, amt));
    if (pay <= 0) {
      setError('Enter a valid repayment amount.');
      return;
    }
    if (pay > walletBalance) {
      setError('Insufficient wallet balance for this repayment. Please fund your wallet first.');
      return;
    }

    const recordToPay = payingRecord;
    setPayingRecord(null);

    requestPinConfirmation({
      title: 'Confirm Repayment',
      subtitle: `${recordToPay.serviceType} · ${recordToPay.reference}`,
      amount: pay,
      details: [
        { label: 'Borrowing Reference', value: recordToPay.reference },
        { label: 'Payment Method', value: 'Wallet Balance' },
        { label: 'Settlement Type', value: pay >= remaining ? 'Full Settlement' : 'Partial Repayment' },
      ],
      onConfirm: () => {
        const res = repayBorrowing(recordToPay.id, pay);
        if (!res.ok) {
          setError(res.error ?? 'Repayment failed.');
          return;
        }
        if (res.transaction) setSelectedReceipt(res.transaction);
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-[28px] text-[var(--text-primary)]">
            Repayments
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            Track active credit balances, due dates, and settle repayments from your wallet.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('borrow')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white text-xs font-bold shadow-sm transition-colors whitespace-nowrap"
        >
          <Handshake className="w-4 h-4" />
          <span>Borrow Airtime / Data</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-card)] shadow-[0_6px_20px_rgba(11,29,72,0.05)] dark:shadow-none">
          <p className="text-xs font-medium text-[var(--text-muted)]">Outstanding Balance</p>
          <p className="font-display font-extrabold text-2xl text-[var(--text-primary)] mt-1 tabular-nums">
            {formatNaira(activeBorrowingTotal)}
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            {activeRecords.length} active credit{activeRecords.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-card)] shadow-[0_6px_20px_rgba(11,29,72,0.05)] dark:shadow-none">
          <p className="text-xs font-medium text-[var(--text-muted)]">Available Credit Limit</p>
          <p className="font-display font-extrabold text-2xl text-[#0E5BEA] dark:text-blue-400 mt-1 tabular-nums">
            {formatNaira(availableCreditLimit)}
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1 tabular-nums">
            Out of {formatNaira(totalCreditLimit)} total limit
          </p>
        </div>

        <div className="bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-card)] shadow-[0_6px_20px_rgba(11,29,72,0.05)] dark:shadow-none flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">Wallet Balance</p>
            <p className="font-display font-extrabold text-2xl text-[var(--text-primary)] mt-1 tabular-nums">
              {formatNaira(walletBalance)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFundModalOpen(true)}
            className="px-4 py-2 rounded-full bg-blue-50 dark:bg-blue-500/15 hover:bg-blue-100 dark:hover:bg-blue-500/25 text-[#0E5BEA] dark:text-blue-400 text-xs font-bold transition-colors whitespace-nowrap"
          >
            + Fund Wallet
          </button>
        </div>
      </div>

      {/* Auto-Repay & Due Date Simulation Bar */}
      <div
        className={`rounded-2xl p-4 sm:p-5 border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
          hasOverdueBorrowing
            ? 'bg-red-50/70 dark:bg-red-500/10 border-red-200 dark:border-red-500/30'
            : 'bg-[var(--bg-surface)] border-[var(--border-card)] shadow-[0_6px_20px_rgba(11,29,72,0.05)] dark:shadow-none'
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              hasOverdueBorrowing
                ? 'bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400'
                : 'bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400'
            }`}
          >
            {hasOverdueBorrowing ? <AlertTriangle className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
          </div>
          <div>
            <p className="font-display font-bold text-sm text-[var(--text-primary)]">
              {hasOverdueBorrowing
                ? 'Overdue Borrowing Detected (+5% Late Fee Applied)'
                : `Auto-Repay is ${userProfile.autoRepay ? 'Enabled' : 'Disabled'}`}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {userProfile.autoRepay
                ? 'Active balances will automatically debit your wallet when the due date arrives.'
                : 'If a due date passes with Auto-Repay disabled, a 5% late fee is applied.'}{' '}
              <button
                type="button"
                onClick={() => navigate('settings')}
                className="text-[#0E5BEA] dark:text-blue-400 font-semibold hover:underline"
              >
                Configure in Settings
              </button>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={simulateDueDateCheck}
          disabled={activeRecords.length === 0}
          className="px-4 py-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-muted)] disabled:opacity-50 text-xs font-bold text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
        >
          Simulate Due Date
        </button>
      </div>

      <div className="bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none">
        <h2 className="font-display font-bold text-lg text-[var(--text-primary)] mb-4">
          Active Borrowings
        </h2>

        {activeRecords.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <p className="font-display font-semibold text-base text-[var(--text-primary)]">
              All Borrowings Settled!
            </p>
            <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto">
              You have no outstanding repayments. Your full {formatNaira(totalCreditLimit)} credit limit is available whenever you need instant airtime or data.
            </p>
            <button
              type="button"
              onClick={() => navigate('borrow')}
              className="mt-2 px-5 py-2 rounded-full bg-[#0E5BEA] text-white text-xs font-bold hover:bg-[#0B4BC7]"
            >
              Go to Borrow Services
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {activeRecords.map((rec) => {
              const remaining = rec.totalDue - rec.amountPaid;
              return (
                <div
                  key={rec.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        rec.status === 'Overdue'
                          ? 'bg-red-50 dark:bg-red-500/15 text-red-600 dark:text-red-400'
                          : 'bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400'
                      }`}
                    >
                      <RefreshCw className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display font-bold text-[15px] text-[var(--text-primary)]">
                          {rec.serviceType} · {rec.provider}
                        </p>
                        <span className="text-xs text-[var(--text-muted)] font-mono">
                          {rec.reference}
                        </span>
                        {rec.status === 'Overdue' && (
                          <span className="text-xs font-bold text-red-600 dark:text-red-400">
                            Overdue
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-1">
                        Recipient: <span className="font-medium text-[var(--text-secondary)] tabular-nums">{rec.recipient}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        Borrowed {rec.borrowedDate}
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span
                          className={`font-semibold ${
                            rec.status === 'Overdue'
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          Due {rec.dueDate}
                        </span>
                        {rec.penaltyFee && rec.penaltyFee > 0 ? (
                          <>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span className="font-semibold text-red-600 dark:text-red-400 tabular-nums">
                              Late Fee +{formatNaira(rec.penaltyFee)}
                            </span>
                          </>
                        ) : null}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5">
                    <div className="text-left sm:text-right">
                      <p className="text-[11px] text-[var(--text-muted)]">Remaining Due</p>
                      <p className="font-display font-extrabold text-lg text-[var(--text-primary)] tabular-nums">
                        {formatNaira(remaining)}
                      </p>
                      {rec.amountPaid > 0 && (
                        <p className="text-[11px] text-emerald-600 dark:text-emerald-400 tabular-nums">
                          Paid {formatNaira(rec.amountPaid)} of {formatNaira(rec.totalDue)}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => openRepayModal(rec)}
                      className="px-5 py-2.5 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white text-xs font-bold shadow-sm transition-colors whitespace-nowrap"
                    >
                      Repay Now
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {settledRecords.length > 0 && (
        <div className="bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none">
          <h2 className="font-display font-bold text-base text-[var(--text-primary)] mb-4">
            Repayment History
          </h2>
          <div className="divide-y divide-[var(--border-subtle)]">
            {settledRecords.map((rec) => (
              <div
                key={rec.id}
                className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-sm"
              >
                <div>
                  <p className="font-semibold text-[var(--text-primary)]">
                    {rec.serviceType} · {rec.provider}{' '}
                    <span className="text-xs font-mono text-[var(--text-muted)] ml-1">
                      {rec.reference}
                    </span>
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {rec.recipient} · Borrowed {rec.borrowedDate}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[var(--text-primary)] tabular-nums">
                    {formatNaira(rec.totalDue)}
                  </p>
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Settled</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {payingRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#041239]/60 backdrop-blur-[2px]">
          <form
            onSubmit={handleConfirmRepay}
            className="w-full max-w-md bg-[var(--bg-surface)] rounded-2xl shadow-2xl border border-[var(--border-subtle)] p-6 space-y-5"
          >
            <div>
              <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">
                Settle Repayment
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {payingRecord.serviceType} · {payingRecord.reference}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)] flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-[#0E5BEA] dark:text-blue-400" />
                <span>Wallet Balance</span>
              </span>
              <span className="font-bold text-[var(--text-primary)] tabular-nums">
                {formatNaira(walletBalance)}
              </span>
            </div>

            <div>
              <label htmlFor="repay-amt" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Repayment Amount (₦)
              </label>
              <input
                id="repay-amt"
                type="number"
                min={100}
                max={payingRecord.totalDue - payingRecord.amountPaid}
                value={customPayAmount}
                onChange={(e) => setCustomPayAmount(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-base font-bold text-[var(--text-primary)] tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  onClick={() =>
                    setCustomPayAmount(
                      String(Math.round((payingRecord.totalDue - payingRecord.amountPaid) / 2))
                    )
                  }
                  className="px-3 py-1 rounded-lg bg-[var(--bg-surface-muted)] hover:opacity-80 text-xs font-semibold text-[var(--text-primary)]"
                >
                  Pay 50%
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCustomPayAmount(
                      String(payingRecord.totalDue - payingRecord.amountPaid)
                    )
                  }
                  className="px-3 py-1 rounded-lg bg-blue-50 dark:bg-blue-500/15 hover:bg-blue-100 dark:hover:bg-blue-500/25 text-xs font-semibold text-[#0E5BEA] dark:text-blue-400"
                >
                  Pay Full ({formatNaira(payingRecord.totalDue - payingRecord.amountPaid)})
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs font-medium text-red-700 dark:text-red-400 flex items-center justify-between gap-3">
                <span>{error}</span>
                {error.toLowerCase().includes('wallet') && (
                  <button
                    type="button"
                    onClick={() => {
                      setPayingRecord(null);
                      setFundModalOpen(true);
                    }}
                    className="px-3 py-1 rounded-full bg-red-600 text-white font-semibold hover:bg-red-700 whitespace-nowrap shrink-0"
                  >
                    Fund Wallet
                  </button>
                )}
              </div>
            )}

            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setPayingRecord(null)}
                className="flex-1 py-2.5 px-4 rounded-full border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white text-xs font-bold"
              >
                Confirm Payment
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
