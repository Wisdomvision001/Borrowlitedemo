import {
  buildDemoOverviewPayload,
  DEMO_AUDIT_EVENTS,
  DEMO_DATABASE_HEALTH,
  DEMO_FRAUD_ALERTS,
  DEMO_INCIDENTS,
  DEMO_INTEGRATION_HEALTH,
  DEMO_MONITORING_ALERTS,
  DEMO_SECURITY_EVENTS,
  DEMO_SERVICE_HEALTH,
  DEMO_SUSPICIOUS_LOGINS,
  DEMO_SYSTEM_HEALTH,
  DEMO_TRANSACTION_ANOMALIES,
} from '../mocks/sentinelFixtures';
import { MonitoringProvider } from '../services/MonitoringProvider';
import {
  AuditEvent,
  DatabaseHealth,
  FraudAlert,
  Incident,
  IntegrationHealth,
  MonitoringAlert,
  SecurityEvent,
  SentinelOverviewPayload,
  ServiceHealth,
  SuspiciousLogin,
  SystemHealthSnapshot,
  TransactionAnomaly,
} from '../types/monitoring';

const simulateAsyncLatency = async <T,>(payload: T, delayMs = 140): Promise<T> => {
  await new Promise((resolve) => window.setTimeout(resolve, delayMs));
  return payload;
};

export class MockMonitoringProvider implements MonitoringProvider {
  readonly providerName = 'MockMonitoringProvider (Deterministic Demo Fixtures)';
  readonly isDemoMode = true;

  getOverview(): Promise<SentinelOverviewPayload> {
    return simulateAsyncLatency(buildDemoOverviewPayload());
  }

  getSystemHealth(): Promise<SystemHealthSnapshot> {
    return simulateAsyncLatency(DEMO_SYSTEM_HEALTH);
  }

  getServiceHealth(): Promise<ServiceHealth[]> {
    return simulateAsyncLatency(DEMO_SERVICE_HEALTH);
  }

  getTransactionAnomalies(): Promise<TransactionAnomaly[]> {
    return simulateAsyncLatency(DEMO_TRANSACTION_ANOMALIES);
  }

  getSecurityEvents(): Promise<SecurityEvent[]> {
    return simulateAsyncLatency(DEMO_SECURITY_EVENTS);
  }

  getSuspiciousLogins(): Promise<SuspiciousLogin[]> {
    return simulateAsyncLatency(DEMO_SUSPICIOUS_LOGINS);
  }

  getFraudAlerts(): Promise<FraudAlert[]> {
    return simulateAsyncLatency(DEMO_FRAUD_ALERTS);
  }

  getIncidents(): Promise<Incident[]> {
    return simulateAsyncLatency(DEMO_INCIDENTS);
  }

  getAuditEvents(): Promise<AuditEvent[]> {
    return simulateAsyncLatency(DEMO_AUDIT_EVENTS);
  }

  getMonitoringAlerts(): Promise<MonitoringAlert[]> {
    return simulateAsyncLatency(DEMO_MONITORING_ALERTS);
  }

  getIntegrationHealth(): Promise<IntegrationHealth[]> {
    return simulateAsyncLatency(DEMO_INTEGRATION_HEALTH);
  }

  getDatabaseHealth(): Promise<DatabaseHealth> {
    return simulateAsyncLatency(DEMO_DATABASE_HEALTH);
  }
}

export const mockMonitoringProvider = new MockMonitoringProvider();
