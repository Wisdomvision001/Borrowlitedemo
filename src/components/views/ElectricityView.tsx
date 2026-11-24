import React, { useEffect, useState } from 'react';
import { CheckCircle2, Search, UserCheck, Wallet, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ELECTRICITY_PROVIDERS, formatNaira } from '../../data/mockData';
import { SkeletonBox } from '../Skeletons';

const PRESET_AMOUNTS = [1000, 2500, 5000, 10000, 15000, 25000];

export const ElectricityView: React.FC = () => {
  const {
    walletBalance,
    beneficiaries,
    payElectricity,
    requestPinConfirmation,
    setSelectedReceipt,
    setFundModalOpen,
    routePrefill,
    clearPrefill,
  } = useApp();

  const [providerId, setProviderId] = useState('ikedc');
  const [meterType, setMeterType] = useState<'Prepaid' | 'Postpaid'>('Prepaid');
  const [meterNumber, setMeterNumber] = useState('45029183746');
  const [verifiedCustomer, setVerifiedCustomer] = useState<string | null>(
    'JOHN DOE · 14 ADMIRALTY WAY, LEKKI'
  );
  const [amountInput, setAmountInput] = useState('3500');
  const [saveBen, setSaveBen] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (routePrefill) {
      if (routePrefill.provider) {
        const match = ELECTRICITY_PROVIDERS.find(
          (p) =>
            p.id === routePrefill.provider?.toLowerCase() ||
            p.shortName.toLowerCase() === routePrefill.provider?.toLowerCase()
        );
        if (match) setProviderId(match.id);
      }
      if (routePrefill.accountNumber) {
        setMeterNumber(routePrefill.accountNumber.replace(/\s+/g, ''));
        setVerifiedCustomer('JOHN DOE · VERIFIED ACCOUNT');
      }
      if (routePrefill.amount) setAmountInput(String(routePrefill.amount));
      if (routePrefill.meterType) setMeterType(routePrefill.meterType);
      clearPrefill();
    }
  }, [routePrefill, clearPrefill]);

  const meterBeneficiaries = beneficiaries.filter((b) => b.type === 'electricity');
  const selectedProvider =
    ELECTRICITY_PROVIDERS.find((p) => p.id === providerId) || ELECTRICITY_PROVIDERS[0];
  const amount = Number(amountInput) || 0;
  const estimatedKwh = (amount / 72.5).toFixed(1);

  const handleVerifyMeter = () => {
    setError(null);
    const cleaned = meterNumber.replace(/\s+/g, '');
    if (cleaned.length < 8) {
      setVerifiedCustomer(null);
      setError('Enter at least 8 digits to verify your meter number.');
      return;
    }
    setVerifiedCustomer(null);
    setIsVerifying(true);
    window.setTimeout(() => {
      const benMatch = meterBeneficiaries.find(
        (b) => b.accountNumber.replace(/\s+/g, '') === cleaned
      );
      if (benMatch?.customerName) {
        setVerifiedCustomer(benMatch.customerName);
      } else {
        setVerifiedCustomer(`RESIDENTIAL ACCOUNT · METER ${cleaned.slice(-4)}`);
      }
      setIsVerifying(false);
    }, 450);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (meterNumber.replace(/\s+/g, '').length < 8) {
      setError('Please enter a valid meter number.');
      return;
    }
    if (amount < 500) {
      setError('Minimum electricity payment is ₦500.00.');
      return;
    }
    if (amount > walletBalance) {
      setError('Insufficient wallet balance. Please fund your wallet to continue.');
      return;
    }

    requestPinConfirmation({
      title: 'Confirm Electricity Payment',
      subtitle: `${selectedProvider.shortName} · ${meterType} Meter`,
      amount,
      details: [
        { label: 'DisCo', value: `${selectedProvider.shortName} (${selectedProvider.name})` },
        { label: 'Meter Number', value: meterNumber.trim() },
        { label: 'Estimated Units', value: `~ ${estimatedKwh} kWh` },
      ],
      onConfirm: () => {
        const res = payElectricity({
          provider: selectedProvider.shortName,
          meterNumber: meterNumber.trim(),
          meterType,
          customerName: verifiedCustomer || 'Verified Customer',
          amount,
          saveBeneficiary: saveBen,
        });
        if (!res.ok) {
          setError(res.error ?? 'Payment failed.');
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
            Pay Electricity Bill
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            Instant prepaid meter tokens and postpaid bill settlement across DisCos.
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
            className="ml-1 text-[#0E5BEA] dark:text-blue-400 font-semibold hover:underline"
          >
            + Fund
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none space-y-5"
        >
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
              Distribution Company (DisCo)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {ELECTRICITY_PROVIDERS.map((disco) => {
                const active = providerId === disco.id;
                return (
                  <button
                    key={disco.id}
                    type="button"
                    onClick={() => setProviderId(disco.id)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      active
                        ? 'border-[#0E5BEA] dark:border-blue-500 bg-blue-50/70 dark:bg-blue-500/15 ring-1 ring-[#0E5BEA] dark:ring-blue-500'
                        : 'border-[var(--border-subtle)] hover:bg-[var(--bg-surface-subtle)]'
                    }`}
                  >
                    <p className="font-display font-bold text-sm text-[var(--text-primary)]">
                      {disco.shortName}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">
                      {disco.name}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
              Meter Type
            </label>
            <div className="grid grid-cols-2 gap-2.5 p-1 bg-[var(--bg-surface-muted)] rounded-xl">
              {(['Prepaid', 'Postpaid'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setMeterType(t)}
                  className={`py-2 px-3 rounded-lg text-[13px] font-semibold transition-all ${
                    meterType === t
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t} Meter
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="meter-number" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Meter Number
            </label>
            <div className="flex gap-2">
              <input
                id="meter-number"
                type="text"
                value={meterNumber}
                onChange={(e) => {
                  setMeterNumber(e.target.value);
                  setVerifiedCustomer(null);
                }}
                placeholder="Enter 11-digit meter number"
                className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm font-semibold text-[var(--text-primary)] font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <button
                type="button"
                onClick={handleVerifyMeter}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-muted)] text-xs font-semibold text-[var(--text-primary)] transition-colors whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Verify Meter</span>
              </button>
            </div>

            {isVerifying && (
              <div className="mt-2.5 p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center gap-2.5">
                <SkeletonBox className="w-4 h-4 rounded-full shrink-0" />
                <SkeletonBox className="h-3.5 w-56" />
              </div>
            )}

            {!isVerifying && verifiedCustomer && (
              <div className="mt-2.5 p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="font-semibold">{verifiedCustomer}</span>
              </div>
            )}

            {meterBeneficiaries.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2.5">
                {meterBeneficiaries.map((ben) => (
                  <button
                    key={ben.id}
                    type="button"
                    onClick={() => {
                      setMeterNumber(ben.accountNumber);
                      setProviderId(ben.provider);
                      if (ben.meterType) setMeterType(ben.meterType);
                      setVerifiedCustomer(ben.customerName || ben.label);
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
            <label htmlFor="elec-amount" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Amount (₦)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-[var(--text-muted)]">
                ₦
              </span>
              <input
                id="elec-amount"
                type="number"
                min={500}
                step={100}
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

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] cursor-pointer">
            <input
              type="checkbox"
              checked={saveBen}
              onChange={(e) => setSaveBen(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-600 text-[#0E5BEA] focus:ring-blue-500"
            />
            <span>Save meter number to Beneficiaries</span>
          </label>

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
            Pay {formatNaira(amount)} Electricity Bill
          </button>
        </form>

        <div className="lg:col-span-5 bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-500 dark:text-amber-400 flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-[var(--text-primary)]">
                Payment Summary
              </h2>
              <p className="text-xs text-[var(--text-muted)]">{selectedProvider.region}</p>
            </div>
          </div>

          <dl className="space-y-3 text-sm pt-2">
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">DisCo</dt>
              <dd className="font-semibold text-[var(--text-primary)]">
                {selectedProvider.shortName} ({selectedProvider.name})
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Meter Type</dt>
              <dd className="font-semibold text-[var(--text-primary)]">{meterType}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Meter Number</dt>
              <dd className="font-mono font-semibold text-[var(--text-primary)]">{meterNumber || '—'}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Estimated Units</dt>
              <dd className="font-semibold text-[var(--text-primary)] tabular-nums">~ {estimatedKwh} kWh</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Convenience Fee</dt>
              <dd className="font-semibold text-emerald-600 dark:text-emerald-400">₦0.00</dd>
            </div>
            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
              <dt className="font-semibold text-[var(--text-primary)]">Total Payable</dt>
              <dd className="font-display font-extrabold text-xl text-[#0E5BEA] dark:text-blue-400 tabular-nums">
                {formatNaira(amount)}
              </dd>
            </div>
          </dl>

          {meterType === 'Prepaid' && (
            <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/30 text-xs text-amber-900 dark:text-amber-300">
              Your 20-digit STS prepaid meter token will appear immediately on the receipt and in your transaction history.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
