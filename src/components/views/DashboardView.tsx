import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Globe,
  Handshake,
  Plus,
  RefreshCw,
  Smartphone,
  TrendingUp,
  Tv,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../data/mockData';
import { NavRoute } from '../../types';
import { CategoryIcon } from '../CategoryIcon';
import promoWomanImg from '../../assets/images/promo_woman_phone_1794750395256.jpg';

const QUICK_ACTIONS: {
  route: NavRoute;
  line1: string;
  line2: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { route: 'airtime', line1: 'Buy', line2: 'Airtime', icon: Smartphone },
  { route: 'data', line1: 'Buy', line2: 'Data', icon: Globe },
  { route: 'electricity', line1: 'Pay', line2: 'Electricity', icon: Zap },
  { route: 'cable', line1: 'Pay', line2: 'Cable TV', icon: Tv },
  { route: 'borrow', line1: 'Borrow', line2: 'Services', icon: Handshake },
  { route: 'repayments', line1: 'Make', line2: 'Repayment', icon: RefreshCw },
];

export const DashboardView: React.FC = () => {
  const {
    userProfile,
    walletBalance,
    activeBorrowingTotal,
    hasOverdueBorrowing,
    availableCreditLimit,
    totalCreditLimit,
    usedCreditPercent,
    nextDueDate,
    transactions,
    bannerDismissed,
    dismissBanner,
    navigate,
    setFundModalOpen,
    setSelectedReceipt,
  } = useApp();

  const quickActionsRef = useRef<HTMLDivElement>(null);
  const [chartSeries, setChartSeries] = useState<
    'all' | 'airtime' | 'data' | 'electricity' | 'cable'
  >('all');

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (usedCreditPercent / 100) * circumference;

  const recentTransactions = transactions.slice(0, 3);

  const spendingTrends = useMemo(() => {
    const now = new Date();
    const buckets: {
      key: string;
      month: string;
      fullLabel: string;
      airtime: number;
      data: number;
      electricity: number;
      cable: number;
    }[] = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      buckets.push({
        key,
        month: d.toLocaleDateString('en-US', { month: 'short' }),
        fullLabel: d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        airtime: 0,
        data: 0,
        electricity: 0,
        cable: 0,
      });
    }

    const bucketMap = new Map(buckets.map((b) => [b.key, b]));

    for (const tx of transactions) {
      if (tx.type !== 'debit' || tx.status === 'Failed') continue;
      if (
        tx.category !== 'airtime' &&
        tx.category !== 'data' &&
        tx.category !== 'electricity' &&
        tx.category !== 'cable'
      ) {
        continue;
      }
      const dt = new Date(tx.timestampMs || tx.date.split(' · ')[0]);
      if (Number.isNaN(dt.getTime())) continue;
      const key = `${dt.getFullYear()}-${dt.getMonth()}`;
      const bucket = bucketMap.get(key);
      if (bucket) {
        bucket[tx.category] += tx.amount;
      }
    }

    return buckets;
  }, [transactions]);

  const sixMonthTotals = useMemo(() => {
    return spendingTrends.reduce(
      (acc, item) => ({
        airtime: acc.airtime + item.airtime,
        data: acc.data + item.data,
        electricity: acc.electricity + item.electricity,
        cable: acc.cable + item.cable,
      }),
      { airtime: 0, data: 0, electricity: 0, cable: 0 }
    );
  }, [spendingTrends]);

  const handleExplore = () => {
    quickActionsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="space-y-6">
      {/* Top Hero Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Left Column: Greeting + 2 Summary Cards */}
        <div className="xl:col-span-7 flex flex-col justify-between gap-5">
          <div className="pt-1">
            <h1 className="font-display font-extrabold text-[28px] sm:text-[34px] leading-tight tracking-tight text-[var(--text-primary)]">
              Welcome back, {userProfile.firstName}!
            </h1>
            <div className="flex items-center gap-4 mt-1.5">
              <p className="text-[15px] text-[var(--text-secondary)] font-medium">
                Your convenience, our priority.
              </p>
              <svg
                width="92"
                height="12"
                viewBox="0 0 92 12"
                fill="none"
                className="hidden sm:block shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M2 8.5C24 2.5 62 2 90 6.5"
                  stroke="#5B8DEF"
                  strokeOpacity="0.45"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Wallet Balance Card */}
            <div className="rounded-2xl bg-gradient-to-br from-[#061D59] via-[#08246D] to-[#0B308E] text-white p-5 shadow-[0_12px_28px_rgba(6,29,89,0.2)] flex flex-col justify-between min-h-[158px]">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#1C55D8] flex items-center justify-center shrink-0 shadow-inner">
                  <Wallet className="w-6 h-6 text-[#93C5FD]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-blue-100/80">
                    Wallet Balance
                  </p>
                  <p className="font-display font-extrabold text-[26px] sm:text-[28px] leading-tight tracking-tight text-white mt-0.5 tabular-nums">
                    {formatNaira(walletBalance)}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex justify-center sm:justify-end">
                <button
                  type="button"
                  onClick={() => setFundModalOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-full bg-[#DCE9FE] hover:bg-white text-[#0B256B] text-[13px] font-bold transition-colors shadow-sm whitespace-nowrap shrink-0"
                >
                  <span>Fund Wallet</span>
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            </div>

            {/* Active Borrowing Card */}
            <div className="rounded-2xl bg-[var(--bg-surface)] p-5 shadow-[0_8px_24px_rgba(11,29,72,0.06)] dark:shadow-none border border-[var(--border-card)] flex flex-col justify-between min-h-[158px]">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-500/15 flex items-center justify-center shrink-0 text-[#1366F6] dark:text-blue-400">
                  <Handshake className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-medium text-[var(--text-muted)]">
                    Active Borrowing
                  </p>
                  <p className="font-display font-extrabold text-[26px] sm:text-[28px] leading-tight tracking-tight text-[var(--text-primary)] mt-0.5 tabular-nums">
                    {formatNaira(activeBorrowingTotal)}
                  </p>
                  <p
                    className={`text-[12.5px] mt-1 font-medium ${
                      hasOverdueBorrowing
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {hasOverdueBorrowing
                      ? 'Overdue balance · Settle now'
                      : nextDueDate
                      ? `Due: ${nextDueDate}`
                      : 'No active balance due'}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    navigate(activeBorrowingTotal > 0 ? 'repayments' : 'borrow')
                  }
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#0E5BEA] dark:text-blue-400 hover:text-[#083EA8] dark:hover:text-blue-300 transition-colors whitespace-nowrap"
                >
                  <span>
                    {activeBorrowingTotal > 0 ? 'View Details' : 'Borrow Credit'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Promotional Banner */}
        <div className="xl:col-span-5">
          <div className="relative h-full min-h-[246px] rounded-2xl bg-gradient-to-br from-[#1B66F4] via-[#1053DA] to-[#053BB0] text-white p-6 overflow-hidden shadow-[0_14px_30px_rgba(16,83,218,0.22)] flex flex-col justify-between">
            {/* Photographic Portrait Blended Right */}
            <div
              className="absolute right-0 inset-y-0 w-[64%] sm:w-[60%] pointer-events-none select-none overflow-hidden [mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.75)_26%,black_46%,black_100%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.75)_26%,black_46%,black_100%)]"
              aria-hidden="true"
            >
              <img
                src={promoWomanImg}
                alt="Smiling BorrowLite customer using her mobile phone"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-[78%_15%]"
              />
            </div>

            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 480 260"
              fill="none"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <circle cx="380" cy="140" r="145" fill="white" fillOpacity="0.06" />
              <path
                d="M-30 220C80 150 220 190 360 40"
                stroke="white"
                strokeOpacity="0.08"
                strokeWidth="44"
              />
            </svg>

            <div className="relative z-10 max-w-[58%] sm:max-w-[54%]">
              <div className="font-display font-extrabold text-[22px] tracking-tight text-white">
                BorrowLite
              </div>
              <p className="font-display font-bold text-[16px] text-white mt-1.5 leading-snug">
                More Services. Greater Value.
              </p>
              <p className="text-[13px] text-blue-100/95 mt-2 leading-relaxed">
                Buy services, borrow, and manage your account with ease.
              </p>
            </div>

            <div className="relative z-10 mt-5">
              <button
                type="button"
                onClick={handleExplore}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-blue-50 text-[#0B2D7A] text-[13px] font-bold shadow-md transition-colors whitespace-nowrap"
              >
                <span>Explore Services</span>
                <ArrowRight className="w-4 h-4 text-[#0E5BEA]" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions 6-Tile Strip */}
      <div
        ref={quickActionsRef}
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5"
      >
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <button
              key={action.route}
              type="button"
              onClick={() => navigate(action.route)}
              className="group bg-[var(--bg-surface)] hover:bg-[#F8FBFF] dark:hover:bg-slate-800/80 rounded-2xl p-4 shadow-[0_6px_20px_rgba(11,29,72,0.05)] dark:shadow-none border border-[var(--border-card)] hover:border-blue-200 dark:hover:border-blue-500/40 flex flex-col items-center justify-center text-center gap-2.5 transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50/90 dark:bg-blue-500/15 group-hover:bg-[#0E5BEA] text-[#0E5BEA] dark:text-blue-400 group-hover:text-white flex items-center justify-center transition-colors">
                <Icon className="w-5 h-5" />
              </div>
              <div className="font-display font-bold text-[13.5px] leading-tight text-[var(--text-primary)]">
                <span className="block">{action.line1}</span>
                <span className="block">{action.line2}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom 2-Column Section: Recent Transactions & Borrowing Status */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Recent Transactions */}
        <div className="lg:col-span-7 bg-[var(--bg-surface)] rounded-2xl p-5 sm:p-6 shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none border border-[var(--border-card)] flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-display font-bold text-[18px] text-[var(--text-primary)]">
              Recent Transactions
            </h2>
            <button
              type="button"
              onClick={() => navigate('transactions')}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#0E5BEA] dark:text-blue-400 hover:text-[#083EA8] dark:hover:text-blue-300 transition-colors whitespace-nowrap"
            >
              <span>View All</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-[var(--border-subtle)] flex-1">
            {recentTransactions.map((tx) => (
              <button
                key={tx.id}
                type="button"
                onClick={() => setSelectedReceipt(tx)}
                className="w-full py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-surface-subtle)] -mx-2 px-2 rounded-xl transition-colors"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <CategoryIcon category={tx.category} />
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-semibold text-[var(--text-primary)] truncate">
                      {tx.title}
                    </p>
                    <p className="text-[12px] text-[var(--text-muted)] mt-0.5 tabular-nums truncate">
                      {tx.date}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-display font-bold text-[14.5px] text-[var(--text-primary)] tabular-nums">
                    {tx.type === 'credit' ? '+ ' : '- '}
                    {formatNaira(tx.amount)}
                  </p>
                  <p
                    className={`text-[12px] font-semibold mt-0.5 ${
                      tx.status === 'Successful'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : tx.status === 'Pending'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {tx.status}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Your Borrowing Status */}
        <div className="lg:col-span-5 bg-[var(--bg-surface)] rounded-2xl p-5 sm:p-6 shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none border border-[var(--border-card)] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="font-display font-bold text-[18px] text-[var(--text-primary)]">
              Your Borrowing Status
            </h2>
            <button
              type="button"
              onClick={() => navigate('borrow')}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#0E5BEA] dark:text-blue-400 hover:text-[#083EA8] dark:hover:text-blue-300 transition-colors whitespace-nowrap"
            >
              <span>View Details</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6 my-auto py-2">
            {/* Circular Progress Gauge */}
            <div className="relative w-[134px] h-[134px] shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="var(--donut-track)"
                  strokeWidth="12"
                />
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="#0E5BEA"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display font-extrabold text-[24px] leading-none text-[var(--text-primary)] tabular-nums">
                  {usedCreditPercent}%
                </span>
                <span className="text-[12.5px] font-medium text-[var(--text-muted)] mt-1">
                  Used
                </span>
              </div>
            </div>

            {/* Limit Breakdown + Repay CTA */}
            <div className="flex-1 w-full sm:border-l sm:border-[var(--border-subtle)] sm:pl-6 space-y-3">
              <div>
                <p className="text-[12.5px] text-[var(--text-muted)]">Available Limit</p>
                <p className="font-display font-extrabold text-[19px] text-[var(--text-primary)] tabular-nums">
                  {formatNaira(availableCreditLimit)}
                </p>
              </div>
              <div>
                <p className="text-[12.5px] text-[var(--text-muted)]">Total Limit</p>
                <p className="font-display font-bold text-[17px] text-[var(--text-primary)] tabular-nums">
                  {formatNaira(totalCreditLimit)}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  navigate(activeBorrowingTotal > 0 ? 'repayments' : 'borrow')
                }
                className="w-full py-2.5 px-5 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white text-[13.5px] font-bold shadow-[0_6px_16px_rgba(14,91,234,0.28)] transition-colors whitespace-nowrap"
              >
                {activeBorrowingTotal > 0 ? 'Repay Now' : 'Borrow Credit'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Spending Trends Line Chart */}
      <div className="bg-[var(--bg-surface)] rounded-2xl p-5 sm:p-6 shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none border border-[var(--border-card)] space-y-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400 flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-[18px] text-[var(--text-primary)]">
                Monthly Spending Trends
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Airtime, Data, Electricity & Cable TV spending grouped dynamically by month
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#1D6FF2]" />
                <span className="text-[var(--text-muted)]">Airtime:</span>
                <span className="font-bold text-[var(--text-primary)] tabular-nums">
                  {formatNaira(sixMonthTotals.airtime, false)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                <span className="text-[var(--text-muted)]">Data:</span>
                <span className="font-bold text-[var(--text-primary)] tabular-nums">
                  {formatNaira(sixMonthTotals.data, false)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]" />
                <span className="text-[var(--text-muted)]">Electricity:</span>
                <span className="font-bold text-[var(--text-primary)] tabular-nums">
                  {formatNaira(sixMonthTotals.electricity, false)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#8B5CF6]" />
                <span className="text-[var(--text-muted)]">Cable TV:</span>
                <span className="font-bold text-[var(--text-primary)] tabular-nums">
                  {formatNaira(sixMonthTotals.cable, false)}
                </span>
              </div>
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface-muted)]">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'airtime', label: 'Airtime' },
                  { id: 'data', label: 'Data' },
                  { id: 'electricity', label: 'Electricity' },
                  { id: 'cable', label: 'Cable TV' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setChartSeries(item.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    chartSeries === item.id
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="w-full h-[250px] min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={spendingTrends}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--border-subtle)"
              />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                width={54}
                tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
                tickFormatter={(value: number) =>
                  value >= 1000 ? `₦${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k` : `₦${value}`
                }
              />
              <Tooltip
                cursor={{ stroke: 'var(--border-subtle)', strokeWidth: 1.5 }}
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const fullLabel = (payload[0]?.payload as { fullLabel?: string })?.fullLabel;
                  return (
                    <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-lg px-3.5 py-2.5 text-xs space-y-1.5">
                      <p className="font-display font-bold text-[var(--text-primary)]">
                        {fullLabel}
                      </p>
                      {payload.map((entry) => (
                        <div
                          key={String(entry.dataKey)}
                          className="flex items-center justify-between gap-4"
                        >
                          <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: entry.color }}
                            />
                            <span>{entry.name}</span>
                          </span>
                          <span className="font-bold text-[var(--text-primary)] tabular-nums">
                            {formatNaira(Number(entry.value ?? 0))}
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                }}
              />
              {(chartSeries === 'all' || chartSeries === 'airtime') && (
                <Line
                  type="monotone"
                  dataKey="airtime"
                  name="Airtime"
                  stroke="#1D6FF2"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, strokeWidth: 2, fill: 'var(--bg-surface)' }}
                  activeDot={{ r: 5.5, strokeWidth: 2 }}
                />
              )}
              {(chartSeries === 'all' || chartSeries === 'data') && (
                <Line
                  type="monotone"
                  dataKey="data"
                  name="Data"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, strokeWidth: 2, fill: 'var(--bg-surface)' }}
                  activeDot={{ r: 5.5, strokeWidth: 2 }}
                />
              )}
              {(chartSeries === 'all' || chartSeries === 'electricity') && (
                <Line
                  type="monotone"
                  dataKey="electricity"
                  name="Electricity"
                  stroke="#F59E0B"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, strokeWidth: 2, fill: 'var(--bg-surface)' }}
                  activeDot={{ r: 5.5, strokeWidth: 2 }}
                />
              )}
              {(chartSeries === 'all' || chartSeries === 'cable') && (
                <Line
                  type="monotone"
                  dataKey="cable"
                  name="Cable TV"
                  stroke="#8B5CF6"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, strokeWidth: 2, fill: 'var(--bg-surface)' }}
                  activeDot={{ r: 5.5, strokeWidth: 2 }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Dismissible Status Notification Banner */}
      {!bannerDismissed && (
        <div className="rounded-xl bg-[#EAF1FD] dark:bg-slate-900 border border-[#D4E2FA] dark:border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-500/15 text-amber-500 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4 fill-amber-400 text-amber-500 dark:text-amber-400" />
            </div>
            <p className="text-[13.5px] font-medium text-[var(--text-primary)]">
              Your account is active and ready for all services.
            </p>
          </div>
          <button
            type="button"
            onClick={dismissBanner}
            aria-label="Dismiss account notice"
            className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-blue-200/40 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
