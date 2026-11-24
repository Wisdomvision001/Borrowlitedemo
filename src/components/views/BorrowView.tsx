import React, { useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Calendar,
  CheckCircle2,
  Handshake,
  Lock,
  ShieldCheck,
  Smartphone,
  Wifi,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  CREDIT_TIERS,
  DATA_PLANS,
  formatFutureDate,
  formatNaira,
  NETWORK_PROVIDERS,
} from '../../data/mockData';
import { NetworkId } from '../../types';

const BORROW_AIRTIME_AMOUNTS = [500, 1000, 2000, 3000, 4500];

export const BorrowView: React.FC = () => {
  const {
    userProfile,
    borrowings,
    totalCreditLimit,
    activeBorrowingTotal,
    availableCreditLimit,
    usedCreditPercent,
    borrowService,
    upgradeCreditTier,
    requestPinConfirmation,
    setSelectedReceipt,
    navigate,
  } = useApp();

  const [serviceType, setServiceType] = useState<'Airtime Credit' | 'Data Credit'>('Airtime Credit');
  const [network, setNetwork] = useState<NetworkId>('mtn');
  const [phone, setPhone] = useState('0803 452 8910');
  const [principalInput, setPrincipalInput] = useState('1000');
  const [selectedPlanId, setSelectedPlanId] = useState('mtn-3');
  const [error, setError] = useState<string | null>(null);

  const networkPlans = DATA_PLANS.filter((p) => p.network === network && p.price <= 5000);
  const activePlan =
    networkPlans.find((p) => p.id === selectedPlanId) || networkPlans[0];

  const principal =
    serviceType === 'Airtime Credit'
      ? Number(principalInput) || 0
      : activePlan?.price ?? 0;
  const fee = Math.round(principal * 0.1);
  const totalDue = principal + fee;
  const dueDate = formatFutureDate(14);
  const exceedsLimit = totalDue > availableCreditLimit;

  const [tierError, setTierError] = useState<string | null>(null);

  const settledRepaymentsCount = borrowings.filter((b) => b.status === 'Settled').length;
  const nextTier = CREDIT_TIERS.find((t) => t.level === userProfile.creditTierLevel + 1);
  const canUpgradeTier = Boolean(
    nextTier &&
      (userProfile.creditScore >= nextTier.minScore ||
        settledRepaymentsCount >= nextTier.minRepayments)
  );
  const scorePercent = Math.min(100, Math.max(0, Math.round(((userProfile.creditScore - 500) / 350) * 100)));

  const handleUpgradeTier = () => {
    setTierError(null);
    const res = upgradeCreditTier();
    if (!res.ok) {
      setTierError(res.error ?? 'Unable to upgrade credit tier yet.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (phone.replace(/\s+/g, '').length < 10) {
      setError('Enter a valid 11-digit recipient phone number.');
      return;
    }
    if (principal < 100) {
      setError('Minimum borrowing principal is ₦100.00.');
      return;
    }
    if (exceedsLimit) {
      setError(
        `Total due (${formatNaira(totalDue)}) exceeds your available credit limit (${formatNaira(availableCreditLimit)}).`
      );
      return;
    }

    requestPinConfirmation({
      title: `Confirm ${serviceType}`,
      subtitle: '14-day instant credit disbursement',
      amount: totalDue,
      details: [
        { label: 'Network', value: network.toUpperCase() },
        { label: 'Recipient', value: phone.trim() },
        { label: 'Principal + 10% Fee', value: `${formatNaira(principal)} + ${formatNaira(fee)}` },
        { label: 'Due Date', value: dueDate },
      ],
      onConfirm: () => {
        const res = borrowService({
          serviceType,
          provider: network,
          recipient: phone.trim(),
          principal,
          fee,
          bundleLabel: serviceType === 'Data Credit' ? activePlan?.name : undefined,
        });

        if (!res.ok) {
          setError(res.error ?? 'Unable to issue credit.');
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
            Borrow Services
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            Instant airtime and data on credit — zero collateral, 14-day repayment window.
          </p>
        </div>
        {activeBorrowingTotal > 0 && (
          <button
            type="button"
            onClick={() => navigate('repayments')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-blue-300 dark:hover:border-blue-500 text-xs font-semibold text-[#0E5BEA] dark:text-blue-400 shadow-sm dark:shadow-none transition-colors whitespace-nowrap"
          >
            <span>Manage Active Repayment ({formatNaira(activeBorrowingTotal)})</span>
          </button>
        )}
      </div>

      {/* Credit Limit Overview Strip */}
      <div className="bg-[var(--bg-surface)] rounded-2xl p-5 sm:p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[var(--text-muted)]">Credit Utilization</p>
            <div className="flex items-baseline gap-3">
              <span className="font-display font-extrabold text-2xl text-[var(--text-primary)] tabular-nums">
                {formatNaira(availableCreditLimit)}
              </span>
              <span className="text-xs text-[var(--text-muted)] tabular-nums">
                available of {formatNaira(totalCreditLimit)} limit
              </span>
            </div>
          </div>

          <div className="w-full md:w-80 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-muted)]">Used: {formatNaira(activeBorrowingTotal)}</span>
              <span className="font-bold text-[#0E5BEA] dark:text-blue-400 tabular-nums">{usedCreditPercent}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0E5BEA] transition-all duration-300"
                style={{ width: `${usedCreditPercent}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none space-y-5"
        >
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
              What would you like to borrow?
            </label>
            <div className="grid grid-cols-2 gap-2.5 p-1 bg-[var(--bg-surface-muted)] rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setServiceType('Airtime Credit');
                  setError(null);
                }}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-[13px] font-semibold transition-all ${
                  serviceType === 'Airtime Credit'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Smartphone className="w-4 h-4 text-[#0E5BEA] dark:text-blue-400" />
                <span>Borrow Airtime</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setServiceType('Data Credit');
                  setError(null);
                }}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-[13px] font-semibold transition-all ${
                  serviceType === 'Data Credit'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Wifi className="w-4 h-4 text-[#0E5BEA] dark:text-blue-400" />
                <span>Borrow Data</span>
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
                    onClick={() => {
                      setNetwork(prov.id);
                      const first = DATA_PLANS.find((p) => p.network === prov.id && p.price <= 5000);
                      if (first) setSelectedPlanId(first.id);
                    }}
                    className={`flex items-center justify-center gap-2 py-3 px-3 rounded-xl border text-sm font-bold transition-all ${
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
            <label htmlFor="borrow-phone" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Recipient Phone Number
            </label>
            <input
              id="borrow-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0803 000 0000"
              className="w-full px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm font-semibold text-[var(--text-primary)] tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {serviceType === 'Airtime Credit' ? (
            <div>
              <label htmlFor="borrow-amount" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
                Airtime Principal (₦)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-[var(--text-muted)]">
                  ₦
                </span>
                <input
                  id="borrow-amount"
                  type="number"
                  min={100}
                  step={100}
                  value={principalInput}
                  onChange={(e) => setPrincipalInput(e.target.value)}
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-base font-bold text-[var(--text-primary)] tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 mt-2.5">
                {BORROW_AIRTIME_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setPrincipalInput(String(amt))}
                    className={`py-2 px-2 rounded-lg text-xs font-bold border tabular-nums transition-colors ${
                      Number(principalInput) === amt
                        ? 'border-[#0E5BEA] dark:border-blue-500 bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400'
                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]'
                    }`}
                  >
                    {formatNaira(amt, false)}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
                Select Data Bundle on Credit
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {networkPlans.map((plan) => {
                  const active = activePlan?.id === plan.id;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`p-3.5 rounded-xl border text-left transition-all ${
                        active
                          ? 'border-[#0E5BEA] dark:border-blue-500 bg-blue-50/70 dark:bg-blue-500/15 ring-1 ring-[#0E5BEA] dark:ring-blue-500'
                          : 'border-[var(--border-subtle)] hover:bg-[var(--bg-surface-subtle)]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display font-bold text-sm text-[var(--text-primary)]">
                          {plan.volume}
                        </span>
                        <span className="text-xs font-bold text-[#0E5BEA] dark:text-blue-400 tabular-nums">
                          {formatNaira(plan.price, false)}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-1">
                        {plan.name} · {plan.validity}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {exceedsLimit && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs font-medium text-amber-800 dark:text-amber-300">
              Total due ({formatNaira(totalDue)}) exceeds your available credit limit ({formatNaira(availableCreditLimit)}). Reduce the amount or repay an active balance first.
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs font-medium text-red-700 dark:text-red-400">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={exceedsLimit || availableCreditLimit < 100}
            className="w-full py-3 px-6 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] disabled:opacity-50 text-white text-sm font-bold shadow-[0_8px_20px_rgba(14,91,234,0.28)] transition-colors"
          >
            Confirm & Receive {serviceType}
          </button>
        </form>

        <div className="lg:col-span-5 bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400 flex items-center justify-center">
              <Handshake className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-[var(--text-primary)]">
                Credit Breakdown
              </h2>
              <p className="text-xs text-[var(--text-muted)]">Transparent repayment terms</p>
            </div>
          </div>

          <dl className="space-y-3 text-sm pt-2">
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Credit Type</dt>
              <dd className="font-semibold text-[var(--text-primary)]">{serviceType}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Principal Value</dt>
              <dd className="font-semibold text-[var(--text-primary)] tabular-nums">
                {formatNaira(principal)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Service Fee (10%)</dt>
              <dd className="font-semibold text-[var(--text-primary)] tabular-nums">
                {formatNaira(fee)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>Repayment Due Date</span>
              </dt>
              <dd className="font-semibold text-[var(--text-primary)]">{dueDate}</dd>
            </div>
            <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
              <dt className="font-semibold text-[var(--text-primary)]">Total Repayment Due</dt>
              <dd className="font-display font-extrabold text-xl text-[#0E5BEA] dark:text-blue-400 tabular-nums">
                {formatNaira(totalDue)}
              </dd>
            </div>
          </dl>

          <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Instant Credit Limit Restoration</span>
            </div>
            <p>
              Repaying on or before {dueDate} immediately restores your available credit limit and keeps your account eligible for higher tiers.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>No hidden charges or daily compounding penalties.</span>
          </div>
        </div>
      </div>

      {/* Credit Tier & Limit Progression */}
      <div className="bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-[var(--text-primary)]">
                Credit Tier & Limit Progression
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Current Tier: <span className="font-semibold text-[var(--text-primary)]">{userProfile.accountTier}</span> · Credit Score:{' '}
                <span className="font-bold text-[#0E5BEA] dark:text-blue-400 tabular-nums">{userProfile.creditScore}</span> / 850 · Settled Repayments:{' '}
                <span className="font-bold text-[var(--text-primary)] tabular-nums">{settledRepaymentsCount}</span>
              </p>
            </div>
          </div>

          {nextTier && (
            <button
              type="button"
              onClick={handleUpgradeTier}
              className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap ${
                canUpgradeTier
                  ? 'bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white shadow-sm'
                  : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <span>Upgrade to {nextTier.name} ({formatNaira(nextTier.limit, false)})</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--text-muted)]">Credit Health Score</span>
            <span className="font-bold text-[var(--text-primary)] tabular-nums">{userProfile.creditScore} / 850</span>
          </div>
          <div className="h-2 w-full rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#0E5BEA] to-emerald-500 transition-all duration-500"
              style={{ width: `${scorePercent}%` }}
            />
          </div>
        </div>

        {tierError && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs font-medium text-amber-800 dark:text-amber-300">
            {tierError}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {CREDIT_TIERS.map((tier) => {
            const isCurrent = tier.level === userProfile.creditTierLevel;
            const isUnlocked = tier.level <= userProfile.creditTierLevel;
            return (
              <div
                key={tier.level}
                className={`p-4 rounded-xl border transition-colors ${
                  isCurrent
                    ? 'border-[#0E5BEA] dark:border-blue-500 bg-blue-50/60 dark:bg-blue-500/15'
                    : isUnlocked
                    ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-500/5'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-xs text-[var(--text-primary)]">
                    {tier.name}
                  </span>
                  {isUnlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                  )}
                </div>
                <p className="font-display font-extrabold text-lg text-[var(--text-primary)] mt-1.5 tabular-nums">
                  {formatNaira(tier.limit, false)}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] mt-1">
                  {tier.level === 1
                    ? 'Default starter limit'
                    : `Score ${tier.minScore}+ or ${tier.minRepayments}+ repayments`}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
