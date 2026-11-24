import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Globe,
  LogOut,
  Menu,
  Moon,
  ReceiptText,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sun,
  User,
  Wallet,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatNaira } from '../data/mockData';
import { NavRoute } from '../types';

interface HeaderProps {
  onToggleSidebar: () => void;
}

const ROUTE_TITLES: Record<NavRoute, string> = {
  dashboard: 'Dashboard',
  airtime: 'Buy Airtime',
  data: 'Buy Data',
  electricity: 'Electricity Bills',
  cable: 'Cable TV',
  borrow: 'Borrow Services',
  repayments: 'Repayments',
  transactions: 'Transactions',
  beneficiaries: 'Beneficiaries',
  referrals: 'Referrals',
  notifications: 'Notifications',
  settings: 'Settings',
};

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const {
    activeRoute,
    navigate,
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    userProfile,
    walletBalance,
    setFundModalOpen,
    resetDemoData,
    openWebsite,
    openSentinel,
    logout,
    theme,
    toggleTheme,
    isViewLoading,
    refreshView,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const initials = `${userProfile.firstName.charAt(0)}${userProfile.lastName.charAt(0)}`.toUpperCase();

  return (
    <header className="sticky top-0 z-30 h-16 px-4 sm:px-7 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-4 transition-colors">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation sidebar"
          className="p-2 -ml-2 rounded-lg text-[var(--text-primary)] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => navigate('dashboard')}
          className="flex items-center gap-2.5 min-w-0 rounded-xl py-1 pr-2 hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#EFF6FF] to-[#CFE1FE] ring-1 ring-blue-200/80 dark:ring-blue-300/30 flex items-center justify-center shrink-0 p-1 shadow-xs">
            <img
              src="/assets/aistudio/ico_7787926f.webp"
              alt="BorrowLite"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain mix-blend-multiply"
            />
          </span>
          <span className="font-display font-bold text-[16px] tracking-tight text-[var(--text-primary)] whitespace-nowrap">
            Borrow<span className="text-[#0E5BEA] dark:text-[#60A5FA]">Lite</span>
          </span>
        </button>

        {activeRoute !== 'dashboard' && (
          <div className="hidden sm:flex items-center gap-2 text-sm min-w-0">
            <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">/</span>
            <span className="font-semibold text-[var(--text-secondary)] truncate">
              {ROUTE_TITLES[activeRoute]}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Refresh / Skeleton Loading Trigger */}
        <button
          type="button"
          onClick={refreshView}
          disabled={isViewLoading}
          aria-label="Refresh view"
          title="Refresh data"
          className="p-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <RefreshCw className={`w-4 h-4 ${isViewLoading ? 'animate-spin text-[#0E5BEA] dark:text-blue-400' : ''}`} />
        </button>

        {/* Always-Visible Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-muted)] text-xs font-semibold text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="hidden sm:inline">Light</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-[#0E5BEA] shrink-0" />
              <span className="hidden sm:inline">Dark</span>
            </>
          )}
        </button>

        {/* Notifications Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            className="relative p-2.5 rounded-full text-[var(--text-primary)] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Bell className="w-5 h-5" />
            {unreadNotificationCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[17px] h-[17px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center leading-none tabular-nums">
                {unreadNotificationCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] shadow-xl overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
                <span className="font-display font-semibold text-sm text-[var(--text-primary)]">
                  Notifications
                </span>
                {unreadNotificationCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-medium text-[#0E5BEA] dark:text-blue-400 hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-subtle)]">
                {notifications.slice(0, 5).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      markNotificationRead(n.id);
                      if (n.targetRoute) navigate(n.targetRoute);
                      setNotifOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-[var(--bg-surface-subtle)] transition-colors flex items-start gap-3 ${
                      !n.read ? 'bg-blue-50/50 dark:bg-blue-500/10' : ''
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13px] font-semibold text-[var(--text-primary)] truncate">
                          {n.title}
                        </p>
                        <span className="text-[11px] text-[var(--text-muted)] whitespace-nowrap shrink-0">
                          {n.timestamp}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5 line-clamp-2">
                        {n.message}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  navigate('notifications');
                  setNotifOpen(false);
                }}
                className="w-full py-2.5 text-xs font-semibold text-[#0E5BEA] dark:text-blue-400 bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-muted)] transition-colors border-t border-[var(--border-subtle)]"
              >
                View All Notifications
              </button>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 py-1.5 pl-1.5 pr-2.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <div className="w-8 h-8 rounded-full bg-[#061A4D] dark:bg-blue-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
              {initials}
            </div>
            <span className="hidden sm:inline text-[13.5px] font-semibold text-[var(--text-primary)] whitespace-nowrap">
              {userProfile.firstName} {userProfile.lastName}
            </span>
            <ChevronDown className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-subtle)] shadow-xl overflow-hidden z-50">
              <div className="px-4 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
                <p className="font-display font-semibold text-sm text-[var(--text-primary)]">
                  {userProfile.firstName} {userProfile.lastName}
                </p>
                <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">{userProfile.email}</p>
                <p className="text-[11px] font-semibold text-[#0E5BEA] dark:text-blue-400 mt-0.5">
                  {userProfile.accountTier}
                </p>
                <div className="mt-2 pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                  <span className="text-[var(--text-muted)]">Wallet</span>
                  <span className="font-semibold text-[var(--text-primary)] tabular-nums">
                    {formatNaira(walletBalance)}
                  </span>
                </div>
              </div>
              <div className="p-1.5 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setFundModalOpen(true);
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] transition-colors"
                >
                  <Wallet className="w-4 h-4 text-[#0E5BEA] dark:text-blue-400" />
                  <span>Fund Wallet</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('transactions');
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] transition-colors"
                >
                  <ReceiptText className="w-4 h-4 text-[var(--text-muted)]" />
                  <span>Transaction History</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('beneficiaries');
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] transition-colors"
                >
                  <User className="w-4 h-4 text-[var(--text-muted)]" />
                  <span>Saved Beneficiaries</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleTheme();
                  }}
                  className="w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-[13px] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    {theme === 'dark' ? (
                      <Sun className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Moon className="w-4 h-4 text-[var(--text-muted)]" />
                    )}
                    <span>{theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate('settings');
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] transition-colors"
                >
                  <Settings className="w-4 h-4 text-[var(--text-muted)]" />
                  <span>Account Settings</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    openSentinel('overview');
                  }}
                  className="w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium text-[#0E5BEA] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>BorrowLite Sentinel (SOC)</span>
                  </span>
                  <span className="text-[10px] font-bold uppercase text-amber-600 dark:text-amber-400">
                    Demo
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    openWebsite('home');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] transition-colors"
                >
                  <Globe className="w-4 h-4 text-[#0E5BEA] dark:text-blue-400" />
                  <span>BorrowLite Website</span>
                </button>
              </div>
              <div className="p-1.5 border-t border-[var(--border-subtle)] space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    resetDemoData();
                    setProfileOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] text-[var(--text-muted)] hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset Demo Data</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
