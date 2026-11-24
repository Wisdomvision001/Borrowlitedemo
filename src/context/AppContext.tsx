import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  Beneficiary,
  BorrowRecord,
  NavRoute,
  NotificationItem,
  PinConfirmationRequest,
  PublicPage,
  ReferralEntry,
  RoutePrefill,
  SentinelPage,
  ThemeMode,
  ToastItem,
  Transaction,
  UserProfile,
  WebsiteSection,
} from '../types';
import {
  CREDIT_TIERS,
  formatFutureDate,
  formatNowTimestamp,
  generateMeterToken,
  generateReference,
  INITIAL_BENEFICIARIES,
  INITIAL_BORROWINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_REFERRALS,
  INITIAL_TRANSACTIONS,
  INITIAL_USER_PROFILE,
} from '../data/mockData';

interface AccountData {
  password: string;
  walletBalance: number;
  totalCreditLimit: number;
  transactions: Transaction[];
  borrowings: BorrowRecord[];
  beneficiaries: Beneficiary[];
  notifications: NotificationItem[];
  referrals: ReferralEntry[];
  userProfile: UserProfile;
  bannerDismissed: boolean;
}

interface MultiAccountStore {
  currentUserEmail: string | null;
  theme: ThemeMode;
  accounts: Record<string, AccountData>;
}

const STORAGE_KEY = 'borrowlite_multi_account_v1';

const createDemoAccount = (): AccountData => ({
  password: 'password123',
  walletBalance: 12450,
  totalCreditLimit: 5000,
  transactions: INITIAL_TRANSACTIONS,
  borrowings: INITIAL_BORROWINGS,
  beneficiaries: INITIAL_BENEFICIARIES,
  notifications: INITIAL_NOTIFICATIONS,
  referrals: INITIAL_REFERRALS,
  userProfile: INITIAL_USER_PROFILE,
  bannerDismissed: false,
});

const getInitialStore = (): MultiAccountStore => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MultiAccountStore;
      if (parsed && parsed.accounts && Object.keys(parsed.accounts).length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }

  const demo = createDemoAccount();
  return {
    currentUserEmail: demo.userProfile.email,
    theme: 'light',
    accounts: {
      [demo.userProfile.email]: demo,
    },
  };
};

interface AppContextValue {
  isAuthenticated: boolean;
  publicPage: PublicPage;
  websiteSection: WebsiteSection;
  postLoginRoute: NavRoute | null;
  setPostLoginRoute: (route: NavRoute | null) => void;
  openWebsite: (sectionId?: WebsiteSection | string) => void;
  openAuth: (mode: 'login' | 'register', targetRoute?: NavRoute) => void;
  openDashboard: (route?: NavRoute) => void;
  sentinelPage: SentinelPage;
  openSentinel: (page?: SentinelPage) => void;
  loginDemo: (targetRoute?: NavRoute) => void;

  login: (email: string, password: string) => { ok: boolean; error?: string };
  register: (params: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
    pin: string;
  }) => { ok: boolean; error?: string };
  logout: () => void;
  availableAccounts: { email: string; name: string }[];

  activeRoute: NavRoute;
  navigate: (route: NavRoute, prefill?: RoutePrefill) => void;
  isViewLoading: boolean;
  isSplashLoading: boolean;
  triggerSplash: (durationMs?: number) => void;
  refreshView: () => void;
  routePrefill: RoutePrefill | null;
  clearPrefill: () => void;

  walletBalance: number;
  totalCreditLimit: number;
  activeBorrowingTotal: number;
  hasOverdueBorrowing: boolean;
  availableCreditLimit: number;
  usedCreditPercent: number;
  nextDueDate: string | null;

  transactions: Transaction[];
  borrowings: BorrowRecord[];
  beneficiaries: Beneficiary[];
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  referrals: ReferralEntry[];
  userProfile: UserProfile;
  bannerDismissed: boolean;
  dismissBanner: () => void;
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;

  toasts: ToastItem[];
  showToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;

  pendingConfirmation: PinConfirmationRequest | null;
  requestPinConfirmation: (req: PinConfirmationRequest) => void;
  closePinConfirmation: () => void;

  selectedReceipt: Transaction | null;
  setSelectedReceipt: (tx: Transaction | null) => void;
  isFundModalOpen: boolean;
  setFundModalOpen: (open: boolean) => void;
  isSupportModalOpen: boolean;
  setSupportModalOpen: (open: boolean) => void;

  fundWallet: (amount: number, method: string) => Transaction;
  purchaseAirtime: (params: {
    provider: string;
    phone: string;
    amount: number;
    saveBeneficiary?: boolean;
    beneficiaryLabel?: string;
  }) => { ok: boolean; error?: string; transaction?: Transaction };
  purchaseData: (params: {
    provider: string;
    phone: string;
    planName: string;
    amount: number;
    saveBeneficiary?: boolean;
    beneficiaryLabel?: string;
  }) => { ok: boolean; error?: string; transaction?: Transaction };
  payElectricity: (params: {
    provider: string;
    meterNumber: string;
    meterType: 'Prepaid' | 'Postpaid';
    customerName: string;
    amount: number;
    saveBeneficiary?: boolean;
    beneficiaryLabel?: string;
  }) => { ok: boolean; error?: string; transaction?: Transaction };
  payCableTV: (params: {
    provider: string;
    smartcard: string;
    packageName: string;
    customerName: string;
    months: number;
    amount: number;
    saveBeneficiary?: boolean;
    beneficiaryLabel?: string;
  }) => { ok: boolean; error?: string; transaction?: Transaction };
  borrowService: (params: {
    serviceType: 'Airtime Credit' | 'Data Credit';
    provider: string;
    recipient: string;
    principal: number;
    fee: number;
    bundleLabel?: string;
  }) => { ok: boolean; error?: string; transaction?: Transaction; borrow?: BorrowRecord };
  repayBorrowing: (borrowId: string, amountToPay: number) => {
    ok: boolean;
    error?: string;
    transaction?: Transaction;
  };
  simulateDueDateCheck: () => void;
  upgradeCreditTier: () => { ok: boolean; error?: string };

  addBeneficiary: (ben: Omit<Beneficiary, 'id'>) => void;
  updateBeneficiary: (id: string, patch: Partial<Omit<Beneficiary, 'id'>>) => void;
  deleteBeneficiary: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  claimReferralBonus: (id: string) => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [store, setStore] = useState<MultiAccountStore>(getInitialStore);
  const [publicPage, setPublicPage] = useState<PublicPage>('website');
  const [websiteSection, setWebsiteSection] = useState<WebsiteSection>('home');
  const [sentinelPage, setSentinelPage] = useState<SentinelPage>('overview');
  const [postLoginRoute, setPostLoginRoute] = useState<NavRoute | null>(null);
  const [activeRoute, setActiveRoute] = useState<NavRoute>('dashboard');
  const [routePrefill, setRoutePrefill] = useState<RoutePrefill | null>(null);
  const [selectedReceipt, setSelectedReceipt] = useState<Transaction | null>(null);
  const [isFundModalOpen, setFundModalOpen] = useState(false);
  const [isSupportModalOpen, setSupportModalOpen] = useState(false);
  const [pendingConfirmation, setPendingConfirmation] =
    useState<PinConfirmationRequest | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isViewLoading, setIsViewLoading] = useState(true);
  const [isSplashLoading, setIsSplashLoading] = useState(true);
  const loadingTimerRef = useRef<number | null>(null);
  const splashTimerRef = useRef<number | null>(null);

  const scheduleLoading = (durationMs: number) => {
    if (loadingTimerRef.current !== null) {
      window.clearTimeout(loadingTimerRef.current);
    }
    setIsViewLoading(true);
    loadingTimerRef.current = window.setTimeout(() => {
      setIsViewLoading(false);
      loadingTimerRef.current = null;
    }, durationMs);
  };

  const triggerSplash = (durationMs = 700) => {
    if (splashTimerRef.current !== null) {
      window.clearTimeout(splashTimerRef.current);
    }
    setIsSplashLoading(true);
    splashTimerRef.current = window.setTimeout(() => {
      setIsSplashLoading(false);
      splashTimerRef.current = null;
    }, durationMs);
  };

  useEffect(() => {
    scheduleLoading(380);
    triggerSplash(1100);
    return () => {
      if (loadingTimerRef.current !== null) {
        window.clearTimeout(loadingTimerRef.current);
      }
      if (splashTimerRef.current !== null) {
        window.clearTimeout(splashTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const mode = store.theme ?? 'light';
    document.documentElement.classList.toggle('dark', mode === 'dark');
  }, [store.theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // ignore
    }
  }, [store]);

  const showToast = (message: string, type: ToastItem['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const currentAccount: AccountData | null =
    store.currentUserEmail && store.accounts[store.currentUserEmail]
      ? store.accounts[store.currentUserEmail]
      : null;

  const isAuthenticated = Boolean(currentAccount);

  const fallbackDemo = useMemo(() => createDemoAccount(), []);
  const activeAccount = currentAccount ?? fallbackDemo;

  const updateActiveAccount = (updater: (prev: AccountData) => AccountData) => {
    setStore((prevStore) => {
      const email = prevStore.currentUserEmail;
      if (!email || !prevStore.accounts[email]) return prevStore;
      return {
        ...prevStore,
        accounts: {
          ...prevStore.accounts,
          [email]: updater(prevStore.accounts[email]),
        },
      };
    });
  };

  const availableAccounts = useMemo(
    () =>
      Object.values(store.accounts).map((acct) => ({
        email: acct.userProfile.email,
        name: `${acct.userProfile.firstName} ${acct.userProfile.lastName}`,
      })),
    [store.accounts]
  );

  const openWebsite = (sectionId?: WebsiteSection | string) => {
    const validSections: WebsiteSection[] = ['home', 'services', 'borrowing', 'tiers'];
    const targetSection: WebsiteSection =
      sectionId && validSections.includes(sectionId as WebsiteSection)
        ? (sectionId as WebsiteSection)
        : 'home';
    setWebsiteSection(targetSection);
    setPublicPage('website');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAuth = (mode: 'login' | 'register', targetRoute?: NavRoute) => {
    if (targetRoute) {
      setPostLoginRoute(targetRoute);
    }
    if (isAuthenticated && targetRoute) {
      setActiveRoute(targetRoute);
      setPostLoginRoute(null);
      setPublicPage('app');
      scheduleLoading(280);
      return;
    }
    setPublicPage(mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openDashboard = (route?: NavRoute) => {
    const target = route ?? postLoginRoute ?? 'dashboard';
    setActiveRoute(target);
    setPostLoginRoute(null);
    if (isAuthenticated) {
      setPublicPage('app');
      triggerSplash(600);
      scheduleLoading(320);
    } else {
      setPostLoginRoute(target);
      setPublicPage('login');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSentinel = (page: SentinelPage = 'overview') => {
    setSentinelPage(page);
    if (isAuthenticated) {
      if (publicPage !== 'sentinel') {
        triggerSplash(550);
      }
      setPublicPage('sentinel');
    } else {
      setPublicPage('login');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loginDemo = (targetRoute?: NavRoute) => {
    const demoKey =
      Object.keys(store.accounts).find(
        (k) => k.toLowerCase() === 'john.doe@borrowlite.app'
      ) ?? Object.keys(store.accounts)[0];

    if (demoKey) {
      const target = targetRoute ?? postLoginRoute ?? 'dashboard';
      setStore((prev) => ({ ...prev, currentUserEmail: demoKey }));
      setActiveRoute(target);
      setPostLoginRoute(null);
      setPublicPage('app');
      triggerSplash(650);
      scheduleLoading(340);
      showToast(
        `Signed in as ${store.accounts[demoKey].userProfile.firstName}.`,
        'success'
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const login: AppContextValue['login'] = (email, password) => {
    const normalized = email.trim().toLowerCase();
    const matchedKey = Object.keys(store.accounts).find(
      (k) => k.toLowerCase() === normalized
    );
    if (!matchedKey) {
      return { ok: false, error: 'No account found with that email address.' };
    }
    const account = store.accounts[matchedKey];
    if (account.password !== password) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }
    const target = postLoginRoute ?? 'dashboard';
    setStore((prev) => ({ ...prev, currentUserEmail: matchedKey }));
    setActiveRoute(target);
    setPostLoginRoute(null);
    setPublicPage('app');
    triggerSplash(650);
    scheduleLoading(340);
    showToast(`Welcome back, ${account.userProfile.firstName}!`, 'success');
    return { ok: true };
  };

  const register: AppContextValue['register'] = ({
    firstName,
    lastName,
    email,
    phone,
    password,
    pin,
  }) => {
    const normalized = email.trim().toLowerCase();
    if (
      Object.keys(store.accounts).some((k) => k.toLowerCase() === normalized)
    ) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const nowTs = Date.now();

    const newAccount: AccountData = {
      password,
      walletBalance: 0,
      totalCreditLimit: 5000,
      transactions: [],
      borrowings: [],
      beneficiaries: [
        {
          id: `ben-${nowTs}`,
          label: 'My Mobile Line',
          type: 'phone',
          provider: 'mtn',
          accountNumber: phone.trim(),
          customerName: `${firstName.trim()} ${lastName.trim()}`,
        },
      ],
      notifications: [
        {
          id: `notif-${nowTs}`,
          title: 'Account Created',
          message: `Welcome to BorrowLite, ${firstName.trim()}! Your account is active with an instant ₦5,000.00 starter credit limit.`,
          timestamp: 'Just now',
          read: false,
          category: 'account',
          targetRoute: 'dashboard',
        },
      ],
      referrals: [],
      userProfile: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: normalized,
        phone: phone.trim(),
        accountTier: 'Tier 1 Starter',
        creditTierLevel: 1,
        creditScore: 640,
        autoRepay: false,
        lowBalanceAlert: true,
        transactionPinEnabled: true,
        transactionPin: pin || '1234',
      },
      bannerDismissed: false,
    };

    const target = postLoginRoute ?? 'dashboard';
    setStore((prev) => ({
      ...prev,
      currentUserEmail: normalized,
      accounts: {
        ...prev.accounts,
        [normalized]: newAccount,
      },
    }));
    setActiveRoute(target);
    setPostLoginRoute(null);
    setPublicPage('app');
    scheduleLoading(340);
    showToast(`Account created! Welcome to BorrowLite, ${firstName.trim()}.`, 'success');
    return { ok: true };
  };

  const logout = () => {
    setSelectedReceipt(null);
    setPendingConfirmation(null);
    setFundModalOpen(false);
    setSupportModalOpen(false);
    setPostLoginRoute(null);
    setStore((prev) => ({ ...prev, currentUserEmail: null }));
    setPublicPage('login');
    showToast('You have been signed out.', 'info');
  };

  const navigate = (route: NavRoute, prefill?: RoutePrefill) => {
    setRoutePrefill(prefill ?? null);
    if (route !== activeRoute) {
      setActiveRoute(route);
      scheduleLoading(280);
    }
  };

  const refreshView = () => {
    triggerSplash(600);
    scheduleLoading(500);
    showToast('Account data refreshed.', 'info');
  };

  const clearPrefill = () => setRoutePrefill(null);

  const requestPinConfirmation = (req: PinConfirmationRequest) => {
    if (!activeAccount.userProfile.transactionPinEnabled) {
      req.onConfirm();
      return;
    }
    setPendingConfirmation(req);
  };

  const closePinConfirmation = () => setPendingConfirmation(null);

  const activeBorrowingTotal = useMemo(() => {
    return activeAccount.borrowings
      .filter((b) => b.status !== 'Settled')
      .reduce((sum, b) => sum + Math.max(0, b.totalDue - b.amountPaid), 0);
  }, [activeAccount.borrowings]);

  const hasOverdueBorrowing = useMemo(
    () => activeAccount.borrowings.some((b) => b.status === 'Overdue'),
    [activeAccount.borrowings]
  );

  const availableCreditLimit = useMemo(() => {
    return Math.max(0, activeAccount.totalCreditLimit - activeBorrowingTotal);
  }, [activeAccount.totalCreditLimit, activeBorrowingTotal]);

  const usedCreditPercent = useMemo(() => {
    if (activeAccount.totalCreditLimit <= 0) return 0;
    return Math.min(
      100,
      Math.round((activeBorrowingTotal / activeAccount.totalCreditLimit) * 100)
    );
  }, [activeBorrowingTotal, activeAccount.totalCreditLimit]);

  const nextDueDate = useMemo(() => {
    const active = activeAccount.borrowings.filter((b) => b.status !== 'Settled');
    return active.length > 0 ? active[0].dueDate : null;
  }, [activeAccount.borrowings]);

  const unreadNotificationCount = useMemo(
    () => activeAccount.notifications.filter((n) => !n.read).length,
    [activeAccount.notifications]
  );

  const pushNotification = (
    prev: AccountData,
    notif: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>
  ): NotificationItem[] => [
    {
      ...notif,
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: 'Just now',
      read: false,
    },
    ...prev.notifications,
  ];

  const maybeAddBeneficiary = (
    list: Beneficiary[],
    candidate?: Omit<Beneficiary, 'id'>
  ): Beneficiary[] => {
    if (!candidate) return list;
    const exists = list.some(
      (b) =>
        b.accountNumber.replace(/\s+/g, '') ===
          candidate.accountNumber.replace(/\s+/g, '') && b.type === candidate.type
    );
    if (exists) return list;
    return [
      {
        ...candidate,
        id: `ben-${Date.now()}`,
      },
      ...list,
    ];
  };

  const fundWallet = (amount: number, method: string): Transaction => {
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      reference: generateReference('FND'),
      title: 'Wallet Top-up',
      category: 'funding',
      amount,
      type: 'credit',
      status: 'Successful',
      date: formatNowTimestamp(),
      timestampMs: Date.now(),
      recipient: 'BorrowLite Wallet',
      provider: method,
      note: `Funded via ${method}`,
    };

    updateActiveAccount((prev) => ({
      ...prev,
      walletBalance: prev.walletBalance + amount,
      transactions: [tx, ...prev.transactions],
      notifications: pushNotification(prev, {
        title: 'Wallet Funded',
        message: `Your wallet was credited with ₦${amount.toLocaleString('en-NG', {
          minimumFractionDigits: 2,
        })} via ${method}.`,
        category: 'account',
        targetRoute: 'transactions',
      }),
    }));

    showToast(`Wallet funded with ₦${amount.toLocaleString('en-NG')}.`, 'success');
    return tx;
  };

  const purchaseAirtime: AppContextValue['purchaseAirtime'] = ({
    provider,
    phone,
    amount,
    saveBeneficiary,
    beneficiaryLabel,
  }) => {
    if (amount <= 0) return { ok: false, error: 'Please enter a valid airtime amount.' };
    if (amount > activeAccount.walletBalance) {
      return {
        ok: false,
        error: 'Insufficient wallet balance. Fund your wallet or use Borrow Services.',
      };
    }

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      reference: generateReference('AIR'),
      title: 'Airtime Purchase',
      category: 'airtime',
      amount,
      type: 'debit',
      status: 'Successful',
      date: formatNowTimestamp(),
      timestampMs: Date.now(),
      recipient: phone,
      provider: provider.toUpperCase(),
      note: `${provider.toUpperCase()} Instant VTU Airtime`,
    };

    updateActiveAccount((prev) => ({
      ...prev,
      walletBalance: prev.walletBalance - amount,
      transactions: [tx, ...prev.transactions],
      beneficiaries: saveBeneficiary
        ? maybeAddBeneficiary(prev.beneficiaries, {
            label: beneficiaryLabel?.trim() || `${provider.toUpperCase()} (${phone})`,
            type: 'phone',
            provider: provider.toLowerCase(),
            accountNumber: phone,
          })
        : prev.beneficiaries,
      notifications: pushNotification(prev, {
        title: 'Airtime Purchase Successful',
        message: `₦${amount.toLocaleString('en-NG')} ${provider.toUpperCase()} airtime sent to ${phone}.`,
        category: 'transaction',
        targetRoute: 'transactions',
      }),
    }));

    showToast(`₦${amount.toLocaleString('en-NG')} ${provider.toUpperCase()} airtime sent!`, 'success');
    return { ok: true, transaction: tx };
  };

  const purchaseData: AppContextValue['purchaseData'] = ({
    provider,
    phone,
    planName,
    amount,
    saveBeneficiary,
    beneficiaryLabel,
  }) => {
    if (amount > activeAccount.walletBalance) {
      return {
        ok: false,
        error: 'Insufficient wallet balance. Fund your wallet or use Borrow Services.',
      };
    }

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      reference: generateReference('DAT'),
      title: 'Data Purchase',
      category: 'data',
      amount,
      type: 'debit',
      status: 'Successful',
      date: formatNowTimestamp(),
      timestampMs: Date.now(),
      recipient: phone,
      provider: provider.toUpperCase(),
      note: planName,
    };

    updateActiveAccount((prev) => ({
      ...prev,
      walletBalance: prev.walletBalance - amount,
      transactions: [tx, ...prev.transactions],
      beneficiaries: saveBeneficiary
        ? maybeAddBeneficiary(prev.beneficiaries, {
            label: beneficiaryLabel?.trim() || `${provider.toUpperCase()} Data (${phone})`,
            type: 'phone',
            provider: provider.toLowerCase(),
            accountNumber: phone,
          })
        : prev.beneficiaries,
      notifications: pushNotification(prev, {
        title: 'Data Bundle Activated',
        message: `${planName} delivered to ${phone}.`,
        category: 'transaction',
        targetRoute: 'transactions',
      }),
    }));

    showToast(`${planName} activated for ${phone}.`, 'success');
    return { ok: true, transaction: tx };
  };

  const payElectricity: AppContextValue['payElectricity'] = ({
    provider,
    meterNumber,
    meterType,
    customerName,
    amount,
    saveBeneficiary,
    beneficiaryLabel,
  }) => {
    if (amount < 500) {
      return { ok: false, error: 'Minimum electricity payment is ₦500.00.' };
    }
    if (amount > activeAccount.walletBalance) {
      return {
        ok: false,
        error: 'Insufficient wallet balance. Please fund your wallet to continue.',
      };
    }

    const token = meterType === 'Prepaid' ? generateMeterToken() : undefined;
    const units = (amount / 72.5).toFixed(1);

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      reference: generateReference('ELC'),
      title: 'Electricity Payment',
      category: 'electricity',
      amount,
      type: 'debit',
      status: 'Successful',
      date: formatNowTimestamp(),
      timestampMs: Date.now(),
      recipient: meterNumber,
      provider: provider.toUpperCase(),
      token,
      note: `${meterType} · ${customerName} · ${units} kWh`,
    };

    updateActiveAccount((prev) => ({
      ...prev,
      walletBalance: prev.walletBalance - amount,
      transactions: [tx, ...prev.transactions],
      beneficiaries: saveBeneficiary
        ? maybeAddBeneficiary(prev.beneficiaries, {
            label: beneficiaryLabel?.trim() || `${provider.toUpperCase()} Meter`,
            type: 'electricity',
            provider: provider.toLowerCase(),
            accountNumber: meterNumber,
            customerName,
            meterType,
          })
        : prev.beneficiaries,
      notifications: pushNotification(prev, {
        title: 'Electricity Bill Settled',
        message: token
          ? `${provider.toUpperCase()} token ${token} generated for meter ${meterNumber}.`
          : `Postpaid payment of ₦${amount.toLocaleString('en-NG')} completed for ${meterNumber}.`,
        category: 'transaction',
        targetRoute: 'transactions',
      }),
    }));

    showToast(`${provider.toUpperCase()} electricity payment completed!`, 'success');
    return { ok: true, transaction: tx };
  };

  const payCableTV: AppContextValue['payCableTV'] = ({
    provider,
    smartcard,
    packageName,
    customerName,
    months,
    amount,
    saveBeneficiary,
    beneficiaryLabel,
  }) => {
    if (amount > activeAccount.walletBalance) {
      return {
        ok: false,
        error: 'Insufficient wallet balance. Please fund your wallet to continue.',
      };
    }

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      reference: generateReference('CBL'),
      title: 'Cable TV Renewal',
      category: 'cable',
      amount,
      type: 'debit',
      status: 'Successful',
      date: formatNowTimestamp(),
      timestampMs: Date.now(),
      recipient: smartcard,
      provider,
      note: `${packageName} · ${months} Month${months > 1 ? 's' : ''} (${customerName})`,
    };

    updateActiveAccount((prev) => ({
      ...prev,
      walletBalance: prev.walletBalance - amount,
      transactions: [tx, ...prev.transactions],
      beneficiaries: saveBeneficiary
        ? maybeAddBeneficiary(prev.beneficiaries, {
            label: beneficiaryLabel?.trim() || `${provider} (${smartcard})`,
            type: 'cable',
            provider: provider.toLowerCase(),
            accountNumber: smartcard,
            customerName,
          })
        : prev.beneficiaries,
      notifications: pushNotification(prev, {
        title: 'Cable TV Renewed',
        message: `${packageName} (${months} mo) activated on ${provider} smartcard ${smartcard}.`,
        category: 'transaction',
        targetRoute: 'transactions',
      }),
    }));

    showToast(`${packageName} renewed for ${months} month${months > 1 ? 's' : ''}.`, 'success');
    return { ok: true, transaction: tx };
  };

  const borrowService: AppContextValue['borrowService'] = ({
    serviceType,
    provider,
    recipient,
    principal,
    fee,
    bundleLabel,
  }) => {
    const totalDue = principal + fee;
    if (totalDue > availableCreditLimit) {
      return {
        ok: false,
        error: `Requested total (₦${totalDue.toLocaleString('en-NG')}) exceeds your available credit limit of ₦${availableCreditLimit.toLocaleString('en-NG')}.`,
      };
    }

    const dueDate = formatFutureDate(14);
    const borrow: BorrowRecord = {
      id: `br-${Date.now()}`,
      reference: generateReference('BRW'),
      serviceType,
      provider: provider.toUpperCase(),
      recipient,
      principal,
      fee,
      penaltyFee: 0,
      totalDue,
      amountPaid: 0,
      borrowedDate: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      dueDate,
      status: 'Active',
      bundleLabel,
    };

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      reference: borrow.reference,
      title: `${serviceType} Borrowed`,
      category: 'borrow',
      amount: totalDue,
      type: 'credit',
      status: 'Successful',
      date: formatNowTimestamp(),
      timestampMs: Date.now(),
      recipient,
      provider: provider.toUpperCase(),
      note: bundleLabel
        ? `${bundleLabel} · Due ${dueDate}`
        : `Principal ₦${principal.toLocaleString()} + Fee ₦${fee.toLocaleString()} · Due ${dueDate}`,
    };

    updateActiveAccount((prev) => ({
      ...prev,
      borrowings: [borrow, ...prev.borrowings],
      transactions: [tx, ...prev.transactions],
      notifications: pushNotification(prev, {
        title: `${serviceType} Approved`,
        message: `${provider.toUpperCase()} ${serviceType.toLowerCase()} of ₦${principal.toLocaleString('en-NG')} sent to ${recipient}. Due ${dueDate}.`,
        category: 'borrowing',
        targetRoute: 'repayments',
      }),
    }));

    showToast(`${serviceType} of ₦${principal.toLocaleString('en-NG')} approved!`, 'success');
    return { ok: true, transaction: tx, borrow };
  };

  const repayBorrowing: AppContextValue['repayBorrowing'] = (borrowId, amountToPay) => {
    const target = activeAccount.borrowings.find((b) => b.id === borrowId);
    if (!target) return { ok: false, error: 'Borrow record not found.' };
    const remaining = target.totalDue - target.amountPaid;
    const pay = Math.min(remaining, Math.max(0, amountToPay));
    if (pay <= 0) return { ok: false, error: 'Invalid repayment amount.' };
    if (pay > activeAccount.walletBalance) {
      return {
        ok: false,
        error: 'Insufficient wallet balance for this repayment. Please fund your wallet first.',
      };
    }

    const isFull = pay === remaining;
    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      reference: generateReference('RPY'),
      title: 'Borrowing Repayment',
      category: 'repayment',
      amount: pay,
      type: 'debit',
      status: 'Successful',
      date: formatNowTimestamp(),
      timestampMs: Date.now(),
      recipient: target.reference,
      provider: target.provider,
      note: isFull ? 'Full Settlement' : 'Partial Repayment',
    };

    updateActiveAccount((prev) => ({
      ...prev,
      walletBalance: prev.walletBalance - pay,
      userProfile: {
        ...prev.userProfile,
        creditScore: isFull
          ? Math.min(850, prev.userProfile.creditScore + (target.status === 'Overdue' ? 15 : 35))
          : Math.min(850, prev.userProfile.creditScore + 10),
      },
      borrowings: prev.borrowings.map((b) => {
        if (b.id !== borrowId) return b;
        const nextPaid = b.amountPaid + pay;
        return {
          ...b,
          amountPaid: nextPaid,
          status: nextPaid >= b.totalDue ? 'Settled' : b.status,
        };
      }),
      transactions: [tx, ...prev.transactions],
      notifications: pushNotification(prev, {
        title: isFull ? 'Borrowing Fully Settled' : 'Partial Repayment Recorded',
        message: `You repaid ₦${pay.toLocaleString('en-NG')} toward ${target.reference}. Your credit limit & score updated.`,
        category: 'borrowing',
        targetRoute: 'repayments',
      }),
    }));

    showToast(
      isFull
        ? `Borrowing ${target.reference} settled! Credit score increased.`
        : `Repaid ₦${pay.toLocaleString('en-NG')} toward ${target.reference}.`,
      'success'
    );
    return { ok: true, transaction: tx };
  };

  const simulateDueDateCheck = () => {
    const active = activeAccount.borrowings.filter((b) => b.status !== 'Settled');
    if (active.length === 0) {
      showToast('No active borrowings to evaluate on due date.', 'info');
      return;
    }

    if (activeAccount.userProfile.autoRepay) {
      let remainingWallet = activeAccount.walletBalance;
      let settledCount = 0;
      const newTxs: Transaction[] = [];
      const updatedBorrowings = activeAccount.borrowings.map((b) => {
        if (b.status === 'Settled') return b;
        const due = b.totalDue - b.amountPaid;
        if (remainingWallet >= due) {
          remainingWallet -= due;
          settledCount += 1;
          newTxs.push({
            id: `tx-${Date.now()}-${settledCount}`,
            reference: generateReference('ARP'),
            title: 'Auto-Repayment Executed',
            category: 'repayment',
            amount: due,
            type: 'debit',
            status: 'Successful',
            date: formatNowTimestamp(),
            timestampMs: Date.now(),
            recipient: b.reference,
            provider: b.provider,
            note: 'Scheduled Auto-Repay on Due Date',
          });
          return { ...b, amountPaid: b.totalDue, status: 'Settled' as const };
        }
        const penalty = b.penaltyFee && b.penaltyFee > 0 ? b.penaltyFee : Math.round(b.principal * 0.05);
        return {
          ...b,
          penaltyFee: penalty,
          totalDue: b.principal + b.fee + penalty,
          status: 'Overdue' as const,
        };
      });

      const hasUnpaidOverdue = updatedBorrowings.some((b) => b.status === 'Overdue');
      updateActiveAccount((prev) => ({
        ...prev,
        walletBalance: remainingWallet,
        borrowings: updatedBorrowings,
        transactions: [...newTxs, ...prev.transactions],
        userProfile: {
          ...prev.userProfile,
          creditScore: Math.max(
            500,
            Math.min(850, prev.userProfile.creditScore + settledCount * 35 - (hasUnpaidOverdue ? 20 : 0))
          ),
        },
        notifications: pushNotification(prev, {
          title: settledCount > 0 ? 'Auto-Repay Completed' : 'Auto-Repay Insufficient Funds',
          message:
            settledCount > 0
              ? `Auto-Repay settled ${settledCount} active borrowing(s) directly from your wallet.`
              : 'Wallet balance was insufficient for Auto-Repay. A 5% overdue fee was applied.',
          category: 'borrowing',
          targetRoute: 'repayments',
        }),
      }));

      if (settledCount > 0 && !hasUnpaidOverdue) {
        showToast(`Auto-Repay settled ${settledCount} due borrowing(s) from your wallet!`, 'success');
      } else {
        showToast('Insufficient wallet funds for Auto-Repay — overdue status applied.', 'warning');
      }
      return;
    }

    // Auto-Repay is OFF -> mark Active borrowings as Overdue with 5% penalty
    let newlyOverdue = 0;
    const updatedBorrowings = activeAccount.borrowings.map((b) => {
      if (b.status === 'Settled') return b;
      const penalty = b.penaltyFee && b.penaltyFee > 0 ? b.penaltyFee : Math.round(b.principal * 0.05);
      if (b.status === 'Active') newlyOverdue += 1;
      return {
        ...b,
        penaltyFee: penalty,
        totalDue: b.principal + b.fee + penalty,
        status: 'Overdue' as const,
      };
    });

    updateActiveAccount((prev) => ({
      ...prev,
      borrowings: updatedBorrowings,
      userProfile: {
        ...prev.userProfile,
        creditScore: Math.max(500, prev.userProfile.creditScore - (newlyOverdue > 0 ? 20 : 0)),
      },
      notifications: pushNotification(prev, {
        title: 'Overdue Borrowing Alert',
        message:
          'Due date passed with Auto-Repay disabled. A 5% late fee was added. Settle now to restore credit score.',
        category: 'borrowing',
        targetRoute: 'repayments',
      }),
    }));

    showToast('Due date simulated: Active borrowings marked Overdue (+5% late fee).', 'warning');
  };

  const upgradeCreditTier: AppContextValue['upgradeCreditTier'] = () => {
    const currentLevel = activeAccount.userProfile.creditTierLevel;
    const nextTier = CREDIT_TIERS.find((t) => t.level === currentLevel + 1);
    if (!nextTier) {
      return { ok: false, error: 'You are already at the highest credit tier.' };
    }
    const settledCount = activeAccount.borrowings.filter((b) => b.status === 'Settled').length;
    const score = activeAccount.userProfile.creditScore;

    if (score < nextTier.minScore && settledCount < nextTier.minRepayments) {
      return {
        ok: false,
        error: `Requires credit score ${nextTier.minScore}+ or ${nextTier.minRepayments} settled repayments.`,
      };
    }

    updateActiveAccount((prev) => ({
      ...prev,
      totalCreditLimit: nextTier.limit,
      userProfile: {
        ...prev.userProfile,
        creditTierLevel: nextTier.level,
        accountTier: nextTier.name,
      },
      notifications: pushNotification(prev, {
        title: `Upgraded to ${nextTier.name}`,
        message: `Your borrowing limit is now ₦${nextTier.limit.toLocaleString('en-NG')}.`,
        category: 'borrowing',
        targetRoute: 'borrow',
      }),
    }));

    showToast(`Upgraded to ${nextTier.name}! Limit increased to ₦${nextTier.limit.toLocaleString('en-NG')}.`, 'success');
    return { ok: true };
  };

  const addBeneficiary = (ben: Omit<Beneficiary, 'id'>) => {
    updateActiveAccount((prev) => ({
      ...prev,
      beneficiaries: [{ ...ben, id: `ben-${Date.now()}` }, ...prev.beneficiaries],
    }));
    showToast(`Beneficiary "${ben.label}" saved.`, 'success');
  };

  const updateBeneficiary = (
    id: string,
    patch: Partial<Omit<Beneficiary, 'id'>>
  ) => {
    updateActiveAccount((prev) => ({
      ...prev,
      beneficiaries: prev.beneficiaries.map((b) =>
        b.id === id ? { ...b, ...patch } : b
      ),
    }));
    showToast('Beneficiary updated.', 'success');
  };

  const deleteBeneficiary = (id: string) => {
    const target = activeAccount.beneficiaries.find((b) => b.id === id);
    updateActiveAccount((prev) => ({
      ...prev,
      beneficiaries: prev.beneficiaries.filter((b) => b.id !== id),
    }));
    showToast(`Removed beneficiary${target ? ` "${target.label}"` : ''}.`, 'info');
  };

  const markNotificationRead = (id: string) => {
    updateActiveAccount((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    updateActiveAccount((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked as read.', 'info');
  };

  const claimReferralBonus = (id: string) => {
    const entry = activeAccount.referrals.find((r) => r.id === id);
    if (!entry || entry.claimed || entry.status !== 'Completed') return;

    const tx: Transaction = {
      id: `tx-${Date.now()}`,
      reference: generateReference('REF'),
      title: 'Referral Bonus Claimed',
      category: 'funding',
      amount: entry.reward,
      type: 'credit',
      status: 'Successful',
      date: formatNowTimestamp(),
      timestampMs: Date.now(),
      recipient: 'BorrowLite Wallet',
      provider: 'Referral Reward',
      note: `Bonus for referring ${entry.name}`,
    };

    updateActiveAccount((prev) => ({
      ...prev,
      walletBalance: prev.walletBalance + entry.reward,
      referrals: prev.referrals.map((r) => (r.id === id ? { ...r, claimed: true } : r)),
      transactions: [tx, ...prev.transactions],
      notifications: pushNotification(prev, {
        title: 'Referral Bonus Credited',
        message: `₦${entry.reward.toLocaleString('en-NG')} bonus from ${entry.name} added to your wallet.`,
        category: 'account',
        targetRoute: 'referrals',
      }),
    }));
    showToast(`₦${entry.reward.toLocaleString('en-NG')} referral bonus added to wallet!`, 'success');
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    updateActiveAccount((prev) => ({
      ...prev,
      userProfile: { ...prev.userProfile, ...patch },
    }));
  };

  const dismissBanner = () => {
    updateActiveAccount((prev) => ({ ...prev, bannerDismissed: true }));
  };

  const setTheme = (mode: ThemeMode) => {
    setStore((prev) => ({ ...prev, theme: mode }));
    showToast(`Switched to ${mode === 'dark' ? 'Dark' : 'Light'} mode.`, 'info');
  };

  const toggleTheme = () => {
    const next = store.theme === 'dark' ? 'light' : 'dark';
    setStore((prev) => ({ ...prev, theme: next }));
    showToast(`Switched to ${next === 'dark' ? 'Dark' : 'Light'} mode.`, 'info');
  };

  const resetDemoData = () => {
    const demo = createDemoAccount();
    setStore((prev) => ({
      ...prev,
      currentUserEmail: demo.userProfile.email,
      accounts: {
        ...prev.accounts,
        [demo.userProfile.email]: demo,
      },
    }));
    setActiveRoute('dashboard');
    showToast('Demo account restored to default state.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        publicPage,
        websiteSection,
        postLoginRoute,
        setPostLoginRoute,
        openWebsite,
        openAuth,
        openDashboard,
        sentinelPage,
        openSentinel,
        loginDemo,
        login,
        register,
        logout,
        availableAccounts,
        activeRoute,
        navigate,
        isViewLoading,
        isSplashLoading,
        triggerSplash,
        refreshView,
        routePrefill,
        clearPrefill,
        walletBalance: activeAccount.walletBalance,
        totalCreditLimit: activeAccount.totalCreditLimit,
        activeBorrowingTotal,
        hasOverdueBorrowing,
        availableCreditLimit,
        usedCreditPercent,
        nextDueDate,
        transactions: activeAccount.transactions,
        borrowings: activeAccount.borrowings,
        beneficiaries: activeAccount.beneficiaries,
        notifications: activeAccount.notifications,
        unreadNotificationCount,
        referrals: activeAccount.referrals,
        userProfile: activeAccount.userProfile,
        bannerDismissed: activeAccount.bannerDismissed,
        dismissBanner,
        theme: store.theme ?? 'light',
        setTheme,
        toggleTheme,
        toasts,
        showToast,
        dismissToast,
        pendingConfirmation,
        requestPinConfirmation,
        closePinConfirmation,
        selectedReceipt,
        setSelectedReceipt,
        isFundModalOpen,
        setFundModalOpen,
        isSupportModalOpen,
        setSupportModalOpen,
        fundWallet,
        purchaseAirtime,
        purchaseData,
        payElectricity,
        payCableTV,
        borrowService,
        repayBorrowing,
        simulateDueDateCheck,
        upgradeCreditTier,
        addBeneficiary,
        updateBeneficiary,
        deleteBeneficiary,
        markNotificationRead,
        markAllNotificationsRead,
        claimReferralBonus,
        updateProfile,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextValue => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
