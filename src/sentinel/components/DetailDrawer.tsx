import React, { useEffect } from 'react';
import { Lock, X } from 'lucide-react';
import { DemoModeIndicator } from './DemoModeIndicator';

interface DetailDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const DetailDrawer: React.FC<DetailDrawerProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#071D49]/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 w-full max-w-xl h-full bg-white dark:bg-[#0D1830] border-l border-[#E2E8F0] dark:border-slate-800 shadow-2xl flex flex-col"
      >
        <div className="px-6 py-4 border-b border-[#E2E8F0] dark:border-slate-800 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display font-bold text-base text-[#172033] dark:text-white">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close detail panel"
            className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] dark:hover:text-white hover:bg-[#F5F7FB] dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto space-y-5">
          <DemoModeIndicator compact />
          {children}
        </div>

        {footer && (
          <div className="px-6 py-4 border-t border-[#E2E8F0] dark:border-slate-800 bg-[#F5F7FB] dark:bg-slate-900/60">
            {footer}
          </div>
        )}
      </aside>
    </div>
  );
};

export const BackendRequiredActionButton: React.FC<{
  label: string;
}> = ({ label }) => (
  <button
    type="button"
    disabled
    title="Available after backend integration"
    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-slate-100 dark:bg-slate-800/70 text-xs font-semibold text-[#64748B] dark:text-slate-400 cursor-not-allowed"
  >
    <Lock className="w-3.5 h-3.5 shrink-0" />
    <span>{label} — Available after backend integration</span>
  </button>
);
