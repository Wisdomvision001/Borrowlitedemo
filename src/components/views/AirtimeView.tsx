import React, { useEffect, useState } from 'react';
import { CheckCircle2, Handshake, ShieldCheck, Smartphone, UserCheck, Wallet } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatNaira, NETWORK_PROVIDERS } from '../../data/mockData';
import { NetworkId } from '../../types';

const PRESET_AMOUNTS = [100, 200, 500, 1000, 2000, 5000];

export const AirtimeView: React.FC = () => {
  const {
    walletBalance,
    availableCreditLimit,
    beneficiaries,
    purchaseAirtime,
    borrowService,
    requestPinConfirmation,
    setSelectedReceipt,
    setFundModalOpen,
    routePrefill,
    clearPrefill,
  } = useApp();

  const [network, setNetwork] = useState<NetworkId>('mtn');
  const [phone, setPhone] = useState('0803 452 8910');
  const [amountInput, setAmountInput] = useState('1000');
  const [payMode, setPayMode] = useState<'wallet' | 'borrow'>('wallet');
  const [saveBen, setSaveBen] = useState(false);
  const [benLabel, setBenLabel] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (routePrefill) {
      if (
        routePrefill.provider &&
        ['mtn', 'airtel', 'glo', '9mobile'].includes(routePrefill.provider.toLowerCase())
      ) {
        setNetwork(routePrefill.provider.toLowerCase() as NetworkId);
      }
      if (routePrefill.accountNumber) setPhone(routePrefill.accountNumber);
      if (routePrefill.amount) setAmountInput(String(routePrefill.amount));
      clearPrefill();
    }
  }, [routePrefill, clearPrefill]);

  const phoneBeneficiaries = beneficiaries.filter((b) => b.type === 'phone');
  const amount = Number(amountInput) || 0;
  const borrowFee = payMode === 'borrow' ? Math.round(amount * 0.1) : 0;
  const totalBorrowDue = amount + borrowFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanedPhone = phone.trim();
    if (cleanedPhone.replace(/\s+/g, '').length < 10) {
      setError('Enter a valid 11-digit mobile number.');
      return;
    }
    if (amount < 50) {
      setError('Minimum airtime amount is ₦50.00.');
      return;
    }

    if (payMode === 'wallet') {
      if (amount > walletBalance) {
        setError('Insufficient wallet balance. Fund your wallet or use Borrow Airtime.');
        return;
      }
      requestPinConfirmation({
        title: 'Confirm Airtime Purchase',
        subtitle: 'Authorize payment from your wallet',
        amount,
        details: [
          { label: 'Network', value: network.toUpperCase() },
          { label: 'Phone Number', value: cleanedPhone },
          { label: 'Payment Method', value: 'Wallet Balance' },
        ],
        onConfirm: () => {
          const res = purchaseAirtime({
            provider: network,
            phone: cleanedPhone,
            amount,
            saveBeneficiary: saveBen,
            beneficiaryLabel: benLabel,
          });
          if (!res.ok) {
            setError(res.error ?? 'Unable to complete purchase.');
            return;
          }
          if (res.transaction) setSelectedReceipt(res.transaction);
        },
      });
    } else {
      if (totalBorrowDue > availableCreditLimit) {
        setError(
          `Requested total (${formatNaira(totalBorrowDue)}) exceeds your available credit limit (${formatNaira(availableCreditLimit)}).`
        );
        return;
      }
      requestPinConfirmation({
        title: 'Confirm Airtime Credit',
        subtitle: '14-day instant credit terms',
        amount: totalBorrowDue,
        details: [
          { label: 'Network', value: network.toUpperCase() },
          { label: 'Recipient', value: cleanedPhone },
          { label: 'Principal + 10% Fee', value: `${formatNaira(amount)} + ${formatNaira(borrowFee)}` },
        ],
        onConfirm: () => {
          const res = borrowService({
            serviceType: 'Airtime Credit',
            provider: network,
            recipient: cleanedPhone,
            principal: amount,
            fee: borrowFee,
          });
          if (!res.ok) {
            setError(res.error ?? 'Unable to complete borrowing.');
            return;
          }
          if (res.transaction) setSelectedReceipt(res.transaction);
        },
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-[28px] text-[var(--text-primary)]">
            Buy Airtime
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            Instant airtime top-up from your wallet or on 14-day credit.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 shadow-sm dark:shadow-none">
          <Wallet className="w-4 h-4 text-[#0E5BEA] dark:text-blue-400" />
          <span className="text-[var(--text-muted)]">Wallet:</span>
          <span className="font-bold text-[var(--text-primary)] tabular-nums">
            {formatNaira(walletBalance)}
          </span>
          <button
            type="button"
            onClick={() => setFundModalOpen(true)}
            className="ml-1 text-[#0E5BEA] dark:text-blue-400 font-semibold hover:underline whitespace-nowrap"
          >
            + Fund
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none space-y-6"
        >
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
              Payment Method
            </label>
            <div className="grid grid-cols-2 gap-2.5 p-1 bg-[var(--bg-surface-muted)] rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setPayMode('wallet');
                  setError(null);
                }}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-[13px] font-semibold transition-all ${
                  payMode === 'wallet'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Wallet className="w-4 h-4 text-[#0E5BEA] dark:text-blue-400" />
                <span>Pay from Wallet</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPayMode('borrow');
                  setError(null);
                }}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-[13px] font-semibold transition-all ${
                  payMode === 'borrow'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Handshake className="w-4 h-4 text-[#0E5BEA] dark:text-blue-400" />
                <span>Borrow Airtime</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
              Select Network
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {NETWORK_PROVIDERS.map((prov) => {
                const active = network === prov.id;
                return (
                  <button
                    key={prov.id}
                    type="button"
                    onClick={() => setNetwork(prov.id)}
                    className={`relative flex items-center justify-center gap-2 py-3 px-3 rounded-xl border text-sm font-bold transition-all ${
                      active
                        ? 'border-[#0E5BEA] dark:border-blue-500 bg-blue-50/70 dark:bg-blue-500/15 text-[var(--text-primary)] ring-1 ring-[#0E5BEA] dark:ring-blue-500'
                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]'
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${prov.dotColor}`} />
                    <span>{prov.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="airtime-phone" className="text-xs font-semibold text-[var(--text-secondary)]">
                Phone Number
              </label>
              {phoneBeneficiaries.length > 0 && (
                <span className="text-[11px] text-[var(--text-muted)]">Quick select saved line</span>
              )}
            </div>
            <div className="relative">
              <Smartphone className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="airtime-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0803 000 0000"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm font-semibold text-[var(--text-primary)] tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {phoneBeneficiaries.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2.5">
                {phoneBeneficiaries.map((ben) => (
                  <button
                    key={ben.id}
                    type="button"
                    onClick={() => {
                      setPhone(ben.accountNumber);
                      if (['mtn', 'airtel', 'glo', '9mobile'].includes(ben.provider)) {
                        setNetwork(ben.provider as NetworkId);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[var(--bg-surface-muted)] hover:bg-blue-50 dark:hover:bg-blue-500/15 text-xs font-medium text-[var(--text-primary)] transition-colors"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-[#0E5BEA] dark:text-blue-400" />
                    <span>{ben.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="airtime-amount" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Amount (₦)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-[var(--text-muted)]">
                ₦
              </span>
              <input
                id="airtime-amount"
                type="number"
                min={50}
                step={50}
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-base font-bold text-[var(--text-primary)] tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-2.5">
              {PRESET_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAmountInput(String(amt))}
                  className={`py-2 px-2 rounded-lg text-xs font-bold border tabular-nums transition-colors ${
                    amount === amt
                      ? 'border-[#0E5BEA] dark:border-blue-500 bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]'
                  }`}
                >
                  {formatNaira(amt, false)}
                </button>
              ))}
            </div>
          </div>

          {payMode === 'wallet' && (
            <div className="pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={saveBen}
                  onChange={(e) => setSaveBen(e.target.checked)}
                  className="rounded border-slate-300 dark:border-slate-600 text-[#0E5BEA] focus:ring-blue-500"
                />
                <span>Save this number to Beneficiaries</span>
              </label>
              {saveBen && (
                <input
                  type="text"
                  value={benLabel}
                  onChange={(e) => setBenLabel(e.target.value)}
                  placeholder="Beneficiary nickname (e.g. Mom's MTN)"
                  className="mt-2 w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              )}
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs font-medium text-red-700 dark:text-red-400 flex items-center justify-between gap-3">
              <span>{error}</span>
              {error.toLowerCase().includes('wallet') && (
                <button
                  type="button"
                  onClick={() => setFundModalOpen(true)}
                  className="px-3 py-1 rounded-full bg-red-600 text-white font-semibold hover:bg-red-700 whitespace-nowrap shrink-0"
                >
                  Fund Wallet
                </button>
              )}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 px-6 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white text-sm font-bold shadow-[0_8px_20px_rgba(14,91,234,0.28)] transition-colors"
          >
            {payMode === 'wallet'
              ? `Buy ${formatNaira(amount)} Airtime`
              : `Borrow ${formatNaira(amount)} Airtime Now`}
          </button>
        </form>

        <div className="lg:col-span-5 space-y-4">
          <div className="bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none space-y-4">
            <h2 className="font-display font-bold text-base text-[var(--text-primary)]">
              Order Summary
            </h2>
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-[var(--text-muted)]">Service</dt>
                <dd className="font-semibold text-[var(--text-primary)]">
                  {payMode === 'wallet' ? 'Airtime Recharge' : 'Airtime Credit (14 Days)'}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[var(--text-muted)]">Network</dt>
                <dd className="font-semibold text-[var(--text-primary)] uppercase">{network}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[var(--text-muted)]">Recipient</dt>
                <dd className="font-semibold text-[var(--text-primary)] tabular-nums">{phone || '—'}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-[var(--text-muted)]">Airtime Value</dt>
                <dd className="font-semibold text-[var(--text-primary)] tabular-nums">
                  {formatNaira(amount)}
                </dd>
              </div>
              {payMode === 'borrow' && (
                <div className="flex items-center justify-between">
                  <dt className="text-[var(--text-muted)]">Service Fee (10%)</dt>
                  <dd className="font-semibold text-[var(--text-primary)] tabular-nums">
                    {formatNaira(borrowFee)}
                  </dd>
                </div>
              )}
              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
                <dt className="font-semibold text-[var(--text-primary)]">
                  {payMode === 'wallet' ? 'Total Debit' : 'Total Repayment Due'}
                </dt>
                <dd className="font-display font-extrabold text-xl text-[#0E5BEA] dark:text-blue-400 tabular-nums">
                  {formatNaira(payMode === 'wallet' ? amount : totalBorrowDue)}
                </dd>
              </div>
            </dl>

            {payMode === 'borrow' && (
              <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 text-xs text-[var(--text-secondary)] flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#0E5BEA] dark:text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-[var(--text-primary)]">Available Credit Limit: </span>
                  <span className="font-bold tabular-nums">{formatNaira(availableCreditLimit)}</span>
                  <p className="text-[var(--text-muted)] mt-0.5">
                    Airtime is delivered immediately. Repayment is due in 14 days.
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] pt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Instant automated delivery with downloadable receipt.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
