import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Search, Tv, UserCheck, Wallet } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CABLE_PACKAGES, CABLE_PROVIDERS, formatNaira } from '../../data/mockData';
import { SkeletonBox } from '../Skeletons';

export const CableTVView: React.FC = () => {
  const {
    walletBalance,
    beneficiaries,
    payCableTV,
    requestPinConfirmation,
    setSelectedReceipt,
    setFundModalOpen,
    routePrefill,
    clearPrefill,
  } = useApp();

  const [providerId, setProviderId] = useState('dstv');
  const [smartcard, setSmartcard] = useState('7029481023');
  const [verifiedName, setVerifiedName] = useState<string | null>('JOHN DOE');
  const [packageId, setPackageId] = useState('dstv-confam');
  const [months, setMonths] = useState(1);
  const [saveBen, setSaveBen] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (routePrefill) {
      if (routePrefill.provider) {
        const found = CABLE_PROVIDERS.find(
          (p) =>
            p.id === routePrefill.provider?.toLowerCase() ||
            p.name.toLowerCase() === routePrefill.provider?.toLowerCase()
        );
        if (found) {
          setProviderId(found.id);
          const firstPkg = CABLE_PACKAGES.find((pk) => pk.providerId === found.id);
          if (firstPkg) setPackageId(firstPkg.id);
        }
      }
      if (routePrefill.accountNumber) {
        setSmartcard(routePrefill.accountNumber);
        setVerifiedName('JOHN DOE');
      }
      clearPrefill();
    }
  }, [routePrefill, clearPrefill]);

  const cableBeneficiaries = beneficiaries.filter((b) => b.type === 'cable');
  const providerPackages = useMemo(
    () => CABLE_PACKAGES.filter((p) => p.providerId === providerId),
    [providerId]
  );

  const selectedProvider =
    CABLE_PROVIDERS.find((p) => p.id === providerId) || CABLE_PROVIDERS[0];
  const selectedPackage =
    providerPackages.find((p) => p.id === packageId) || providerPackages[0];

  const totalAmount = (selectedPackage?.monthlyPrice ?? 0) * months;

  const handleVerifySmartcard = () => {
    setError(null);
    const cleaned = smartcard.replace(/\s+/g, '');
    if (cleaned.length < 8) {
      setVerifiedName(null);
      setError('Enter a valid smartcard or IUC number.');
      return;
    }
    setVerifiedName(null);
    setIsVerifying(true);
    window.setTimeout(() => {
      const benMatch = cableBeneficiaries.find((b) => b.accountNumber === cleaned);
      setVerifiedName(benMatch?.customerName || `SUBSCRIBER · ${cleaned.slice(-4)}`);
      setIsVerifying(false);
    }, 450);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedPackage) return;
    if (smartcard.replace(/\s+/g, '').length < 8) {
      setError('Enter a valid smartcard / IUC number.');
      return;
    }
    if (totalAmount > walletBalance) {
      setError('Insufficient wallet balance. Please fund your wallet to continue.');
      return;
    }

    requestPinConfirmation({
      title: 'Confirm Cable TV Renewal',
      subtitle: `${selectedProvider.name} · ${selectedPackage.name}`,
      amount: totalAmount,
      details: [
        { label: 'Provider', value: selectedProvider.name },
        { label: 'Smartcard / IUC', value: smartcard.trim() },
        { label: 'Bouquet & Duration', value: `${selectedPackage.name} (${months} mo)` },
      ],
      onConfirm: () => {
        const res = payCableTV({
          provider: selectedProvider.name,
          smartcard: smartcard.trim(),
          packageName: selectedPackage.name,
          customerName: verifiedName || 'Subscriber',
          months,
          amount: totalAmount,
          saveBeneficiary: saveBen,
        });
        if (!res.ok) {
          setError(res.error ?? 'Subscription payment failed.');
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
            Pay Cable TV
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            Instant bouquet renewal and upgrades for DStv, GOtv, StarTimes, and Showmax.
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
              Select Provider
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {CABLE_PROVIDERS.map((prov) => {
                const active = providerId === prov.id;
                return (
                  <button
                    key={prov.id}
                    type="button"
                    onClick={() => {
                      setProviderId(prov.id);
                      const first = CABLE_PACKAGES.find((p) => p.providerId === prov.id);
                      if (first) setPackageId(first.id);
                    }}
                    className={`py-3 px-3 rounded-xl border text-sm font-bold transition-all ${
                      active
                        ? 'border-[#0E5BEA] dark:border-blue-500 bg-blue-50/70 dark:bg-blue-500/15 text-[var(--text-primary)] ring-1 ring-[#0E5BEA] dark:ring-blue-500'
                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]'
                    }`}
                  >
                    {prov.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="smartcard" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Smartcard / IUC Number
            </label>
            <div className="flex gap-2">
              <input
                id="smartcard"
                type="text"
                value={smartcard}
                onChange={(e) => {
                  setSmartcard(e.target.value);
                  setVerifiedName(null);
                }}
                placeholder="Enter smartcard or IUC number"
                className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm font-semibold text-[var(--text-primary)] font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
              <button
                type="button"
                onClick={handleVerifySmartcard}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-muted)] text-xs font-semibold text-[var(--text-primary)] transition-colors whitespace-nowrap"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Verify</span>
              </button>
            </div>

            {isVerifying && (
              <div className="mt-2.5 p-3 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center gap-2.5">
                <SkeletonBox className="w-4 h-4 rounded-full shrink-0" />
                <SkeletonBox className="h-3.5 w-44" />
              </div>
            )}

            {!isVerifying && verifiedName && (
              <div className="mt-2.5 p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="font-semibold">Subscriber: {verifiedName}</span>
              </div>
            )}

            {cableBeneficiaries.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2.5">
                {cableBeneficiaries.map((ben) => (
                  <button
                    key={ben.id}
                    type="button"
                    onClick={() => {
                      setSmartcard(ben.accountNumber);
                      setProviderId(ben.provider);
                      const first = CABLE_PACKAGES.find((p) => p.providerId === ben.provider);
                      if (first) setPackageId(first.id);
                      setVerifiedName(ben.customerName || ben.label);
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
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
              Choose Bouquet
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {providerPackages.map((pkg) => {
                const active = selectedPackage?.id === pkg.id;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => setPackageId(pkg.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      active
                        ? 'border-[#0E5BEA] dark:border-blue-500 bg-blue-50/70 dark:bg-blue-500/15 ring-1 ring-[#0E5BEA] dark:ring-blue-500'
                        : 'border-[var(--border-subtle)] hover:bg-[var(--bg-surface-subtle)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-sm text-[var(--text-primary)]">
                        {pkg.name}
                      </span>
                      <span className="font-bold text-xs text-[#0E5BEA] dark:text-blue-400 tabular-nums">
                        {formatNaira(pkg.monthlyPrice, false)}/mo
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-1">{pkg.channels}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
              Subscription Duration
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[1, 3, 6, 12].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMonths(m)}
                  className={`py-2 px-2 rounded-xl border text-xs font-bold transition-colors ${
                    months === m
                      ? 'border-[#0E5BEA] dark:border-blue-500 bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]'
                  }`}
                >
                  {m} Month{m > 1 ? 's' : ''}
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
            <span>Save decoder to Beneficiaries</span>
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
            Renew {selectedPackage?.name} · {formatNaira(totalAmount)}
          </button>
        </form>

        <div className="lg:col-span-5 bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Tv className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-[var(--text-primary)]">
                Subscription Summary
              </h2>
              <p className="text-xs text-[var(--text-muted)]">Auto-reconnects within 30 seconds</p>
            </div>
          </div>

          <dl className="space-y-3 text-sm pt-2">
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Provider</dt>
              <dd className="font-semibold text-[var(--text-primary)]">{selectedProvider.name}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Smartcard / IUC</dt>
              <dd className="font-mono font-semibold text-[var(--text-primary)]">{smartcard || '—'}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Bouquet</dt>
              <dd className="font-semibold text-[var(--text-primary)]">{selectedPackage?.name}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Duration</dt>
              <dd className="font-semibold text-[var(--text-primary)]">
                {months} Month{months > 1 ? 's' : ''}
              </dd>
            </div>
            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
              <dt className="font-semibold text-[var(--text-primary)]">Total Payable</dt>
              <dd className="font-display font-extrabold text-xl text-[#0E5BEA] dark:text-blue-400 tabular-nums">
                {formatNaira(totalAmount)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
};
