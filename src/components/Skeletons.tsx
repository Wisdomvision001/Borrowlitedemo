import React from 'react';

interface SkeletonBoxProps {
  className?: string;
}

export const SkeletonBox: React.FC<SkeletonBoxProps> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`skeleton-shimmer rounded-lg ${className}`}
  />
);

export const DashboardSkeleton: React.FC = () => (
  <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
    {/* Top Hero Grid */}
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
      {/* Left Column */}
      <div className="xl:col-span-7 flex flex-col justify-between gap-5">
        <div className="pt-1 space-y-2.5">
          <SkeletonBox className="h-9 w-64 sm:w-80 rounded-xl" />
          <SkeletonBox className="h-4 w-48 rounded-lg" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Wallet Balance Card Skeleton */}
          <div className="rounded-2xl bg-[var(--bg-surface)] p-5 border border-[var(--border-card)] flex flex-col justify-between min-h-[158px]">
            <div className="flex items-start gap-3.5">
              <SkeletonBox className="w-11 h-11 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2.5 pt-0.5">
                <SkeletonBox className="h-3.5 w-24" />
                <SkeletonBox className="h-7 w-36 rounded-lg" />
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <SkeletonBox className="h-9 w-32 rounded-full" />
            </div>
          </div>

          {/* Active Borrowing Card Skeleton */}
          <div className="rounded-2xl bg-[var(--bg-surface)] p-5 border border-[var(--border-card)] flex flex-col justify-between min-h-[158px]">
            <div className="flex items-start gap-3.5">
              <SkeletonBox className="w-11 h-11 rounded-xl shrink-0" />
              <div className="flex-1 space-y-2.5 pt-0.5">
                <SkeletonBox className="h-3.5 w-28" />
                <SkeletonBox className="h-7 w-32 rounded-lg" />
                <SkeletonBox className="h-3 w-28" />
              </div>
            </div>
            <div className="mt-3 flex justify-end">
              <SkeletonBox className="h-4 w-24" />
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Promo Banner Skeleton */}
      <div className="xl:col-span-5">
        <div className="h-full min-h-[246px] rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-card)] p-6 flex flex-col justify-between">
          <div className="space-y-3 max-w-[65%]">
            <SkeletonBox className="h-6 w-32 rounded-lg" />
            <SkeletonBox className="h-4 w-48" />
            <SkeletonBox className="h-3.5 w-56" />
            <SkeletonBox className="h-3.5 w-44" />
          </div>
          <SkeletonBox className="h-10 w-36 rounded-full" />
        </div>
      </div>
    </div>

    {/* Quick Actions 6-Tile Strip Skeleton */}
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div
          key={idx}
          className="bg-[var(--bg-surface)] rounded-2xl p-4 border border-[var(--border-card)] flex flex-col items-center justify-center gap-2.5"
        >
          <SkeletonBox className="w-10 h-10 rounded-xl" />
          <div className="space-y-1.5 flex flex-col items-center">
            <SkeletonBox className="h-3.5 w-14" />
            <SkeletonBox className="h-3.5 w-16" />
          </div>
        </div>
      ))}
    </div>

    {/* Bottom 2-Column Section Skeleton */}
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Recent Transactions Skeleton */}
      <div className="lg:col-span-7 bg-[var(--bg-surface)] rounded-2xl p-5 sm:p-6 border border-[var(--border-card)] space-y-4">
        <div className="flex items-center justify-between">
          <SkeletonBox className="h-5 w-40" />
          <SkeletonBox className="h-4 w-16" />
        </div>
        <div className="divide-y divide-[var(--border-subtle)]">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <SkeletonBox className="w-11 h-11 rounded-full shrink-0" />
                <div className="space-y-2">
                  <SkeletonBox className="h-4 w-36" />
                  <SkeletonBox className="h-3 w-28" />
                </div>
              </div>
              <div className="space-y-2 flex flex-col items-end">
                <SkeletonBox className="h-4 w-24" />
                <SkeletonBox className="h-3 w-16" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Borrowing Status Donut Skeleton */}
      <div className="lg:col-span-5 bg-[var(--bg-surface)] rounded-2xl p-5 sm:p-6 border border-[var(--border-card)] flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4">
          <SkeletonBox className="h-5 w-44" />
          <SkeletonBox className="h-4 w-20" />
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-6 my-auto py-2">
          <div className="w-[134px] h-[134px] rounded-full border-[12px] border-[var(--bg-surface-muted)] flex items-center justify-center shrink-0">
            <SkeletonBox className="w-12 h-8 rounded-lg" />
          </div>
          <div className="flex-1 w-full space-y-3.5">
            <div className="space-y-1.5">
              <SkeletonBox className="h-3 w-24" />
              <SkeletonBox className="h-6 w-28" />
            </div>
            <div className="space-y-1.5">
              <SkeletonBox className="h-3 w-20" />
              <SkeletonBox className="h-5 w-24" />
            </div>
            <SkeletonBox className="h-10 w-full rounded-full" />
          </div>
        </div>
      </div>
    </div>

    {/* Monthly Spending Trends Chart Skeleton */}
    <div className="bg-[var(--bg-surface)] rounded-2xl p-5 sm:p-6 border border-[var(--border-card)] space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <SkeletonBox className="w-10 h-10 rounded-xl shrink-0" />
          <div className="space-y-2">
            <SkeletonBox className="h-5 w-48" />
            <SkeletonBox className="h-3 w-64" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <SkeletonBox className="h-4 w-24" />
          <SkeletonBox className="h-4 w-24" />
          <SkeletonBox className="h-8 w-36 rounded-xl" />
        </div>
      </div>
      <div className="h-[240px] flex items-end gap-4 pt-6 pb-2 px-2">
        {[42, 68, 54, 60, 82, 48].map((pct, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
            <div
              className="w-full max-w-[44px] skeleton-shimmer rounded-t-lg"
              style={{ height: `${pct}%` }}
            />
            <SkeletonBox className="h-3 w-8" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const TransactionsSkeleton: React.FC = () => (
  <div className="space-y-6" aria-busy="true" aria-label="Loading transactions">
    <div className="space-y-2">
      <SkeletonBox className="h-8 w-44 rounded-xl" />
      <SkeletonBox className="h-4 w-80" />
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div
          key={idx}
          className="bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-card)] space-y-2.5"
        >
          <SkeletonBox className="h-3.5 w-32" />
          <SkeletonBox className="h-7 w-28 rounded-lg" />
        </div>
      ))}
    </div>

    <div className="bg-[var(--bg-surface)] rounded-2xl p-5 sm:p-6 border border-[var(--border-card)] space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <SkeletonBox className="h-9 w-full lg:w-[420px] rounded-xl" />
        <SkeletonBox className="h-9 w-full lg:w-72 rounded-xl" />
      </div>

      <div className="divide-y divide-[var(--border-subtle)]">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="py-3.5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <SkeletonBox className="w-9 h-9 rounded-full shrink-0" />
              <div className="space-y-1.5">
                <SkeletonBox className="h-3.5 w-36" />
                <SkeletonBox className="h-3 w-24" />
              </div>
            </div>
            <SkeletonBox className="hidden sm:block h-3.5 w-24" />
            <SkeletonBox className="hidden md:block h-3.5 w-28" />
            <SkeletonBox className="hidden lg:block h-3.5 w-32" />
            <div className="space-y-1.5 flex flex-col items-end">
              <SkeletonBox className="h-4 w-20" />
              <SkeletonBox className="h-3 w-14" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const ServiceViewSkeleton: React.FC = () => (
  <div className="space-y-6" aria-busy="true" aria-label="Loading service">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="space-y-2">
        <SkeletonBox className="h-8 w-44 rounded-xl" />
        <SkeletonBox className="h-4 w-72" />
      </div>
      <SkeletonBox className="h-10 w-44 rounded-xl" />
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] space-y-6">
        <SkeletonBox className="h-11 w-full rounded-xl" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonBox key={i} className="h-12 rounded-xl" />
          ))}
        </div>
        <div className="space-y-2">
          <SkeletonBox className="h-3.5 w-28" />
          <SkeletonBox className="h-11 w-full rounded-xl" />
        </div>
        <div className="space-y-2">
          <SkeletonBox className="h-3.5 w-24" />
          <SkeletonBox className="h-11 w-full rounded-xl" />
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonBox key={i} className="h-9 rounded-lg" />
            ))}
          </div>
        </div>
        <SkeletonBox className="h-11 w-full rounded-full" />
      </div>

      <div className="lg:col-span-5 bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] space-y-4">
        <SkeletonBox className="h-5 w-36" />
        <div className="space-y-3 pt-1">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between">
              <SkeletonBox className="h-3.5 w-24" />
              <SkeletonBox className="h-3.5 w-28" />
            </div>
          ))}
        </div>
        <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between">
          <SkeletonBox className="h-4 w-24" />
          <SkeletonBox className="h-6 w-28" />
        </div>
      </div>
    </div>
  </div>
);

export const ListViewSkeleton: React.FC = () => (
  <div className="space-y-6" aria-busy="true" aria-label="Loading view">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="space-y-2">
        <SkeletonBox className="h-8 w-44 rounded-xl" />
        <SkeletonBox className="h-4 w-72" />
      </div>
      <SkeletonBox className="h-10 w-40 rounded-full" />
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div
          key={idx}
          className="bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-card)] space-y-2.5"
        >
          <SkeletonBox className="h-3.5 w-28" />
          <SkeletonBox className="h-7 w-28 rounded-lg" />
        </div>
      ))}
    </div>

    <div className="bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] divide-y divide-[var(--border-subtle)]">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <SkeletonBox className="w-11 h-11 rounded-xl shrink-0" />
            <div className="space-y-2">
              <SkeletonBox className="h-4 w-44" />
              <SkeletonBox className="h-3 w-56" />
            </div>
          </div>
          <SkeletonBox className="h-9 w-28 rounded-full shrink-0" />
        </div>
      ))}
    </div>
  </div>
);
