import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { PublicNavbar } from '../PublicNavbar';

interface AuthViewProps {
  initialMode?: 'login' | 'register';
}

export const AuthView: React.FC<AuthViewProps> = ({ initialMode = 'login' }) => {
  const {
    isAuthenticated,
    userProfile,
    login,
    register,
    loginDemo,
    openDashboard,
    postLoginRoute,
    availableAccounts,
  } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  // Login state
  const [loginEmail, setLoginEmail] = useState('john.doe@borrowlite.app');
  const [loginPassword, setLoginPassword] = useState('password123');

  // Register state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPin, setRegPin] = useState('1234');

  const [error, setError] = useState<string | null>(null);

  const selectedDestination = postLoginRoute ?? 'dashboard';

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = login(loginEmail, loginPassword);
    if (!res.ok) {
      setError(res.error ?? 'Unable to sign in.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (regPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (regPin.length !== 4) {
      setError('Transaction PIN must be exactly 4 digits.');
      return;
    }
    const res = register({
      firstName,
      lastName,
      email: regEmail,
      phone: regPhone,
      password: regPassword,
      pin: regPin,
    });
    if (!res.ok) {
      setError(res.error ?? 'Unable to create account.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors">
      {/* Shared Site Navigation Bar on Login/Register Page */}
      <PublicNavbar activePage={mode} />

      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-12">
        <div className="w-full max-w-md space-y-5">
          {isAuthenticated && (
            <div className="rounded-2xl bg-blue-50 dark:bg-blue-500/15 border border-blue-200 dark:border-blue-500/30 p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#061A4D] dark:text-blue-200">
                  Signed in as {userProfile.firstName} {userProfile.lastName}
                </p>
                <p className="text-[11px] text-[var(--text-secondary)] truncate">
                  Continue straight to your dashboard or switch accounts below.
                </p>
              </div>
                <button
                  type="button"
                  onClick={() => openDashboard(selectedDestination)}
                  className="px-3.5 py-2 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
                >
                  Open App →
                </button>
              </div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="bg-[var(--bg-surface)] rounded-2xl p-6 sm:p-8 border border-[var(--border-card)] shadow-[0_12px_36px_rgba(11,29,72,0.08)] dark:shadow-none space-y-6"
            >
              {/* Animated Tabs */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[var(--bg-surface-muted)] rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className={`relative py-2.5 rounded-lg text-xs font-bold z-10 transition-colors ${
                    mode === 'login'
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {mode === 'login' && (
                    <motion.span
                      layoutId="auth-mode-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[var(--bg-surface)] shadow-sm -z-10"
                    />
                  )}
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                  }}
                  className={`relative py-2.5 rounded-lg text-xs font-bold z-10 transition-colors ${
                    mode === 'register'
                      ? 'text-[var(--text-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {mode === 'register' && (
                    <motion.span
                      layoutId="auth-mode-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[var(--bg-surface)] shadow-sm -z-10"
                    />
                  )}
                  Create New Account
                </button>
              </div>

              <AnimatePresence mode="wait">
                {mode === 'login' ? (
                  <motion.form
                    key="auth-login"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={handleLogin}
                    className="space-y-4"
                  >
                    <div>
                      <h2 className="font-display font-bold text-xl text-[var(--text-primary)]">
                        Welcome back
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Sign in to your BorrowLite account to continue.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs font-medium text-red-700 dark:text-red-400">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white text-sm font-bold shadow-[0_8px_20px_rgba(14,91,234,0.28)] transition-colors"
                  >
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => loginDemo(selectedDestination)}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-surface-muted)] text-xs font-semibold text-[var(--text-primary)] transition-colors"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#0E5BEA] dark:text-[#60A5FA]" />
                    <span>Instant Demo Sign In (John Doe)</span>
                  </button>

                  {availableAccounts.length > 0 && (
                    <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
                      <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                        Saved Accounts on This Device
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {availableAccounts.map((acct) => (
                          <button
                            key={acct.email}
                            type="button"
                            onClick={() => {
                              setLoginEmail(acct.email);
                              if (acct.email === 'john.doe@borrowlite.app') {
                                setLoginPassword('password123');
                              }
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface-muted)] hover:bg-blue-50 dark:hover:bg-blue-500/15 text-xs font-medium text-[var(--text-primary)] transition-colors"
                          >
                            {acct.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  </motion.form>
                ) : (
                  <motion.form
                    key="auth-register"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={handleRegister}
                    className="space-y-4"
                  >
                    <div>
                      <h2 className="font-display font-bold text-xl text-[var(--text-primary)]">
                        Create your account
                    </h2>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      Start with an instant ₦5,000.00 starter credit limit.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                        First Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          placeholder="Ada"
                          className="w-full pl-9 pr-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Okafor"
                        className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        placeholder="ada@example.com"
                        className="w-full pl-10 pr-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                      Phone Number
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        placeholder="0803 123 4567"
                        className="w-full pl-10 pr-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                        Password
                      </label>
                      <input
                        type="password"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Min 6 chars"
                        className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                        4-Digit PIN
                      </label>
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={regPin}
                        onChange={(e) =>
                          setRegPin(e.target.value.replace(/\D/g, '').slice(0, 4))
                        }
                        placeholder="1234"
                        className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] font-mono text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/30 text-xs font-medium text-red-700 dark:text-red-400">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white text-sm font-bold shadow-[0_8px_20px_rgba(14,91,234,0.28)] transition-colors"
                  >
                    <span>Create Account & Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
        </div>
      </div>
    </div>
  );
};
