export type ThemeMode = 'light' | 'dark';

export type PublicPage = 'website' | 'login' | 'register' | 'app' | 'sentinel';

export type SentinelPage =
  | 'overview'
  | 'system-health'
  | 'transaction-monitoring'
  | 'integrations'
  | 'database-health'
  | 'security-overview'
  | 'suspicious-logins'
  | 'fraud-monitoring'
  | 'incidents'
  | 'audit-logs'
  | 'alerts';

export type WebsiteSection = 'home' | 'services' | 'borrowing' | 'tiers';

export type NavRoute =
  | 'dashboard'
  | 'airtime'
  | 'data'
  | 'electricity'
  | 'cable'
  | 'borrow'
  | 'repayments'
  | 'transactions'
  | 'beneficiaries'
  | 'referrals'
  | 'notifications'
  | 'settings';

export type NetworkId = 'mtn' | 'airtel' | 'glo' | '9mobile';

export type TransactionCategory =
  | 'airtime'
  | 'data'
  | 'electricity'
  | 'cable'
  | 'borrow'
  | 'repayment'
  | 'funding';

export type TransactionStatus = 'Successful' | 'Pending' | 'Failed';

export interface Transaction {
  id: string;
  reference: string;
  title: string;
  category: TransactionCategory;
  amount: number;
  type: 'debit' | 'credit';
  status: TransactionStatus;
  date: string;
  timestampMs: number;
  recipient: string;
  provider: string;
  token?: string;
  note?: string;
}

export interface BorrowRecord {
  id: string;
  reference: string;
  serviceType: 'Airtime Credit' | 'Data Credit';
  provider: string;
  recipient: string;
  principal: number;
  fee: number;
  penaltyFee?: number;
  totalDue: number;
  amountPaid: number;
  borrowedDate: string;
  dueDate: string;
  status: 'Active' | 'Settled' | 'Overdue';
  bundleLabel?: string;
}

export type BeneficiaryType = 'phone' | 'electricity' | 'cable';

export interface Beneficiary {
  id: string;
  label: string;
  type: BeneficiaryType;
  provider: string;
  accountNumber: string;
  customerName?: string;
  meterType?: 'Prepaid' | 'Postpaid';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  category: 'transaction' | 'borrowing' | 'account';
  targetRoute?: NavRoute;
}

export interface ReferralEntry {
  id: string;
  name: string;
  joinedDate: string;
  status: 'Completed' | 'Pending';
  reward: number;
  claimed: boolean;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  accountTier: string;
  creditTierLevel: number;
  creditScore: number;
  autoRepay: boolean;
  lowBalanceAlert: boolean;
  transactionPinEnabled: boolean;
  transactionPin: string;
}

export interface DataPlan {
  id: string;
  network: NetworkId;
  name: string;
  volume: string;
  validity: string;
  category: 'Daily' | 'Weekly' | 'Monthly' | 'Mega';
  price: number;
}

export interface ElectricityProvider {
  id: string;
  shortName: string;
  name: string;
  region: string;
}

export interface CableProvider {
  id: string;
  name: string;
  color: string;
}

export interface CablePackage {
  id: string;
  providerId: string;
  name: string;
  channels: string;
  monthlyPrice: number;
}

export interface RoutePrefill {
  provider?: string;
  accountNumber?: string;
  amount?: number;
  meterType?: 'Prepaid' | 'Postpaid';
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
}

export interface PinConfirmationRequest {
  title: string;
  subtitle: string;
  amount: number;
  details: { label: string; value: string }[];
  onConfirm: () => void;
}
