import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Handshake, Smartphone, UserCheck, Wallet, Wifi } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DATA_PLANS, formatNaira, NETWORK_PROVIDERS } from '../../data/mockData';
import { NetworkId } from '../../types';

const CATEGORIES = ['All', 'Daily', 'Weekly', 'Monthly', 'Mega'] as const;

export const DataView: React.FC = () => {
  const {
    walletBalance,
    availableCreditLimit,
    beneficiaries,
    purchaseData,
    borrowService,
    requestPinConfirmation,
    setSelectedReceipt,
    setFundModalOpen,
    routePrefill,
    clearPrefill,
  } = useApp();

  const [network, setNetwork] = useState<NetworkId>('mtn');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [selectedPlanId, setSelectedPlanId] = useState<string>('mtn-4');
  const [phone, setPhone] = useState('0803 452 8910');
  const [payMode, setPayMode] = useState<'wallet' | 'borrow'>('wallet');
  const [saveBen, setSaveBen] = useState(false);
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
      clearPrefill();
    }
  }, [routePrefill, clearPrefill]);

  const filteredPlans = useMemo(() => {
    return DATA_PLANS.filter(
      (p) => p.network === network && (category === 'All' || p.category === category)
    );
  }, [network, category]);

  const selectedPlan = useMemo(() => {
    return (
      DATA_PLANS.find((p) => p.id === selectedPlanId && p.network === network) ||
      filteredPlans[0] ||
      DATA_PLANS.find((p) => p.network === network)
    );
  }, [selectedPlanId, network, filteredPlans]);

  const phoneBeneficiaries = beneficiaries.filter((b) => b.type === 'phone');
  const price = selectedPlan?.price ?? 0;
  const borrowFee = payMode === 'borrow' ? Math.round(price * 0.1) : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!selectedPlan) return;
    if (phone.replace(/\s+/g, '').length < 10) {
      setError('Enter a valid 11-digit mobile number.');
      return;
    }

    if (payMode === 'wallet') {
      if (selectedPlan.price > walletBalance) {
        setError('Insufficient wallet balance. Fund your wallet or borrow this data bundle.');
        return;
      }
      requestPinConfirmation({
        title: 'Confirm Data Bundle',
        subtitle: 'Authorize payment from your wallet',
        amount: selectedPlan.price,
        details: [
          { label: 'Network', value: network.toUpperCase() },
          { label: 'Plan', value: `${selectedPlan.name} (${selectedPlan.validity})` },
          { label: 'Recipient', value: phone.trim() },
        ],
        onConfirm: () => {
          const res = purchaseData({
            provider: network,
            phone: phone.trim(),
            planName: selectedPlan.name,
            amount: selectedPlan.price,
            saveBeneficiary: saveBen,
          });
          if (!res.ok) {
            setError(res.error ?? 'Unable to complete data purchase.');
            return;
          }
          if (res.transaction) setSelectedReceipt(res.transaction);
        },
      });
    } else {
      if (selectedPlan.price + borrowFee > availableCreditLimit) {
        setError(
          `Requested total (${formatNaira(selectedPlan.price + borrowFee)}) exceeds your available credit limit (${formatNaira(availableCreditLimit)}).`
        );
        return;
      }
      requestPinConfirmation({
        title: 'Confirm Data Credit',
        subtitle: '14-day instant credit terms',
        amount: selectedPlan.price + borrowFee,
        details: [
          { label: 'Network', value: network.toUpperCase() },
          { label: 'Bundle', value: selectedPlan.name },
          { label: 'Recipient', value: phone.trim() },
          { label: 'Service Fee (10%)', value: formatNaira(borrowFee) },
        ],
        onConfirm: () => {
          const res = borrowService({
            serviceType: 'Data Credit',
            provider: network,
            recipient: phone.trim(),
            principal: selectedPlan.price,
            fee: borrowFee,
            bundleLabel: selectedPlan.name,
          });
          if (!res.ok) {
            setError(res.error ?? 'Unable to borrow data bundle.');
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
            Buy Data
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            Fast mobile data bundles across MTN, Airtel, Glo, and 9mobile.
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
          className="lg:col-span-8 bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none space-y-6"
        >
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
              <span>Borrow Data Bundle</span>
            </button>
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
                      const first = DATA_PLANS.find((p) => p.network === prov.id);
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
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Choose Data Plan
              </label>
              <div className="flex items-center gap-1 p-1 bg-[var(--bg-surface-muted)] rounded-lg">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      category === cat
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {filteredPlans.map((plan) => {
                const isSelected = selectedPlan?.id === plan.id;
                return (
                  <button
                    key={plan.id}
                    type="button"
                    onClick={() => setSelectedPlanId(plan.id)}
                    className={`text-left p-4 rounded-xl border transition-all ${
                      isSelected
                        ? 'border-[#0E5BEA] dark:border-blue-500 bg-blue-50/60 dark:bg-blue-500/15 ring-1 ring-[#0E5BEA] dark:ring-blue-500'
                        : 'border-[var(--border-subtle)] hover:border-blue-300 dark:hover:border-blue-500/40 hover:bg-[var(--bg-surface-subtle)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-extrabold text-lg text-[var(--text-primary)]">
                        {plan.volume}
                      </span>
                      <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                        {plan.validity}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-1 truncate">{plan.name}</p>
                    <p className="font-display font-bold text-sm text-[#0E5BEA] dark:text-blue-400 mt-2.5 tabular-nums">
                      {formatNaira(plan.price)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="data-phone" className="block text-xs font-semibold text-[var(--text-secondary)] mb-1.5">
              Recipient Phone Number
            </label>
            <div className="relative">
              <Smartphone className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="data-phone"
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

          {payMode === 'wallet' && (
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={saveBen}
                onChange={(e) => setSaveBen(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-600 text-[#0E5BEA] focus:ring-blue-500"
              />
              <span>Save phone number to Beneficiaries</span>
            </label>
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
              ? `Buy ${selectedPlan?.volume ?? ''} Bundle · ${formatNaira(price)}`
              : `Borrow ${selectedPlan?.volume ?? ''} Data Now`}
          </button>
        </form>

        <div className="lg:col-span-4 bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400 flex items-center justify-center">
              <Wifi className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-[var(--text-primary)]">
                Bundle Summary
              </h2>
              <p className="text-xs text-[var(--text-muted)]">Instant activation</p>
            </div>
          </div>

          <dl className="space-y-3 text-sm pt-2">
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Network</dt>
              <dd className="font-semibold text-[var(--text-primary)] uppercase">{network}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Data Plan</dt>
              <dd className="font-semibold text-[var(--text-primary)]">{selectedPlan?.name ?? '—'}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Validity</dt>
              <dd className="text-[var(--text-secondary)]">{selectedPlan?.validity ?? '—'}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--text-muted)]">Recipient</dt>
              <dd className="font-semibold text-[var(--text-primary)] tabular-nums">{phone || '—'}</dd>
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
              <dt className="font-semibold text-[var(--text-primary)]">Total</dt>
              <dd className="font-display font-extrabold text-xl text-[#0E5BEA] dark:text-blue-400 tabular-nums">
                {formatNaira(price + borrowFee)}
              </dd>
            </div>
          </dl>

          {payMode === 'borrow' && (
            <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 text-xs text-[var(--text-secondary)] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#0E5BEA] dark:text-blue-400 shrink-0 mt-0.5" />
              <span>
                Available credit limit:{' '}
                <strong className="tabular-nums text-[var(--text-primary)]">{formatNaira(availableCreditLimit)}</strong>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
