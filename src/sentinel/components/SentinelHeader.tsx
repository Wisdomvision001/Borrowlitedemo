import React from 'react';
import { AlertOctagon, Menu, Moon, RefreshCw, Sun } from 'lucide-react';
import { SentinelPage } from '../../types';
import { useApp } from '../../context/AppContext';

export const SENTINEL_PAGE_TITLES: Record<SentinelPage, string> = {
  overview: 'Sentinel Overview',
  'system-health': 'System Health',
  'transaction-monitoring': 'Transaction Monitoring',
  integrations: 'API & Integrations',
  'database-health': 'Database Health',
  'security-overview': 'Security Overview',
  'suspicious-logins': 'Suspicious Logins',
  'fraud-monitoring': 'Fraud Monitoring',
  incidents: 'Incidents',
  'audit-logs': 'Audit Logs',
  alerts: 'Alerts Centre',
};

interface SentinelHeaderProps {
  onOpenMobileMenu: () => void;
  onRefreshActive?: () => void;
  simulateError?: boolean;
  onToggleSimulateError?: () => void;
}

export const SentinelHeader: React.FC<SentinelHeaderProps> = ({
  onOpenMobileMenu,
  onRefreshActive,
  simulateError,
  onToggleSimulateError,
}) => {
  const { sentinelPage, theme, toggleTheme } = useApp();

  return (
    <header className="sticky top-0 z-30 h-16 px-4 sm:px-7 bg-white dark:bg-[#0D1830] border-b border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between gap-4 transition-colors">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open Sentinel navigation"
          className="lg:hidden p-2 -ml-2 rounded-lg text-[#172033] dark:text-white hover:bg-[#F5F7FB] dark:hover:bg-slate-800"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="font-display font-bold text-[#102A56] dark:text-blue-300 whitespace-nowrap">
            Sentinel SOC
          </span>
          <span className="text-[#64748B]" aria-hidden="true">
            /
          </span>
          <span className="font-semibold text-[#172033] dark:text-white truncate">
            {SENTINEL_PAGE_TITLES[sentinelPage]}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {onToggleSimulateError && (
          <button
            type="button"
            onClick={onToggleSimulateError}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
              simulateError
                ? 'border-[#DC2626] bg-[#DC2626]/10 text-[#DC2626] dark:text-red-400'
                : 'border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-[#F5F7FB] dark:hover:bg-slate-800 text-[#64748B] dark:text-slate-300'
            }`}
          >
            <AlertOctagon className="w-3.5 h-3.5" />
            <span className="hidden md:inline">
              {simulateError ? 'Clear Error Preview' : 'Preview Error State'}
            </span>
          </button>
        )}

        {onRefreshActive && (
          <button
            type="button"
            onClick={onRefreshActive}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-[#F5F7FB] dark:hover:bg-slate-800 text-xs font-semibold text-[#172033] dark:text-slate-200 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#2563EB]" />
            <span className="hidden sm:inline">Reload Sample</span>
          </button>
        )}

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="p-2 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-[#F5F7FB] dark:hover:bg-slate-800 text-[#172033] dark:text-slate-200 transition-colors"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-[#102A56]" />
          )}
        </button>
      </div>
    </header>
  );
};
