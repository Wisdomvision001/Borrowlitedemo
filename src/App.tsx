/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { LoadingScreen } from './components/LoadingScreen';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { FundWalletModal } from './components/modals/FundWalletModal';
import { PinConfirmModal } from './components/modals/PinConfirmModal';
import { ReceiptModal } from './components/modals/ReceiptModal';
import { SupportModal } from './components/modals/SupportModal';
import { ToastContainer } from './components/ToastContainer';
import {
  DashboardSkeleton,
  ListViewSkeleton,
  ServiceViewSkeleton,
  TransactionsSkeleton,
} from './components/Skeletons';
import { AuthView } from './components/views/AuthView';
import { WebsiteView } from './components/views/WebsiteView';
import { SentinelApp } from './sentinel/SentinelApp';
import { DashboardView } from './components/views/DashboardView';
import { AirtimeView } from './components/views/AirtimeView';
import { DataView } from './components/views/DataView';
import { ElectricityView } from './components/views/ElectricityView';
import { CableTVView } from './components/views/CableTVView';
import { BorrowView } from './components/views/BorrowView';
import { RepaymentsView } from './components/views/RepaymentsView';
import { TransactionsView } from './components/views/TransactionsView';
import { BeneficiariesView } from './components/views/BeneficiariesView';
import { ReferralsView } from './components/views/ReferralsView';
import { NotificationsView } from './components/views/NotificationsView';
import { SettingsView } from './components/views/SettingsView';

const AppShell: React.FC = () => {
  const { activeRoute, isViewLoading } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleToggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setMobileMenuOpen((prev) => !prev);
    } else {
      setSidebarCollapsed((prev) => !prev);
    }
  };

  const renderSkeleton = () => {
    switch (activeRoute) {
      case 'dashboard':
        return <DashboardSkeleton />;
      case 'transactions':
        return <TransactionsSkeleton />;
      case 'airtime':
      case 'data':
      case 'electricity':
      case 'cable':
      case 'borrow':
        return <ServiceViewSkeleton />;
      default:
        return <ListViewSkeleton />;
    }
  };

  const renderView = () => {
    if (isViewLoading) {
      return renderSkeleton();
    }

    switch (activeRoute) {
      case 'airtime':
        return <AirtimeView />;
      case 'data':
        return <DataView />;
      case 'electricity':
        return <ElectricityView />;
      case 'cable':
        return <CableTVView />;
      case 'borrow':
        return <BorrowView />;
      case 'repayments':
        return <RepaymentsView />;
      case 'transactions':
        return <TransactionsView />;
      case 'beneficiaries':
        return <BeneficiariesView />;
      case 'referrals':
        return <ReferralsView />;
      case 'notifications':
        return <NotificationsView />;
      case 'settings':
        return <SettingsView />;
      case 'dashboard':
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        collapsed={sidebarCollapsed}
      />

      <div className="flex-1 min-w-0 flex flex-col relative">
        {/* Soft atmospheric background glow */}
        <div
          className="pointer-events-none fixed inset-0 lg:left-[244px] -z-0 overflow-hidden"
          aria-hidden="true"
        >
          <div className="absolute -top-24 left-[15%] w-[540px] h-[360px] rounded-full bg-blue-200/30 dark:bg-blue-600/10 blur-3xl" />
          <div className="absolute bottom-0 right-[5%] w-[420px] h-[320px] rounded-full bg-indigo-100/40 dark:bg-indigo-600/10 blur-3xl" />
        </div>

        <Header onToggleSidebar={handleToggleSidebar} />

        <main className="relative z-10 flex-1 w-full max-w-[1320px] mx-auto px-4 sm:px-7 py-6">
          {renderView()}
        </main>
      </div>

      <FundWalletModal />
      <PinConfirmModal />
      <ReceiptModal />
      <SupportModal />
    </div>
  );
};

const AppRoot: React.FC = () => {
  const { isAuthenticated, publicPage, isSplashLoading } = useApp();

  const renderSurface = () => {
    if (publicPage === 'website') {
      return <WebsiteView />;
    }
    if (publicPage === 'login') {
      return <AuthView initialMode="login" />;
    }
    if (publicPage === 'register') {
      return <AuthView initialMode="register" />;
    }
    if (publicPage === 'sentinel') {
      return isAuthenticated ? <SentinelApp /> : <AuthView initialMode="login" />;
    }
    return isAuthenticated ? <AppShell /> : <AuthView initialMode="login" />;
  };

  return (
    <>
      {renderSurface()}
      <AnimatePresence>
        {isSplashLoading && <LoadingScreen key="borrowlite-splash" />}
      </AnimatePresence>
      <ToastContainer />
    </>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <AppRoot />
      </AppProvider>
    </MotionConfig>
  );
}
