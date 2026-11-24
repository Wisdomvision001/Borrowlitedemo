import React from 'react';
import { AlertOctagon, Inbox, RefreshCw } from 'lucide-react';
import { BorrowLiteIconLoader } from '../../components/LoadingScreen';

export const LoadingState: React.FC<{ label?: string }> = ({
  label = 'Loading demonstration monitoring snapshot...',
}) => (
  <div className="bg-white dark:bg-[#0D1830] rounded-xl border border-[#E2E8F0] dark:border-slate-800 p-6 space-y-4">
    <BorrowLiteIconLoader size="sm" label={label} />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((item) => (
        <div key={item} className="h-24 rounded-lg skeleton-shimmer" />
      ))}
    </div>
    <div className="h-48 rounded-lg skeleton-shimmer" />
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  onReset?: () => void;
  resetLabel?: string;
}> = ({ title, description, onReset, resetLabel = 'Reset Filters' }) => (
  <div className="bg-white dark:bg-[#0D1830] rounded-xl border border-[#E2E8F0] dark:border-slate-800 p-10 text-center space-y-3">
    <Inbox className="w-8 h-8 text-[#64748B] mx-auto opacity-70" />
    <h3 className="font-display font-bold text-sm text-[#172033] dark:text-white">
      {title}
    </h3>
    <p className="text-xs text-[#64748B] dark:text-slate-400 max-w-md mx-auto">
      {description}
    </p>
    {onReset && (
      <button
        type="button"
        onClick={onReset}
        className="mt-2 inline-flex items-center px-3.5 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-slate-700 text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:bg-[#EFF6FF] dark:hover:bg-slate-800 transition-colors"
      >
        {resetLabel}
      </button>
    )}
  </div>
);

export const ErrorState: React.FC<{
  message: string;
  onRetry: () => void;
}> = ({ message, onRetry }) => (
  <div
    role="alert"
    className="bg-white dark:bg-[#0D1830] rounded-xl border border-[#DC2626]/30 p-8 text-center space-y-3"
  >
    <AlertOctagon className="w-8 h-8 text-[#DC2626] mx-auto" />
    <h3 className="font-display font-bold text-sm text-[#172033] dark:text-white">
      Monitoring Data Unavailable
    </h3>
    <p className="text-xs text-[#64748B] dark:text-slate-400 max-w-md mx-auto">
      {message}
    </p>
    <button
      type="button"
      onClick={onRetry}
      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
    >
      <RefreshCw className="w-3.5 h-3.5" />
      <span>Retry Provider Fetch</span>
    </button>
  </div>
);
