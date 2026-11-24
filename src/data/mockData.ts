import {
  Beneficiary,
  BorrowRecord,
  CablePackage,
  CableProvider,
  DataPlan,
  ElectricityProvider,
  NetworkId,
  NotificationItem,
  ReferralEntry,
  Transaction,
  UserProfile,
} from '../types';

export const formatNaira = (amount: number, showDecimals = true): string => {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString('en-NG', {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  });
  return `₦${formatted}`;
};

export const generateReference = (prefix = 'BL'): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 8; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `${prefix}-${suffix}`;
};

export const generateMeterToken = (): string => {
  const block = () =>
    Math.floor(1000 + Math.random() * 9000).toString();
  return `${block()}-${block()}-${block()}-${block()}-${block()}`;
};

export const formatNowTimestamp = (): string => {
  const now = new Date();
  const datePart = now.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timePart = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart} · ${timePart}`;
};

export const formatFutureDate = (daysAhead: number): string => {
  const future = new Date();
  future.setDate(future.getDate() + daysAhead);
  return future.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const CREDIT_TIERS = [
  { level: 1, name: 'Tier 1 Starter', limit: 5000, minScore: 600, minRepayments: 0 },
  { level: 2, name: 'Tier 2 Verified', limit: 25000, minScore: 700, minRepayments: 1 },
  { level: 3, name: 'Tier 3 Prime', limit: 50000, minScore: 760, minRepayments: 3 },
  { level: 4, name: 'Tier 4 Elite', limit: 100000, minScore: 820, minRepayments: 5 },
];

export const NETWORK_PROVIDERS: {
  id: NetworkId;
  name: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  dotColor: string;
}[] = [
  {
    id: 'mtn',
    name: 'MTN',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-800',
    accentBorder: 'border-amber-400',
    dotColor: 'bg-amber-400',
  },
  {
    id: 'airtel',
    name: 'Airtel',
    accentBg: 'bg-red-50',
    accentText: 'text-red-700',
    accentBorder: 'border-red-400',
    dotColor: 'bg-red-500',
  },
  {
    id: 'glo',
    name: 'Glo',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    accentBorder: 'border-emerald-400',
    dotColor: 'bg-emerald-500',
  },
  {
    id: '9mobile',
    name: '9mobile',
    accentBg: 'bg-lime-50',
    accentText: 'text-lime-800',
    accentBorder: 'border-lime-500',
    dotColor: 'bg-lime-600',
  },
];

export const DATA_PLANS: DataPlan[] = [
  { id: 'mtn-1', network: 'mtn', name: 'MTN 1GB Daily', volume: '1 GB', validity: '1 Day', category: 'Daily', price: 350 },
  { id: 'mtn-2', network: 'mtn', name: 'MTN 2.5GB Daily+', volume: '2.5 GB', validity: '2 Days', category: 'Daily', price: 600 },
  { id: 'mtn-3', network: 'mtn', name: 'MTN 6GB Weekly', volume: '6 GB', validity: '7 Days', category: 'Weekly', price: 1500 },
  { id: 'mtn-4', network: 'mtn', name: 'MTN 3.2GB Monthly', volume: '3.2 GB', validity: '30 Days', category: 'Monthly', price: 2000 },
  { id: 'mtn-5', network: 'mtn', name: 'MTN 10GB Monthly', volume: '10 GB', validity: '30 Days', category: 'Monthly', price: 3500 },
  { id: 'mtn-6', network: 'mtn', name: 'MTN 40GB Mega Plan', volume: '40 GB', validity: '30 Days', category: 'Mega', price: 10000 },
  { id: 'air-1', network: 'airtel', name: 'Airtel 1GB Daily', volume: '1 GB', validity: '1 Day', category: 'Daily', price: 350 },
  { id: 'air-2', network: 'airtel', name: 'Airtel 3.5GB Weekly', volume: '3.5 GB', validity: '7 Days', category: 'Weekly', price: 1200 },
  { id: 'air-3', network: 'airtel', name: 'Airtel 6GB Monthly', volume: '6 GB', validity: '30 Days', category: 'Monthly', price: 2500 },
  { id: 'air-4', network: 'airtel', name: 'Airtel 18GB Monthly', volume: '18 GB', validity: '30 Days', category: 'Monthly', price: 5000 },
  { id: 'air-5', network: 'airtel', name: 'Airtel 50GB Mega', volume: '50 GB', validity: '30 Days', category: 'Mega', price: 12000 },
  { id: 'glo-1', network: 'glo', name: 'Glo 1.2GB Daily', volume: '1.2 GB', validity: '1 Day', category: 'Daily', price: 300 },
  { id: 'glo-2', network: 'glo', name: 'Glo 4.5GB Weekly', volume: '4.5 GB', validity: '7 Days', category: 'Weekly', price: 1200 },
  { id: 'glo-3', network: 'glo', name: 'Glo 7.5GB Monthly', volume: '7.5 GB', validity: '30 Days', category: 'Monthly', price: 2000 },
  { id: 'glo-4', network: 'glo', name: 'Glo 18GB Monthly', volume: '18 GB', validity: '30 Days', category: 'Monthly', price: 4000 },
  { id: 'glo-5', network: 'glo', name: 'Glo 60GB Mega', volume: '60 GB', validity: '30 Days', category: 'Mega', price: 10000 },
  { id: '9m-1', network: '9mobile', name: '9mobile 1GB Daily', volume: '1 GB', validity: '1 Day', category: 'Daily', price: 300 },
  { id: '9m-2', network: '9mobile', name: '9mobile 4GB Weekly', volume: '4 GB', validity: '7 Days', category: 'Weekly', price: 1500 },
  { id: '9m-3', network: '9mobile', name: '9mobile 4.5GB Monthly', volume: '4.5 GB', validity: '30 Days', category: 'Monthly', price: 2000 },
  { id: '9m-4', network: '9mobile', name: '9mobile 15GB Monthly', volume: '15 GB', validity: '30 Days', category: 'Monthly', price: 4500 },
];

export const ELECTRICITY_PROVIDERS: ElectricityProvider[] = [
  { id: 'ikedc', shortName: 'IKEDC', name: 'Ikeja Electric', region: 'Lagos Mainland & Ikeja' },
  { id: 'ekedc', shortName: 'EKEDC', name: 'Eko Electric', region: 'Lagos Island & Victoria Island' },
  { id: 'aedc', shortName: 'AEDC', name: 'Abuja Electric', region: 'FCT Abuja & Environs' },
  { id: 'ibedc', shortName: 'IBEDC', name: 'Ibadan Electric', region: 'Oyo, Ogun, Osun & Kwara' },
  { id: 'phed', shortName: 'PHED', name: 'Port Harcourt Electric', region: 'Rivers, Bayelsa & Cross River' },
  { id: 'eedc', shortName: 'EEDC', name: 'Enugu Electric', region: 'South-East Zone' },
];

export const CABLE_PROVIDERS: CableProvider[] = [
  { id: 'dstv', name: 'DStv', color: '#0066CC' },
  { id: 'gotv', name: 'GOtv', color: '#16A34A' },
  { id: 'startimes', name: 'StarTimes', color: '#EA580C' },
  { id: 'showmax', name: 'Showmax', color: '#E11D48' },
];

export const CABLE_PACKAGES: CablePackage[] = [
  { id: 'dstv-padi', providerId: 'dstv', name: 'DStv Padi', channels: '45+ Channels', monthlyPrice: 3600 },
  { id: 'dstv-yanga', providerId: 'dstv', name: 'DStv Yanga', channels: '85+ Channels', monthlyPrice: 5100 },
  { id: 'dstv-confam', providerId: 'dstv', name: 'DStv Confam', channels: '105+ Channels', monthlyPrice: 9300 },
  { id: 'dstv-compact', providerId: 'dstv', name: 'DStv Compact', channels: '130+ Channels', monthlyPrice: 15700 },
  { id: 'dstv-premium', providerId: 'dstv', name: 'DStv Premium', channels: '165+ Channels + Sports', monthlyPrice: 37000 },
  { id: 'gotv-smallie', providerId: 'gotv', name: 'GOtv Smallie', channels: '35+ Channels', monthlyPrice: 1575 },
  { id: 'gotv-jinja', providerId: 'gotv', name: 'GOtv Jinja', channels: '45+ Channels', monthlyPrice: 3300 },
  { id: 'gotv-jolli', providerId: 'gotv', name: 'GOtv Jolli', channels: '65+ Channels', monthlyPrice: 4850 },
  { id: 'gotv-max', providerId: 'gotv', name: 'GOtv Max', channels: '75+ Channels', monthlyPrice: 7200 },
  { id: 'gotv-supa', providerId: 'gotv', name: 'GOtv Supa+', channels: '85+ Channels', monthlyPrice: 15700 },
  { id: 'star-nova', providerId: 'startimes', name: 'StarTimes Nova', channels: '40+ Channels', monthlyPrice: 1700 },
  { id: 'star-basic', providerId: 'startimes', name: 'StarTimes Basic', channels: '55+ Channels', monthlyPrice: 3300 },
  { id: 'star-classic', providerId: 'startimes', name: 'StarTimes Classic', channels: '80+ Channels', monthlyPrice: 5000 },
  { id: 'show-mobile', providerId: 'showmax', name: 'Showmax Entertainment Mobile', channels: 'Mobile HD Streaming', monthlyPrice: 1600 },
  { id: 'show-pro', providerId: 'showmax', name: 'Showmax Premier League + Ent', channels: 'All Devices + Live Football', monthlyPrice: 5400 },
];

export const INITIAL_USER_PROFILE: UserProfile = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@borrowlite.app',
  phone: '0803 452 8910',
  accountTier: 'Tier 1 Starter',
  creditTierLevel: 1,
  creditScore: 685,
  autoRepay: false,
  lowBalanceAlert: true,
  transactionPinEnabled: true,
  transactionPin: '1234',
};

const monthAgoTs = (monthsBack: number, day = 15): number => {
  const d = new Date();
  d.setMonth(d.getMonth() - monthsBack);
  d.setDate(day);
  d.setHours(11, 30, 0, 0);
  return d.getTime();
};

const formatDateFromTs = (ts: number): string => {
  const d = new Date(ts);
  const datePart = d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timePart = d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart} · ${timePart}`;
};

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    reference: 'BL-928410AF',
    title: 'Airtime Purchase',
    category: 'airtime',
    amount: 1000,
    type: 'debit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(0, 24)),
    timestampMs: monthAgoTs(0, 24),
    recipient: '0803 452 8910',
    provider: 'MTN',
    note: 'Instant VTU Recharge',
  },
  {
    id: 'tx-2',
    reference: 'BL-783129KL',
    title: 'Data Purchase',
    category: 'data',
    amount: 2000,
    type: 'debit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(0, 23)),
    timestampMs: monthAgoTs(0, 23),
    recipient: '0803 452 8910',
    provider: 'MTN',
    note: 'MTN 3.2GB Monthly Plan',
  },
  {
    id: 'tx-3',
    reference: 'BL-662094MN',
    title: 'Electricity Payment',
    category: 'electricity',
    amount: 3500,
    type: 'debit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(0, 22)),
    timestampMs: monthAgoTs(0, 22),
    recipient: '4502 9183 746',
    provider: 'IKEDC',
    token: '4829-1039-5820-9174-3302',
    note: 'Prepaid Meter Token · 48.2 kWh',
  },
  {
    id: 'tx-4',
    reference: 'BL-551920XY',
    title: 'Cable TV Renewal',
    category: 'cable',
    amount: 9300,
    type: 'debit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(0, 19)),
    timestampMs: monthAgoTs(0, 19),
    recipient: '7029481023',
    provider: 'DStv',
    note: 'DStv Confam · 1 Month',
  },
  {
    id: 'tx-5',
    reference: 'BL-448201CD',
    title: 'Airtime Credit Borrowed',
    category: 'borrow',
    amount: 5000,
    type: 'credit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(0, 14)),
    timestampMs: monthAgoTs(0, 14),
    recipient: '0803 452 8910',
    provider: 'MTN',
    note: '14-Day Instant Credit',
  },
  {
    id: 'tx-6',
    reference: 'BL-339104PQ',
    title: 'Wallet Top-up',
    category: 'funding',
    amount: 20000,
    type: 'credit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(0, 12)),
    timestampMs: monthAgoTs(0, 12),
    recipient: 'BorrowLite Wallet',
    provider: 'Bank Transfer',
    note: 'Instant Naira Deposit',
  },
  // Historical months for dynamic multi-month chart grouping
  {
    id: 'tx-h1',
    reference: 'BL-291044AA',
    title: 'Airtime Purchase',
    category: 'airtime',
    amount: 3200,
    type: 'debit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(1, 18)),
    timestampMs: monthAgoTs(1, 18),
    recipient: '0803 452 8910',
    provider: 'MTN',
    note: 'Monthly Airtime Recharge',
  },
  {
    id: 'tx-h2',
    reference: 'BL-291045AB',
    title: 'Data Purchase',
    category: 'data',
    amount: 4500,
    type: 'debit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(1, 10)),
    timestampMs: monthAgoTs(1, 10),
    recipient: '0802 119 4820',
    provider: 'Airtel',
    note: 'Airtel 18GB Monthly',
  },
  {
    id: 'tx-h3',
    reference: 'BL-291046AC',
    title: 'Electricity Payment',
    category: 'electricity',
    amount: 5000,
    type: 'debit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(1, 6)),
    timestampMs: monthAgoTs(1, 6),
    recipient: '4502 9183 746',
    provider: 'IKEDC',
    token: '9102-3847-1029-4810-9921',
    note: 'Prepaid Meter Token',
  },
  {
    id: 'tx-h4',
    reference: 'BL-281022BA',
    title: 'Airtime Purchase',
    category: 'airtime',
    amount: 2500,
    type: 'debit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(2, 20)),
    timestampMs: monthAgoTs(2, 20),
    recipient: '0803 452 8910',
    provider: 'MTN',
  },
  {
    id: 'tx-h5',
    reference: 'BL-281023BB',
    title: 'Data Purchase',
    category: 'data',
    amount: 3500,
    type: 'debit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(2, 12)),
    timestampMs: monthAgoTs(2, 12),
    recipient: '0803 452 8910',
    provider: 'MTN',
  },
  {
    id: 'tx-h6',
    reference: 'BL-281024BC',
    title: 'Cable TV Renewal',
    category: 'cable',
    amount: 7200,
    type: 'debit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(2, 5)),
    timestampMs: monthAgoTs(2, 5),
    recipient: '7029481023',
    provider: 'GOtv',
  },
  {
    id: 'tx-h7',
    reference: 'BL-271001CA',
    title: 'Airtime Purchase',
    category: 'airtime',
    amount: 2900,
    type: 'debit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(3, 19)),
    timestampMs: monthAgoTs(3, 19),
    recipient: '0803 452 8910',
    provider: 'Glo',
  },
  {
    id: 'tx-h8',
    reference: 'BL-271002CB',
    title: 'Data Purchase',
    category: 'data',
    amount: 4000,
    type: 'debit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(3, 11)),
    timestampMs: monthAgoTs(3, 11),
    recipient: '0803 452 8910',
    provider: 'Glo',
  },
  {
    id: 'tx-h9',
    reference: 'BL-261001DA',
    title: 'Airtime Purchase',
    category: 'airtime',
    amount: 3800,
    type: 'debit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(4, 21)),
    timestampMs: monthAgoTs(4, 21),
    recipient: '0803 452 8910',
    provider: 'MTN',
  },
  {
    id: 'tx-h10',
    reference: 'BL-261002DB',
    title: 'Data Purchase',
    category: 'data',
    amount: 5000,
    type: 'debit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(4, 9)),
    timestampMs: monthAgoTs(4, 9),
    recipient: '0802 119 4820',
    provider: 'Airtel',
  },
  {
    id: 'tx-h11',
    reference: 'BL-261003DC',
    title: 'Electricity Payment',
    category: 'electricity',
    amount: 4500,
    type: 'debit',
    status: 'Failed',
    date: formatDateFromTs(monthAgoTs(4, 3)),
    timestampMs: monthAgoTs(4, 3),
    recipient: '4502 9183 746',
    provider: 'IKEDC',
    note: 'DisCo gateway timeout (reversed)',
  },
  {
    id: 'tx-h12',
    reference: 'BL-251001EA',
    title: 'Airtime Purchase',
    category: 'airtime',
    amount: 2100,
    type: 'debit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(5, 16)),
    timestampMs: monthAgoTs(5, 16),
    recipient: '0803 452 8910',
    provider: 'MTN',
  },
  {
    id: 'tx-h13',
    reference: 'BL-251002EB',
    title: 'Data Purchase',
    category: 'data',
    amount: 3000,
    type: 'debit',
    status: 'Successful',
    date: formatDateFromTs(monthAgoTs(5, 7)),
    timestampMs: monthAgoTs(5, 7),
    recipient: '0803 452 8910',
    provider: 'MTN',
  },
];

export const INITIAL_BORROWINGS: BorrowRecord[] = [
  {
    id: 'br-1',
    reference: 'BRW-448201',
    serviceType: 'Airtime Credit',
    provider: 'MTN',
    recipient: '0803 452 8910',
    principal: 4500,
    fee: 500,
    penaltyFee: 0,
    totalDue: 5000,
    amountPaid: 0,
    borrowedDate: 'Apr 14, 2025',
    dueDate: 'Apr 28, 2025',
    status: 'Active',
  },
  {
    id: 'br-2',
    reference: 'BRW-119284',
    serviceType: 'Data Credit',
    provider: 'Airtel',
    recipient: '0802 119 4820',
    principal: 1800,
    fee: 200,
    penaltyFee: 0,
    totalDue: 2000,
    amountPaid: 2000,
    borrowedDate: 'Mar 20, 2025',
    dueDate: 'Apr 03, 2025',
    status: 'Settled',
    bundleLabel: 'Airtel 3.5GB Weekly',
  },
];

export const INITIAL_BENEFICIARIES: Beneficiary[] = [
  {
    id: 'ben-1',
    label: 'My Primary MTN',
    type: 'phone',
    provider: 'mtn',
    accountNumber: '0803 452 8910',
    customerName: 'John Doe',
  },
  {
    id: 'ben-2',
    label: 'Office Airtel Line',
    type: 'phone',
    provider: 'airtel',
    accountNumber: '0802 119 4820',
    customerName: 'John Doe (Work)',
  },
  {
    id: 'ben-3',
    label: 'Home Prepaid Meter',
    type: 'electricity',
    provider: 'ikedc',
    accountNumber: '45029183746',
    customerName: 'JOHN DOE · 14 ADMIRALTY WAY, LEKKI',
    meterType: 'Prepaid',
  },
  {
    id: 'ben-4',
    label: 'Living Room DStv',
    type: 'cable',
    provider: 'dstv',
    accountNumber: '7029481023',
    customerName: 'JOHN DOE',
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Repayment Reminder',
    message: 'Your active airtime borrowing of ₦5,000.00 is due on Apr 28, 2025.',
    timestamp: '2 hours ago',
    read: false,
    category: 'borrowing',
    targetRoute: 'repayments',
  },
  {
    id: 'notif-2',
    title: 'Airtime Purchase Successful',
    message: '₦1,000.00 MTN airtime was delivered to 0803 452 8910.',
    timestamp: '1 day ago',
    read: false,
    category: 'transaction',
    targetRoute: 'transactions',
  },
  {
    id: 'notif-3',
    title: 'Electricity Token Generated',
    message: 'IKEDC token 4829-1039-5820-9174-3302 for ₦3,500.00 is ready.',
    timestamp: '3 days ago',
    read: true,
    category: 'transaction',
    targetRoute: 'transactions',
  },
];

export const INITIAL_REFERRALS: ReferralEntry[] = [
  {
    id: 'ref-1',
    name: 'Sarah Johnson',
    joinedDate: 'Apr 10, 2025',
    status: 'Completed',
    reward: 500,
    claimed: false,
  },
  {
    id: 'ref-2',
    name: 'David Okonkwo',
    joinedDate: 'Apr 04, 2025',
    status: 'Completed',
    reward: 500,
    claimed: true,
  },
  {
    id: 'ref-3',
    name: 'Chidinma Okafor',
    joinedDate: 'Apr 21, 2025',
    status: 'Pending',
    reward: 500,
    claimed: false,
  },
];
