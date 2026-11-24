import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Bell,
  Database,
  FileSearch,
  Globe,
  LayoutDashboard,
  LockKeyhole,
  PlugZap,
  ShieldAlert,
  ShieldCheck,
  UserX,
  X,
} from 'lucide-react';
import { SentinelPage } from '../../types';
import { useApp } from '../../context/AppContext';

interface SentinelSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const SENTINEL_GROUPS: {
  group: string;
  items: {
    id: SentinelPage;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}[] = [
  {
    group: 'Operations',
    items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'system-health', label: 'System Health', icon: Activity },
      { id: 'integrations', label: 'API & Integrations', icon: PlugZap },
      { id: 'database-health', label: 'Database Health', icon: Database },
    ],
  },
  {
    group: 'Integrity & Risk',
    items: [
      { id: 'transaction-monitoring', label: 'Transaction Monitoring', icon: AlertTriangle },
      { id: 'fraud-monitoring', label: 'Fraud Monitoring', icon: ShieldAlert },
    ],
  },
  {
    group: 'Security & Auth',
    items: [
      { id: 'security-overview', label: 'Security Overview', icon: ShieldCheck },
      { id: 'suspicious-logins', label: 'Suspicious Logins', icon: UserX },
    ],
  },
  {
    group: 'Response & Audit',
    items: [
      { id: 'incidents', label: 'Incidents', icon: LockKeyhole },
      { id: 'audit-logs', label: 'Audit Logs', icon: FileSearch },
      { id: 'alerts', label: 'Alerts Centre', icon: Bell },
    ],
  },
];

export const SentinelSidebar: React.FC<SentinelSidebarProps> = ({
  mobileOpen,
  onCloseMobile,
}) => {
  const { sentinelPage, openSentinel, openDashboard, openWebsite } = useApp();

  const handleNav = (page: SentinelPage) => {
    openSentinel(page);
    onCloseMobile();
  };

  const navBody = (
    <div className="flex flex-col h-full bg-[#071D49] text-white select-none">
      <div className="px-5 pt-5 pb-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#EFF6FF] to-[#CFE1FE] p-1 flex items-center justify-center shrink-0">
            <img
              src="/assets/aistudio/ico_7787926f.webp"
              alt="BorrowLite Sentinel"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain mix-blend-multiply"
            />
          </div>
          <div>
            <div className="font-display font-bold text-[15px] leading-tight">
              BorrowLite <span className="text-[#60A5FA]">Sentinel</span>
            </div>
            <div className="text-[10.5px] font-semibold uppercase tracking-wider text-amber-300">
              Demo SOC Console
            </div>
          </div>
        </div>
        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close Sentinel sidebar"
            className="lg:hidden p-1.5 rounded-lg text-blue-200 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav
        aria-label="Sentinel monitoring navigation"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-5"
      >
        {SENTINEL_GROUPS.map((section) => (
          <div key={section.group} className="space-y-1">
            <div className="px-3 text-[10.5px] font-bold uppercase tracking-wider text-blue-200/60">
              {section.group}
            </div>
            {section.items.map((item) => {
              const Icon = item.icon;
              const active = sentinelPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                    active
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'text-blue-100/80 hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-1.5">
        <button
          type="button"
          onClick={() => {
            openDashboard('dashboard');
            onCloseMobile();
          }}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.07] hover:bg-white/[0.13] text-xs font-semibold text-blue-100 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
          <span>Back to BorrowLite App</span>
        </button>
        <button
          type="button"
          onClick={() => {
            openWebsite('home');
            onCloseMobile();
          }}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/[0.08] text-xs font-medium text-blue-200/85 transition-colors"
        >
          <Globe className="w-3.5 h-3.5 shrink-0" />
          <span>Public Website</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[256px] shrink-0 border-r border-slate-800/40">
        <div className="sticky top-0 h-screen">{navBody}</div>
      </aside>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#071D49]/65 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] max-w-[85vw] h-full shadow-2xl">
            {navBody}
          </aside>
        </div>
      )}
    </>
  );
};
