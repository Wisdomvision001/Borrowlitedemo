import React, { useState } from 'react';
import { DemoModeIndicator } from './DemoModeIndicator';
import { SentinelHeader } from './SentinelHeader';
import { SentinelSidebar } from './SentinelSidebar';

interface SentinelLayoutProps {
  children: React.ReactNode;
  onRefreshActive?: () => void;
  simulateError?: boolean;
  onToggleSimulateError?: () => void;
}

export const SentinelLayout: React.FC<SentinelLayoutProps> = ({
  children,
  onRefreshActive,
  simulateError,
  onToggleSimulateError,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#F5F7FB] dark:bg-[#060D1D] text-[#172033] dark:text-slate-100 transition-colors">
      <SentinelSidebar
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <SentinelHeader
          onOpenMobileMenu={() => setMobileOpen(true)}
          onRefreshActive={onRefreshActive}
          simulateError={simulateError}
          onToggleSimulateError={onToggleSimulateError}
        />

        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-7 py-6 space-y-6">
          <DemoModeIndicator />
          {children}
        </main>
      </div>
    </div>
  );
};
