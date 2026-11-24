import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { SentinelLayout } from './components/SentinelLayout';
import { ErrorState } from './components/StateViews';
import { AlertsPage } from './pages/AlertsPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { DatabaseHealthPage } from './pages/DatabaseHealthPage';
import { FraudMonitoringPage } from './pages/FraudMonitoringPage';
import { IncidentsPage } from './pages/IncidentsPage';
import { IntegrationsPage } from './pages/IntegrationsPage';
import { OverviewPage } from './pages/OverviewPage';
import { SecurityOverviewPage } from './pages/SecurityOverviewPage';
import { SuspiciousLoginsPage } from './pages/SuspiciousLoginsPage';
import { SystemHealthPage } from './pages/SystemHealthPage';
import { TransactionMonitoringPage } from './pages/TransactionMonitoringPage';

export const SentinelApp: React.FC = () => {
  const { sentinelPage } = useApp();
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [simulateError, setSimulateError] = useState(false);

  const renderPage = () => {
    if (simulateError) {
      return (
        <ErrorState
          message="Simulated provider failure: demonstration monitoring provider rejected the request."
          onRetry={() => {
            setSimulateError(false);
            setRefreshNonce((n) => n + 1);
          }}
        />
      );
    }

    const pageKey = `${sentinelPage}-${refreshNonce}`;

    switch (sentinelPage) {
      case 'system-health':
        return <SystemHealthPage key={pageKey} />;
      case 'transaction-monitoring':
        return <TransactionMonitoringPage key={pageKey} />;
      case 'integrations':
        return <IntegrationsPage key={pageKey} />;
      case 'database-health':
        return <DatabaseHealthPage key={pageKey} />;
      case 'security-overview':
        return <SecurityOverviewPage key={pageKey} />;
      case 'suspicious-logins':
        return <SuspiciousLoginsPage key={pageKey} />;
      case 'fraud-monitoring':
        return <FraudMonitoringPage key={pageKey} />;
      case 'incidents':
        return <IncidentsPage key={pageKey} />;
      case 'audit-logs':
        return <AuditLogsPage key={pageKey} />;
      case 'alerts':
        return <AlertsPage key={pageKey} />;
      case 'overview':
      default:
        return <OverviewPage key={pageKey} />;
    }
  };

  return (
    <SentinelLayout
      onRefreshActive={() => {
        setSimulateError(false);
        setRefreshNonce((n) => n + 1);
      }}
      simulateError={simulateError}
      onToggleSimulateError={() => setSimulateError((prev) => !prev)}
    >
      {renderPage()}
    </SentinelLayout>
  );
};
