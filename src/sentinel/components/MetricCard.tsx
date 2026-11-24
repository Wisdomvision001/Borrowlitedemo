import React from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  caption?: string;
  tone?: 'default' | 'success' | 'warning' | 'danger' | 'blue' | 'teal';
  icon?: React.ReactNode;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  caption,
  tone = 'default',
  icon,
}) => {
  const valueTone: Record<NonNullable<MetricCardProps['tone']>, string> = {
    default: 'text-[#172033] dark:text-white',
    success: 'text-[#16A34A] dark:text-emerald-400',
    warning: 'text-[#B45309] dark:text-amber-300',
    danger: 'text-[#DC2626] dark:text-red-400',
    blue: 'text-[#2563EB] dark:text-blue-400',
    teal: 'text-[#0D9488] dark:text-teal-300',
  };

  return (
    <div className="bg-white dark:bg-[#0D1830] rounded-xl border border-[#E2E8F0] dark:border-slate-800 p-4 sm:p-5 shadow-[0_1px_3px_rgba(16,42,86,0.04)] flex flex-col justify-between gap-2">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
          {label}
        </span>
        {icon && <span className="shrink-0">{icon}</span>}
      </div>
      <div className={`font-display font-bold text-2xl tabular-nums ${valueTone[tone]}`}>
        {value}
      </div>
      {caption && (
        <p className="text-[11px] text-[#64748B] dark:text-slate-400">{caption}</p>
      )}
    </div>
  );
};
