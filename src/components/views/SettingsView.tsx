import React, { useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  LogOut,
  Moon,
  Palette,
  RotateCcw,
  Shield,
  Sun,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SettingsView: React.FC = () => {
  const { userProfile, updateProfile, resetDemoData, logout, theme, setTheme, showToast } = useApp();
  const [firstName, setFirstName] = useState(userProfile.firstName);
  const [lastName, setLastName] = useState(userProfile.lastName);
  const [email, setEmail] = useState(userProfile.email);
  const [phone, setPhone] = useState(userProfile.phone);
  const [newPin, setNewPin] = useState(userProfile.transactionPin);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      firstName: firstName.trim() || 'John',
      lastName: lastName.trim() || 'Doe',
      email: email.trim(),
      phone: phone.trim(),
    });
    setSavedBanner(true);
    showToast('Profile information updated.', 'success');
    setTimeout(() => setSavedBanner(false), 2500);
  };

  const handleSavePin = () => {
    if (newPin.length !== 4) {
      showToast('Transaction PIN must be exactly 4 digits.', 'warning');
      return;
    }
    updateProfile({ transactionPin: newPin });
    showToast('4-digit Transaction PIN updated.', 'success');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-[28px] text-[var(--text-primary)]">
          Settings
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-0.5">
          Manage your appearance theme, profile details, borrowing preferences, and security options.
        </p>
      </div>

      {/* Appearance & Theme Switcher */}
      <div className="bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400 flex items-center justify-center shrink-0">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-[var(--text-primary)]">
                Appearance & Theme
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Switch between crisp Light Mode and low-glare Dark Mode across the dashboard.
              </p>
            </div>
          </div>

          <div
            role="radiogroup"
            aria-label="Theme mode"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] self-start sm:self-auto"
          >
            <button
              type="button"
              role="radio"
              aria-checked={theme === 'light'}
              onClick={() => setTheme('light')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                theme === 'light'
                  ? 'bg-white text-[#0B1D48] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              <span>Light Mode</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={theme === 'dark'}
              onClick={() => setTheme('dark')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                theme === 'dark'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-blue-400" />
              <span>Dark Mode</span>
            </button>
          </div>
        </div>

        {/* Visual Theme Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`text-left p-4 rounded-xl border transition-all flex items-center justify-between gap-4 ${
              theme === 'light'
                ? 'border-[#0E5BEA] bg-blue-50/60 dark:bg-blue-500/10 ring-1 ring-[#0E5BEA]'
                : 'border-[var(--border-subtle)] hover:bg-[var(--bg-surface-subtle)]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-9 rounded-lg bg-[#EFF4FB] border border-slate-200 p-1.5 flex flex-col justify-between shrink-0">
                <div className="w-6 h-1.5 rounded bg-[#061A4D]" />
                <div className="flex gap-1">
                  <div className="w-4 h-2.5 rounded bg-white border border-slate-200" />
                  <div className="flex-1 h-2.5 rounded bg-[#0E5BEA]" />
                </div>
              </div>
              <div>
                <p className="font-display font-bold text-sm text-[var(--text-primary)]">
                  Light Canvas
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Ice-blue backdrop with crisp white cards
                </p>
              </div>
            </div>
            {theme === 'light' && (
              <CheckCircle2 className="w-5 h-5 text-[#0E5BEA] shrink-0" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`text-left p-4 rounded-xl border transition-all flex items-center justify-between gap-4 ${
              theme === 'dark'
                ? 'border-[#3B82F6] bg-blue-500/10 ring-1 ring-[#3B82F6]'
                : 'border-[var(--border-subtle)] hover:bg-[var(--bg-surface-subtle)]'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-9 rounded-lg bg-[#070E1E] border border-slate-700 p-1.5 flex flex-col justify-between shrink-0">
                <div className="w-6 h-1.5 rounded bg-slate-200" />
                <div className="flex gap-1">
                  <div className="w-4 h-2.5 rounded bg-slate-800 border border-slate-700" />
                  <div className="flex-1 h-2.5 rounded bg-[#3B82F6]" />
                </div>
              </div>
              <div>
                <p className="font-display font-bold text-sm text-[var(--text-primary)]">
                  Dark Slate
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Deep midnight canvas for low-light comfort
                </p>
              </div>
            </div>
            {theme === 'dark' && (
              <CheckCircle2 className="w-5 h-5 text-[#3B82F6] shrink-0" />
            )}
          </button>
        </div>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none space-y-5"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400 flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base text-[var(--text-primary)]">
              Profile Information
            </h2>
            <p className="text-xs text-[var(--text-muted)]">{userProfile.accountTier}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              First Name
            </label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Last Name
            </label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
              Primary Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pt-1">
          {savedBanner ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>Changes saved</span>
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white text-xs font-bold transition-colors"
          >
            Save Changes
          </button>
        </div>
      </form>

      {/* Preferences */}
      <div className="bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400 flex items-center justify-center">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display font-bold text-base text-[var(--text-primary)]">
              Security & Automation
            </h2>
            <p className="text-xs text-[var(--text-muted)]">Control repayments and wallet alerts</p>
          </div>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          <label className="py-3.5 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Auto-Repay on Due Date
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Automatically settle active borrowings from your wallet on the due date.
              </p>
            </div>
            <input
              type="checkbox"
              checked={userProfile.autoRepay}
              onChange={(e) => {
                const enabled = e.target.checked;
                updateProfile({ autoRepay: enabled });
                showToast(
                  enabled ? 'Auto-Repay enabled for due dates.' : 'Auto-Repay disabled.',
                  'info'
                );
              }}
              className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-[#0E5BEA] focus:ring-blue-500"
            />
          </label>

          <label className="py-3.5 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Low Wallet Balance Alerts
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Receive a notification when your wallet drops below ₦1,000.00.
              </p>
            </div>
            <input
              type="checkbox"
              checked={userProfile.lowBalanceAlert}
              onChange={(e) => {
                const enabled = e.target.checked;
                updateProfile({ lowBalanceAlert: enabled });
                showToast(
                  enabled ? 'Low balance alerts turned on.' : 'Low balance alerts turned off.',
                  'info'
                );
              }}
              className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-[#0E5BEA] focus:ring-blue-500"
            />
          </label>

          <label className="py-3.5 flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Require Confirmation on Bill Payments
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Show 4-digit PIN & order summary confirmation before debiting wallet or borrowing.
              </p>
            </div>
            <input
              type="checkbox"
              checked={userProfile.transactionPinEnabled}
              onChange={(e) => {
                const enabled = e.target.checked;
                updateProfile({ transactionPinEnabled: enabled });
                showToast(
                  enabled ? 'Transaction PIN prompt enabled.' : 'Transaction PIN prompt disabled.',
                  'info'
                );
              }}
              className="w-4 h-4 rounded border-slate-300 dark:border-slate-600 text-[#0E5BEA] focus:ring-blue-500"
            />
          </label>

          <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-2.5">
              <KeyRound className="w-4 h-4 text-[#0E5BEA] dark:text-blue-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  4-Digit Transaction PIN
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Used to authorize bill payments, airtime/data purchases, borrowing, and repayments.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                aria-label="4-Digit Transaction PIN"
                className="w-24 px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-center font-mono text-sm font-bold text-[var(--text-primary)] tracking-widest focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={handleSavePin}
                className="px-4 py-2 rounded-full bg-[var(--bg-surface-muted)] hover:bg-[#0E5BEA] text-[var(--text-primary)] hover:text-white text-xs font-bold transition-colors whitespace-nowrap"
              >
                Update PIN
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Account Actions & Session */}
      <div className="bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-base text-[var(--text-primary)]">
            Account Session & Demo State
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Restore initial demo balances or sign out to switch/create another account.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[var(--border-subtle)] hover:border-amber-300 dark:hover:border-amber-500/40 hover:bg-amber-50 dark:hover:bg-amber-500/10 text-xs font-bold text-[var(--text-secondary)] hover:text-amber-700 dark:hover:text-amber-400 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Demo Data</span>
          </button>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-red-200 dark:border-red-500/30 bg-red-50/70 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 text-xs font-bold text-red-700 dark:text-red-400 transition-colors whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
};
