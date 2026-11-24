import React from 'react';
import {
  Bell,
  Globe,
  Handshake,
  Headphones,
  Home,
  Moon,
  ReceiptText,
  RefreshCw,
  Settings,
  ShieldCheck,
  Smartphone,
  Sun,
  Tv,
  UserCheck,
  Users,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NavRoute } from '../types';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
}

const NAV_ITEMS: { id: NavRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'airtime', label: 'Buy Airtime', icon: Smartphone },
  { id: 'data', label: 'Buy Data', icon: Wifi },
  { id: 'electricity', label: 'Electricity', icon: Zap },
  { id: 'cable', label: 'Cable TV', icon: Tv },
  { id: 'borrow', label: 'Borrow Services', icon: Handshake },
  { id: 'repayments', label: 'Repayments', icon: RefreshCw },
  { id: 'transactions', label: 'Transactions', icon: ReceiptText },
  { id: 'beneficiaries', label: 'Beneficiaries', icon: UserCheck },
  { id: 'referrals', label: 'Referrals', icon: Users },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  mobileOpen,
  onCloseMobile,
  collapsed,
}) => {
  const {
    activeRoute,
    navigate,
    openWebsite,
    openSentinel,
    unreadNotificationCount,
    setSupportModalOpen,
    theme,
    toggleTheme,
  } = useApp();

  const handleSelect = (route: NavRoute) => {
    navigate(route);
    onCloseMobile();
  };

  const renderBrand = (isCollapsed: boolean) => (
    <div className={`flex items-center ${isCollapsed ? 'justify-center px-2' : 'gap-3 px-5'} pt-6 pb-5`}>
      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#EFF6FF] to-[#CFE1FE] ring-1 ring-white/30 flex items-center justify-center shrink-0 shadow-md p-1.5">
        <img
          src="/assets/aistudio/ico_7787926f.webp"
          alt="BorrowLite logo"
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain mix-blend-multiply"
        />
      </div>
      {!isCollapsed && (
        <div className="min-w-0">
          <div className="font-display font-bold text-[19px] leading-tight tracking-tight text-white whitespace-nowrap">
            Borrow<span className="text-[#60A5FA]">Lite</span>
          </div>
          <div className="text-[11px] text-blue-200/75 leading-tight whitespace-nowrap">
            Fast. Simple. Reliable.
          </div>
        </div>
      )}
    </div>
  );

  const sidebarContent = (isCollapsed: boolean) => (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#061A4D] via-[#051746] to-[#041239] text-white select-none">
      <div className="flex items-center justify-between">
        {renderBrand(isCollapsed)}
        {mobileOpen && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden mr-4 p-2 rounded-lg text-blue-100/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav
        aria-label="Primary navigation"
        className={`flex-1 overflow-y-auto ${isCollapsed ? 'px-2' : 'px-3.5'} py-1 space-y-1`}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              title={isCollapsed ? item.label : undefined}
              className={`w-full flex items-center ${
                isCollapsed ? 'justify-center px-2 py-2.5' : 'justify-between px-3.5 py-2.5'
              } rounded-xl text-[13.5px] font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                isActive
                  ? 'bg-gradient-to-r from-[#1366F6] to-[#094BCE] text-white shadow-[0_6px_16px_rgba(14,91,234,0.38)]'
                  : 'text-[#C8D6F3] hover:text-white hover:bg-white/[0.07]'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-[17px] h-[17px] shrink-0 ${
                    isActive ? 'text-white' : 'text-[#89A7E6]'
                  }`}
                />
                {!isCollapsed && (
                  <span className="truncate whitespace-nowrap">{item.label}</span>
                )}
              </span>
              {!isCollapsed && item.id === 'notifications' && unreadNotificationCount > 0 && (
                <span className="ml-2 px-1.5 py-0.5 text-[11px] font-semibold leading-none rounded-md bg-white/15 text-white tabular-nums">
                  {unreadNotificationCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className={`${isCollapsed ? 'p-2 space-y-2' : 'p-4 space-y-2.5'} mt-auto`}>
        {isCollapsed ? (
          <>
            <button
              type="button"
              onClick={() => {
                openSentinel('overview');
                onCloseMobile();
              }}
              title="BorrowLite Sentinel (SOC)"
              aria-label="Open BorrowLite Sentinel monitoring console"
              className="w-full h-10 rounded-xl bg-[#0D2566] hover:bg-[#123180] flex items-center justify-center text-blue-200 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                openWebsite('home');
                onCloseMobile();
              }}
              title="Public Website"
              aria-label="Open BorrowLite public website"
              className="w-full h-10 rounded-xl bg-[#0D2566] hover:bg-[#123180] flex items-center justify-center text-blue-200 transition-colors"
            >
              <Globe className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme"
              className="w-full h-10 rounded-xl bg-[#0D2566] hover:bg-[#123180] flex items-center justify-center text-blue-200 transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-blue-200" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setSupportModalOpen(true)}
              title="Contact Support"
              aria-label="Contact Support"
              className="w-full h-11 rounded-xl bg-[#0D2566] hover:bg-[#123180] flex items-center justify-center text-blue-200 transition-colors"
            >
              <Headphones className="w-5 h-5" />
            </button>
          </>
        ) : (
          <>
            <div className="px-1 pt-1 text-[10px] font-bold uppercase tracking-wider text-blue-200/60">
              Admin & Operations
            </div>
            <button
              type="button"
              onClick={() => {
                openSentinel('overview');
                onCloseMobile();
              }}
              className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#1366F6]/25 hover:bg-[#1366F6]/40 border border-[#60A5FA]/30 text-[13px] font-semibold text-white transition-colors"
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <ShieldCheck className="w-4 h-4 text-[#60A5FA] shrink-0" />
                <span className="truncate whitespace-nowrap">BorrowLite Sentinel</span>
              </span>
              <span className="px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 text-[9.5px] font-bold uppercase tracking-wider shrink-0">
                Demo
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                openWebsite('home');
                onCloseMobile();
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-[13px] font-medium text-blue-100 transition-colors"
            >
              <Globe className="w-4 h-4 text-[#60A5FA] shrink-0" />
              <span className="whitespace-nowrap">Public Website</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-[13px] font-medium text-blue-100 transition-colors"
            >
              <span className="flex items-center gap-2.5">
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400 shrink-0" />
                ) : (
                  <Moon className="w-4 h-4 text-[#89A7E6] shrink-0" />
                )}
                <span className="whitespace-nowrap">
                  {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
                </span>
              </span>
              <span
                className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                  theme === 'dark' ? 'bg-[#1366F6] justify-end' : 'bg-white/20 justify-start'
                }`}
                aria-hidden="true"
              >
                <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
              </span>
            </button>

            <div className="rounded-2xl bg-[#0B2361]/90 border border-white/10 p-4">
              <div className="flex items-start gap-3 mb-3.5">
                <div className="w-9 h-9 rounded-full bg-[#16398F] flex items-center justify-center shrink-0 text-[#60A5FA]">
                  <Headphones className="w-[18px] h-[18px]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-white leading-snug">
                    Need Help?
                  </div>
                  <p className="text-[11.5px] text-blue-200/75 leading-snug mt-0.5">
                    Our support team is here for you.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSupportModalOpen(true);
                  onCloseMobile();
                }}
                className="w-full py-2 px-3 rounded-full border border-white/25 hover:border-white/50 hover:bg-white/10 text-[12.5px] font-medium text-white transition-colors whitespace-nowrap"
              >
                Contact Support
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 dark:border-r dark:border-slate-800/80 ${
          collapsed ? 'w-[76px]' : 'w-[244px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent(collapsed)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#041239]/60 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[260px] max-w-[82vw] h-full shadow-2xl z-10">
            {sidebarContent(false)}
          </aside>
        </div>
      )}
    </>
  );
};
