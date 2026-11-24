import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Handshake,
  Lightbulb,
  Moon,
  ReceiptText,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  TrendingUp,
  Tv,
  Wifi,
  Zap,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import {
  CABLE_PACKAGES,
  CABLE_PROVIDERS,
  CREDIT_TIERS,
  DATA_PLANS,
  ELECTRICITY_PROVIDERS,
  NETWORK_PROVIDERS,
  formatFutureDate,
  formatNaira,
} from '../../data/mockData';
import { NavRoute, NetworkId } from '../../types';
import { PublicNavbar } from '../PublicNavbar';
import promoWomanImg from '../../assets/images/promo_woman_phone_1794750395256.jpg';

type PreviewTab = 'airtime' | 'data' | 'electricity' | 'cable';

const PREVIEW_TABS: {
  id: PreviewTab;
  label: string;
  route: NavRoute;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'airtime', label: 'Airtime VTU', route: 'airtime', icon: Smartphone },
  { id: 'data', label: 'Data Bundles', route: 'data', icon: Wifi },
  { id: 'electricity', label: 'Electricity', route: 'electricity', icon: Zap },
  { id: 'cable', label: 'Cable TV', route: 'cable', icon: Tv },
];

const TIER_PERKS: Record<number, string[]> = {
  1: [
    'Instant Airtime & Data Credit up to ₦5,000',
    '14-day single-cycle repayment window',
    '4-digit PIN transaction protection',
  ],
  2: [
    'Expanded credit line up to ₦25,000',
    'Auto-Repay credit score bonus points',
    'Quick-pay saved beneficiary shortcuts',
  ],
  3: [
    'High-limit borrowing up to ₦50,000',
    'Priority VTU & meter token routing',
    'Flexible split partial repayments',
  ],
  4: [
    'Maximum ₦100,000 revolving credit line',
    'Zero convenience fee on all utility bills',
    'Highest referral reward multiplier',
  ],
};

const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] as const },
  },
  exit: {
    opacity: 0,
    y: -12,
    transition: { duration: 0.2, ease: [0.4, 0, 1, 1] as const },
  },
};

export const WebsiteView: React.FC = () => {
  const {
    isAuthenticated,
    websiteSection,
    openWebsite,
    openAuth,
    openDashboard,
    loginDemo,
    theme,
    toggleTheme,
  } = useApp();

  // Services page state
  const [activeTab, setActiveTab] = useState<PreviewTab>('airtime');
  const [selectedNetwork, setSelectedNetwork] = useState<NetworkId>('mtn');
  const [airtimeAmount, setAirtimeAmount] = useState<number>(1000);
  const [selectedPlanId, setSelectedPlanId] = useState<string>('mtn-3');
  const [selectedDiscoId, setSelectedDiscoId] = useState<string>('ikedc');
  const [selectedCableId, setSelectedCableId] = useState<string>('dstv');

  // Borrowing calculator state
  const [borrowKind, setBorrowKind] = useState<'Airtime Credit' | 'Data Credit'>(
    'Airtime Credit'
  );
  const [borrowAmount, setBorrowAmount] = useState<number>(5000);
  const [calcAutoRepay, setCalcAutoRepay] = useState<boolean>(true);

  // Credit tiers simulator state
  const [selectedTierLevel, setSelectedTierLevel] = useState<number>(2);

  const networkPlans = DATA_PLANS.filter((p) => p.network === selectedNetwork);
  const activePlan =
    networkPlans.find((p) => p.id === selectedPlanId) ?? networkPlans[0];
  const activeDisco =
    ELECTRICITY_PROVIDERS.find((d) => d.id === selectedDiscoId) ??
    ELECTRICITY_PROVIDERS[0];
  const activeCable =
    CABLE_PROVIDERS.find((c) => c.id === selectedCableId) ??
    CABLE_PROVIDERS[0];
  const activeCablePkg =
    CABLE_PACKAGES.find((p) => p.providerId === activeCable.id) ??
    CABLE_PACKAGES[0];

  const currentRoute: NavRoute =
    PREVIEW_TABS.find((t) => t.id === activeTab)?.route ?? 'airtime';

  const serviceSummary = (() => {
    switch (activeTab) {
      case 'airtime':
        return {
          title: `${NETWORK_PROVIDERS.find((n) => n.id === selectedNetwork)?.name} Airtime`,
          detail: 'Direct VTU recharge',
          amount: airtimeAmount,
        };
      case 'data':
        return {
          title: activePlan?.name ?? 'Data Bundle',
          detail: `${activePlan?.volume ?? ''} · ${activePlan?.validity ?? ''}`,
          amount: activePlan?.price ?? 0,
        };
      case 'electricity':
        return {
          title: `${activeDisco.shortName} Prepaid`,
          detail: activeDisco.region,
          amount: 5000,
        };
      case 'cable':
        return {
          title: activeCablePkg.name,
          detail: activeCablePkg.channels,
          amount: activeCablePkg.monthlyPrice,
        };
    }
  })();

  const borrowFee = Math.round(borrowAmount * 0.05);
  const borrowTotalDue = borrowAmount + borrowFee;
  const activeTier =
    CREDIT_TIERS.find((t) => t.level === selectedTierLevel) ?? CREDIT_TIERS[0];

  const handleLaunchService = (route: NavRoute) => {
    if (isAuthenticated) {
      openDashboard(route);
    } else {
      openAuth('login', route);
    }
  };

  const renderHomePage = () => (
    <motion.div
      key="page-home"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Full-Bleed Portrait Background Hero Section */}
      <section
        id="home"
        className="relative overflow-hidden min-h-[600px] lg:min-h-[680px] flex items-center border-b border-[var(--border-subtle)] bg-[#041239]"
      >
        {/* Full-div background portrait with slow ambient Ken Burns drift */}
        <motion.img
          src={promoWomanImg}
          alt="Smiling woman checking her BorrowLite phone wallet"
          referrerPolicy="no-referrer"
          initial={{ scale: 1.04 }}
          animate={{ scale: [1.02, 1.07, 1.02] }}
          transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 w-full h-full object-cover object-top sm:object-[center_18%]"
        />
        {/* Deep cobalt atmospheric scrim for high-contrast centered typography */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#041239]/80 via-[#061A4D]/68 to-[#041239]/90"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(14,91,234,0.24)_0%,rgba(4,18,57,0.78)_78%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-[980px] mx-auto px-4 sm:px-6 py-20 lg:py-28 text-center flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.05 }}
            className="inline-flex items-center gap-2 text-xs sm:text-[13px] font-bold uppercase tracking-[0.12em] text-blue-200 mb-5"
          >
            <motion.span
              animate={{ opacity: [0.7, 1, 0.7], scale: [1, 1.15, 1] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-flex"
            >
              <Lightbulb className="w-4 h-4 text-amber-300 shrink-0" />
            </motion.span>
            <span>BorrowLite · Keep Every Hour Bright, Keep Every Bill Light</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="font-display font-extrabold text-4xl sm:text-6xl lg:text-[4.25rem] tracking-tight leading-[1.06] text-white max-w-4xl"
          >
            Stay Bright. Pay Light.
            <span className="block text-[#93C5FD] mt-1.5">
              Borrow With Zero Sorrow.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22 }}
            className="text-base sm:text-[18px] text-blue-100/90 max-w-2xl leading-relaxed mt-6"
          >
            No dark screens, no empty bars, no waiting overnight. Top up airtime
            and data on sight, power your home with instant light tokens and
            Cable TV—or borrow today at a light 5% fee and repay calmly in 14
            days.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.32 }}
            className="flex flex-wrap items-center justify-center gap-3.5 mt-8"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => openAuth('register')}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white text-sm font-bold shadow-[0_12px_30px_rgba(14,91,234,0.45)] transition-colors"
            >
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => openAuth('login')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/35 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-sm font-semibold text-white transition-colors"
            >
              <span>Sign In</span>
            </motion.button>

            <button
              type="button"
              onClick={() => loginDemo('dashboard')}
              className="text-sm font-semibold text-blue-200 hover:text-white hover:underline px-2 py-2 transition-colors"
            >
              Try Demo Account →
            </button>
          </motion.div>

          {/* Centered Key Application Highlights */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.42 }}
            className="mt-12 pt-8 border-t border-white/20 w-full max-w-2xl grid grid-cols-1 sm:grid-cols-3 gap-6"
          >
            <div>
              <div className="font-display font-extrabold text-2xl sm:text-[1.75rem] text-white tabular-nums">
                ₦100,000
              </div>
              <div className="text-xs text-blue-100/80 mt-1">
                Borrow bright · Tier 4 limit
              </div>
            </div>
            <div>
              <div className="font-display font-extrabold text-2xl sm:text-[1.75rem] text-white tabular-nums">
                ₦0.00
              </div>
              <div className="text-xs text-blue-100/80 mt-1">
                Light bill & VTU service fee
              </div>
            </div>
            <div>
              <div className="font-display font-extrabold text-2xl sm:text-[1.75rem] text-white tabular-nums">
                14 Days
              </div>
              <div className="text-xs text-blue-100/80 mt-1">
                Clear terms · Zero sorrow
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Animated Page Gateway Cards */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#0E5BEA] dark:text-[#60A5FA]">
            Explore BorrowLite
          </p>
          <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[var(--text-primary)] mt-2">
            Built for light-speed top-ups and stress-free credit.
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              section: 'services' as const,
              icon: Zap,
              accent: 'bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-[#60A5FA]',
              title: 'Services Explorer',
              desc: 'Preview MTN, Airtel, Glo, and 9mobile VTU airtime, data bundles, DisCo electricity tokens, and Cable TV packages.',
              cta: 'Open Services Page',
            },
            {
              section: 'borrowing' as const,
              icon: Handshake,
              accent: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
              title: 'Instant Borrowing',
              desc: 'Calculate airtime or data credit upfront with a flat 5% fee, 14-day repayment window, and Auto-Repay protection.',
              cta: 'Open Borrowing Page',
            },
            {
              section: 'tiers' as const,
              icon: Award,
              accent: 'bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400',
              title: 'Credit Tiers (₦5k–₦100k)',
              desc: 'Simulate how on-time repayments raise your credit score and unlock Tier 1 Starter through Tier 4 Elite limits.',
              cta: 'Open Credit Tiers Page',
            },
          ].map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.section}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                whileHover={{ y: -6 }}
                className="group rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-card)] p-6 sm:p-7 shadow-[0_10px_30px_rgba(11,29,72,0.05)] dark:shadow-none flex flex-col justify-between transition-shadow hover:shadow-[0_18px_40px_rgba(14,91,234,0.12)]"
              >
                <div className="space-y-4">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-110 ${card.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-[var(--text-primary)]">
                    {card.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {card.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openWebsite(card.section)}
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-[#0E5BEA] dark:text-[#60A5FA] group-hover:gap-2.5 transition-all"
                >
                  <span>{card.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </div>
      </section>
    </motion.div>
  );

  const renderServicesPage = () => (
    <motion.div
      key="page-services"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Dedicated Animated Services Header */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#061A4D] via-[#0B2D82] to-[#0E5BEA] text-white border-b border-blue-900/30">
        <motion.div
          animate={{ x: [0, 20, 0], y: [0, -12, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-24 right-[8%] w-96 h-96 rounded-full bg-blue-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 py-14 lg:py-16">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-blue-200">
              <Zap className="w-4 h-4 text-amber-300" />
              <span>Utility Services · Airtime · Data · Light & TV</span>
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight leading-tight">
              Every daily utility, paid light and instant.
            </h1>
            <p className="text-sm sm:text-base text-blue-100/85 leading-relaxed">
              Test networks, browse bundles, inspect Nigerian electricity DisCos,
              and preview Cable TV bouquets—then carry your selection straight into
              checkout.
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Service Explorer + Live Summary */}
      <section
        id="services"
        className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-10"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Interactive Explorer (7 cols) */}
          <div className="lg:col-span-7 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-card)] p-6 sm:p-7 shadow-[0_12px_32px_rgba(11,29,72,0.06)] dark:shadow-none flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
                <div>
                  <h2 className="font-display font-bold text-lg text-[var(--text-primary)]">
                    Interactive Service Explorer
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    Switch services below for live plan pricing and instant preview.
                  </p>
                </div>
              </div>

              {/* Animated Shared-Layout Tab Switcher */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-5 p-1.5 rounded-2xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
                {PREVIEW_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`relative flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold transition-colors z-10 ${
                        active
                          ? 'text-white'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="services-tab-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-[#0E5BEA] shadow-sm -z-10"
                        />
                      )}
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="whitespace-nowrap">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Preview Area with AnimatePresence */}
              <AnimatePresence mode="wait">
                {activeTab === 'airtime' && (
                  <motion.div
                    key="tab-airtime"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {NETWORK_PROVIDERS.map((net) => {
                        const selected = selectedNetwork === net.id;
                        return (
                          <motion.button
                            key={net.id}
                            type="button"
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setSelectedNetwork(net.id)}
                            className={`p-3 rounded-xl border text-left transition-colors ${
                              selected
                                ? 'border-[#0E5BEA] bg-blue-50/70 dark:bg-blue-500/15'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className={`w-2.5 h-2.5 rounded-full ${net.dotColor}`} />
                              <span className="text-xs font-bold text-[var(--text-primary)]">
                                {net.name}
                              </span>
                            </div>
                            <span className="text-[11px] text-[var(--text-muted)] block mt-1">
                              Instant VTU
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {[500, 1000, 2000, 5000].map((amt) => (
                        <motion.button
                          key={amt}
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setAirtimeAmount(amt)}
                          className={`px-4 py-2 rounded-lg text-xs font-bold tabular-nums border transition-colors ${
                            airtimeAmount === amt
                              ? 'bg-[#061A4D] dark:bg-blue-600 text-white border-transparent'
                              : 'bg-[var(--bg-surface-subtle)] border-[var(--border-subtle)] text-[var(--text-primary)]'
                          }`}
                        >
                          {formatNaira(amt, false)}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeTab === 'data' && (
                  <motion.div
                    key="tab-data"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap gap-2">
                      {NETWORK_PROVIDERS.map((net) => (
                        <button
                          key={net.id}
                          type="button"
                          onClick={() => {
                            setSelectedNetwork(net.id);
                            const firstForNet = DATA_PLANS.find(
                              (p) => p.network === net.id
                            );
                            if (firstForNet) setSelectedPlanId(firstForNet.id);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                            selectedNetwork === net.id
                              ? 'border-[#0E5BEA] bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-[#60A5FA]'
                              : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {net.name}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {networkPlans.slice(0, 4).map((plan) => {
                        const selected = activePlan?.id === plan.id;
                        return (
                          <motion.button
                            key={plan.id}
                            type="button"
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setSelectedPlanId(plan.id)}
                            className={`p-3 rounded-xl border text-left flex items-center justify-between transition-colors ${
                              selected
                                ? 'border-[#0E5BEA] bg-blue-50/70 dark:bg-blue-500/15'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]'
                            }`}
                          >
                            <div>
                              <div className="text-xs font-bold text-[var(--text-primary)]">
                                {plan.volume} · {plan.validity}
                              </div>
                              <div className="text-[11px] text-[var(--text-muted)]">
                                {plan.category} Bundle
                              </div>
                            </div>
                            <span className="font-display font-bold text-sm text-[#0E5BEA] dark:text-[#60A5FA] tabular-nums">
                              {formatNaira(plan.price, false)}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {activeTab === 'electricity' && (
                  <motion.div
                    key="tab-electricity"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="grid grid-cols-2 sm:grid-cols-3 gap-2.5"
                  >
                    {ELECTRICITY_PROVIDERS.map((disco) => {
                      const selected = activeDisco.id === disco.id;
                      return (
                        <motion.button
                          key={disco.id}
                          type="button"
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setSelectedDiscoId(disco.id)}
                          className={`p-3 rounded-xl border text-left transition-colors ${
                            selected
                              ? 'border-[#0E5BEA] bg-blue-50/70 dark:bg-blue-500/15'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]'
                          }`}
                        >
                          <div className="text-xs font-bold text-[var(--text-primary)]">
                            {disco.shortName}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] truncate">
                            {disco.region}
                          </div>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}

                {activeTab === 'cable' && (
                  <motion.div
                    key="tab-cable"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
                  >
                    {CABLE_PROVIDERS.map((prov) => {
                      const selected = activeCable.id === prov.id;
                      return (
                        <motion.button
                          key={prov.id}
                          type="button"
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setSelectedCableId(prov.id)}
                          className={`p-3.5 rounded-xl border text-center transition-colors ${
                            selected
                              ? 'border-[#0E5BEA] bg-blue-50/70 dark:bg-blue-500/15'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]'
                          }`}
                        >
                          <div className="text-xs font-bold text-[var(--text-primary)]">
                            {prov.name}
                          </div>
                          <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                            Auto-verify IUC
                          </div>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="pt-5 mt-6 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[var(--text-muted)]">
                Saved beneficiaries & 4-digit PIN security included.
              </span>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleLaunchService(currentRoute)}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white text-xs font-bold transition-colors"
              >
                <span>
                  {isAuthenticated
                    ? `Open ${PREVIEW_TABS.find((t) => t.id === activeTab)?.label}`
                    : `Sign In for ${PREVIEW_TABS.find((t) => t.id === activeTab)?.label}`}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.button>
            </div>
          </div>

          {/* Live Preview Receipt Card (5 cols) */}
          <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#061A4D] to-[#0C2F85] text-white p-6 sm:p-7 flex flex-col justify-between shadow-[0_18px_40px_rgba(6,26,77,0.22)]">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                  Live Service Preview
                </span>
                <span className="text-xs font-mono text-emerald-300">
                  Instant Delivery
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeTab}-${serviceSummary.title}-${serviceSummary.amount}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-2xl bg-white/10 border border-white/15 p-5 space-y-4"
                >
                  <div>
                    <p className="text-xs text-blue-100/75">{serviceSummary.detail}</p>
                    <h3 className="font-display font-bold text-xl mt-0.5">
                      {serviceSummary.title}
                    </h3>
                  </div>

                  <div className="pt-3 border-t border-white/15 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-blue-100/75">Service Amount</span>
                      <span className="font-bold tabular-nums">
                        {formatNaira(serviceSummary.amount)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-blue-100/75">Convenience Fee</span>
                      <span className="font-bold text-emerald-300 tabular-nums">
                        ₦0.00
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-white/15 text-sm">
                      <span className="font-semibold">Total Checkout</span>
                      <span className="font-display font-extrabold tabular-nums">
                        {formatNaira(serviceSummary.amount)}
                      </span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="pt-5 mt-5 border-t border-white/15 flex items-center justify-between text-xs text-blue-100/85">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
                <span>4-Digit PIN Guarded</span>
              </span>
              <button
                type="button"
                onClick={() => openAuth('register')}
                className="font-bold text-white hover:underline"
              >
                Get Started →
              </button>
            </div>
          </div>
        </div>

        {/* Supporting Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            whileHover={{ y: -4 }}
            className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-card)] p-6 space-y-4"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-[#60A5FA] flex items-center justify-center">
              <ReceiptText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">
                PIN-Protected Wallet & Statement Export
              </h3>
              <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                Filter receipts by status or date range, sort columns by amount or
                timestamp, and export full CSV statements anytime.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleLaunchService('transactions')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E5BEA] dark:text-[#60A5FA] hover:underline"
            >
              <span>Explore Transactions Ledger →</span>
            </button>
          </motion.div>

          <motion.div
            whileHover={{ y: -4 }}
            className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-card)] p-6 space-y-4"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">
                6-Month Spend Tracking & Quick-Pay Contacts
              </h3>
              <p className="text-sm text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                Track Airtime, Data, Electricity, and Cable TV spending trends and
                keep saved meter or smartcard numbers ready for 1-click top-ups.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleLaunchService('beneficiaries')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0E5BEA] dark:text-[#60A5FA] hover:underline"
            >
              <span>Open Saved Beneficiaries →</span>
            </button>
          </motion.div>
        </div>
      </section>
    </motion.div>
  );

  const renderBorrowingPage = () => (
    <motion.div
      key="page-borrowing"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Dedicated Borrowing Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#061A4D] via-[#08246D] to-[#0E5BEA] text-white border-b border-blue-900/30">
        <motion.div
          animate={{ scale: [1, 1.12, 1], opacity: [0.22, 0.35, 0.22] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -top-20 left-[12%] w-80 h-80 rounded-full bg-blue-400/25 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 py-14 lg:py-16">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-blue-200">
              <Handshake className="w-4 h-4 text-emerald-300" />
              <span>Airtime & Data Credit · Flat 5% Service Fee</span>
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight leading-tight">
              Borrow bright today, settle calmly in 14 days.
            </h1>
            <p className="text-sm sm:text-base text-blue-100/85 leading-relaxed">
              Simulate your exact repayment schedule below before requesting
              airtime or data credit inside BorrowLite.
            </p>
          </div>
        </div>
      </section>

      <section
        id="borrowing"
        className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-14"
      >
        {/* Interactive Borrowing Calculator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-card)] p-6 sm:p-7 space-y-6 shadow-[0_12px_32px_rgba(11,29,72,0.06)] dark:shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-lg text-[var(--text-primary)]">
                  Interactive Credit Calculator
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Adjust credit type and amount to preview your exact due total.
                </p>
              </div>
              <div className="inline-flex p-1 rounded-xl bg-[var(--bg-surface-muted)]">
                {(['Airtime Credit', 'Data Credit'] as const).map((kind) => {
                  const active = borrowKind === kind;
                  return (
                    <button
                      key={kind}
                      type="button"
                      onClick={() => setBorrowKind(kind)}
                      className={`relative px-3.5 py-1.5 rounded-lg text-xs font-bold z-10 transition-colors ${
                        active ? 'text-white' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="borrow-kind-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-[#0E5BEA] -z-10"
                        />
                      )}
                      {kind}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Select Principal Amount
                </span>
                <span className="font-display font-extrabold text-2xl text-[#0E5BEA] dark:text-[#60A5FA] tabular-nums">
                  {formatNaira(borrowAmount)}
                </span>
              </div>

              <input
                type="range"
                min={500}
                max={25000}
                step={500}
                value={borrowAmount}
                onChange={(e) => setBorrowAmount(Number(e.target.value))}
                aria-label="Select credit amount"
                className="w-full accent-[#0E5BEA] cursor-pointer"
              />

              <div className="flex flex-wrap gap-2 pt-1">
                {[1000, 2500, 5000, 10000, 25000].map((preset) => (
                  <motion.button
                    key={preset}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setBorrowAmount(preset)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold tabular-nums border transition-colors ${
                      borrowAmount === preset
                        ? 'bg-[#061A4D] dark:bg-blue-600 text-white border-transparent'
                        : 'bg-[var(--bg-surface-subtle)] border-[var(--border-subtle)] text-[var(--text-primary)]'
                    }`}
                  >
                    {formatNaira(preset, false)}
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]">
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)]">
                  Auto-Repay Protection
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Settle automatically on due date to prevent 5% late fees.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCalcAutoRepay((p) => !p)}
                aria-pressed={calcAutoRepay}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                  calcAutoRepay ? 'bg-[#0E5BEA] justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                }`}
              >
                <motion.span
                  layout
                  transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                  className="w-5 h-5 rounded-full bg-white shadow-sm"
                />
              </button>
            </div>
          </div>

          {/* Animated Repayment Breakdown */}
          <div className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#061A4D] to-[#0C2F85] text-white p-6 sm:p-7 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-blue-200">
                <span className="font-semibold uppercase tracking-wider">
                  {borrowKind} Summary
                </span>
                <span>14-Day Term</span>
              </div>

              <div className="space-y-3 pt-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-blue-100/80">Principal Credited</span>
                  <span className="font-bold tabular-nums">
                    {formatNaira(borrowAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-blue-100/80">Flat Service Fee (5%)</span>
                  <span className="font-bold text-amber-300 tabular-nums">
                    {formatNaira(borrowFee)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-blue-100/80">Due Date</span>
                  <span className="font-semibold">{formatFutureDate(14)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-blue-100/80">Repayment Mode</span>
                  <span className="font-semibold text-emerald-300">
                    {calcAutoRepay ? 'Auto-Repay Enabled' : 'Manual Repayment'}
                  </span>
                </div>
                <div className="pt-3 border-t border-white/15 flex items-center justify-between">
                  <span className="font-semibold">Total Repayment Due</span>
                  <motion.span
                    key={borrowTotalDue}
                    initial={{ scale: 0.92, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="font-display font-extrabold text-2xl tabular-nums"
                  >
                    {formatNaira(borrowTotalDue)}
                  </motion.span>
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleLaunchService('borrow')}
                className="w-full py-3 px-5 rounded-full bg-white text-[#061A4D] hover:bg-blue-50 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>
                  {isAuthenticated
                    ? 'Go to Borrow Services'
                    : 'Sign In to Borrow'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </div>

        {/* 3-Step Animated Workflow */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              step: '01',
              title: 'Pick Credit Amount',
              body: 'Choose Airtime Credit or a Data Credit bundle for any Nigerian line inside your available limit.',
            },
            {
              step: '02',
              title: 'Confirm Fee & Due Date',
              body: 'Review the transparent 5% service fee and 14-day due date, then authorize with your 4-digit PIN.',
            },
            {
              step: '03',
              title: 'Repay & Level Up',
              body: 'Settle manually or via Auto-Repay on or before due date to lift your credit score and unlock higher tiers.',
            },
          ].map((item, idx) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.08 }}
              whileHover={{ y: -4 }}
              className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-card)] p-6 space-y-3"
            >
              <div className="font-mono text-xs font-bold text-[#0E5BEA] dark:text-[#60A5FA]">
                STEP {item.step}
              </div>
              <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">
                {item.title}
              </h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {item.body}
              </p>
            </motion.div>
          ))}
        </div>
      </section>
    </motion.div>
  );

  const renderTiersPage = () => (
    <motion.div
      key="page-tiers"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* Credit Tiers Hero Header */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#061A4D] via-[#0B2D82] to-[#0E5BEA] text-white border-b border-blue-900/30">
        <motion.div
          animate={{ x: [0, -18, 0], y: [0, 12, 0] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -bottom-24 right-[14%] w-96 h-96 rounded-full bg-indigo-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 py-14 lg:py-16">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.1em] text-blue-200">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Tier 1 Starter to Tier 4 Elite · Up to ₦100,000</span>
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight leading-tight">
              Credit limits that grow every time you repay on time.
            </h1>
            <p className="text-sm sm:text-base text-blue-100/85 leading-relaxed">
              Explore all four BorrowLite tiers interactively to see credit score
              benchmarks, borrowing power, and unlocked perks.
            </p>
          </div>
        </div>
      </section>

      <section
        id="tiers"
        className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-10"
      >
        {/* Interactive Tier Selector & Animated Gauges */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {CREDIT_TIERS.map((tier) => {
              const selected = activeTier.level === tier.level;
              return (
                <motion.button
                  key={tier.level}
                  type="button"
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setSelectedTierLevel(tier.level)}
                  className={`relative p-4 rounded-2xl border text-left flex items-center justify-between transition-colors ${
                    selected
                      ? 'bg-[var(--bg-surface)] border-[#0E5BEA] shadow-[0_10px_28px_rgba(14,91,234,0.14)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-card)] hover:border-blue-300 dark:hover:border-blue-700'
                  }`}
                >
                  <div>
                    <div className="font-mono text-[11px] font-bold text-[#0E5BEA] dark:text-[#60A5FA]">
                      LEVEL 0{tier.level}
                    </div>
                    <div className="font-display font-bold text-base text-[var(--text-primary)] mt-0.5">
                      {tier.name}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display font-extrabold text-lg text-[var(--text-primary)] tabular-nums">
                      {formatNaira(tier.limit, false)}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Score {tier.minScore}+
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-card)] p-6 sm:p-7 space-y-6 shadow-[0_12px_32px_rgba(11,29,72,0.06)] dark:shadow-none">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTier.level}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#0E5BEA] dark:text-[#60A5FA]">
                      TIER 0{activeTier.level} PROFILE
                    </span>
                    <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[var(--text-primary)] mt-0.5">
                      {activeTier.name}
                    </h2>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-[var(--text-muted)] block">
                      Credit Limit
                    </span>
                    <span className="font-display font-extrabold text-2xl sm:text-3xl text-[#0E5BEA] dark:text-[#60A5FA] tabular-nums">
                      {formatNaira(activeTier.limit)}
                    </span>
                  </div>
                </div>

                {/* Animated Progress Gauges */}
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                      <span className="text-[var(--text-secondary)]">
                        Borrowing Power vs Max Limit
                      </span>
                      <span className="font-mono text-[var(--text-primary)]">
                        {Math.round((activeTier.limit / 100000) * 100)}%
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${Math.round((activeTier.limit / 100000) * 100)}%`,
                        }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full bg-gradient-to-r from-[#0E5BEA] to-[#3B82F6]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                      <span className="text-[var(--text-secondary)]">
                        Minimum Credit Score Benchmark
                      </span>
                      <span className="font-mono text-[var(--text-primary)]">
                        {activeTier.minScore} / 850
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[var(--bg-surface-muted)] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: `${Math.round((activeTier.minScore / 850) * 100)}%`,
                        }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Unlocked Perks */}
                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Included In {activeTier.name}
                  </p>
                  {(TIER_PERKS[activeTier.level] ?? TIER_PERKS[1]).map((perk) => (
                    <div
                      key={perk}
                      className="flex items-center gap-2.5 text-sm text-[var(--text-primary)]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>{perk}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[var(--text-muted)]">
                Qualification:{' '}
                {activeTier.minRepayments === 0
                  ? 'Unlocked right after creating your account'
                  : `${activeTier.minRepayments}+ on-time settled repayments`}
              </span>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleLaunchService('repayments')}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white text-xs font-bold transition-colors"
              >
                <span>Check Your Score & Upgrade</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Full Tier Comparison Table */}
        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-card)] overflow-hidden">
          <div className="px-6 py-5 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-bold text-xl text-[var(--text-primary)]">
                Full Credit Tier Schedule
              </h3>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
                All tiers feature a transparent 5% flat service fee and 14-day
                repayment window.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[11px] uppercase tracking-wider text-[var(--text-muted)] bg-[var(--bg-surface-subtle)]">
                  <th className="py-3.5 px-6 font-semibold">Tier Level</th>
                  <th className="py-3.5 px-6 font-semibold">Credit Limit</th>
                  <th className="py-3.5 px-6 font-semibold">Min. Credit Score</th>
                  <th className="py-3.5 px-6 font-semibold">On-Time Repayments</th>
                  <th className="py-3.5 px-6 font-semibold">Repayment Window</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-sm">
                {CREDIT_TIERS.map((tier) => (
                  <tr
                    key={tier.level}
                    onClick={() => setSelectedTierLevel(tier.level)}
                    className={`cursor-pointer transition-colors ${
                      activeTier.level === tier.level
                        ? 'bg-blue-50/70 dark:bg-blue-500/10'
                        : 'hover:bg-[var(--bg-surface-subtle)]/70'
                    }`}
                  >
                    <td className="py-4 px-6 font-display font-bold text-[var(--text-primary)]">
                      {tier.name}
                    </td>
                    <td className="py-4 px-6 font-display font-bold text-[#0E5BEA] dark:text-[#60A5FA] tabular-nums">
                      {formatNaira(tier.limit)}
                    </td>
                    <td className="py-4 px-6 font-mono text-xs text-[var(--text-secondary)]">
                      {tier.minScore}+
                    </td>
                    <td className="py-4 px-6 text-[var(--text-secondary)] tabular-nums">
                      {tier.minRepayments === 0
                        ? 'Immediate at sign-up'
                        : `${tier.minRepayments}+ settled`}
                    </td>
                    <td className="py-4 px-6 text-[var(--text-secondary)]">
                      14 days · 5% flat fee
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </motion.div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200">
      <PublicNavbar activePage="website" activeSection={websiteSection} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {websiteSection === 'services' && renderServicesPage()}
          {websiteSection === 'borrowing' && renderBorrowingPage()}
          {websiteSection === 'tiers' && renderTiersPage()}
          {websiteSection === 'home' && renderHomePage()}
        </AnimatePresence>

        {/* Bottom Conversion CTA */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-16 pt-2">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4 }}
            className="rounded-3xl bg-gradient-to-r from-[#061A4D] via-[#0B2D82] to-[#0E5BEA] text-white p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-[0_20px_50px_rgba(6,26,77,0.25)]"
          >
            <div className="space-y-3 max-w-xl">
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight">
                Ready to pay bills light and borrow without sorrow?
              </h2>
              <p className="text-sm sm:text-base text-blue-100/85">
                Start with an instant ₦5,000.00 starter credit limit when you
                create your account.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <motion.button
                type="button"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => openAuth('register')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white text-[#061A4D] hover:bg-blue-50 text-sm font-bold transition-colors"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => openAuth('login')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-white/30 hover:bg-white/10 text-white text-sm font-semibold transition-colors"
              >
                <span>Sign In</span>
              </motion.button>
            </div>
          </motion.div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-colors">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#EFF6FF] to-[#CFE1FE] ring-1 ring-blue-200/80 dark:ring-blue-300/30 flex items-center justify-center p-1 shrink-0">
              <img
                src="/assets/aistudio/ico_7787926f.webp"
                alt="BorrowLite logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain mix-blend-multiply"
              />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-[var(--text-primary)]">
                Borrow<span className="text-[#0E5BEA] dark:text-[#60A5FA]">Lite</span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Fast. Simple. Reliable.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-[var(--text-secondary)]">
            <button
              type="button"
              onClick={() => openWebsite('home')}
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => openWebsite('services')}
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Services
            </button>
            <button
              type="button"
              onClick={() => openWebsite('borrowing')}
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Borrowing
            </button>
            <button
              type="button"
              onClick={() => openWebsite('tiers')}
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Credit Tiers
            </button>
            <button
              type="button"
              onClick={() => openAuth('login')}
              className="hover:text-[var(--text-primary)] transition-colors"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-muted)] text-[var(--text-primary)] transition-colors"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#0E5BEA]" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
