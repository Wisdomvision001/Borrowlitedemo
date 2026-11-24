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

export interface MonitoringProvider {
  readonly providerName: string;
  readonly isDemoMode: boolean;

  getOverview(): Promise<SentinelOverviewPayload>;
  getSystemHealth(): Promise<SystemHealthSnapshot>;
  getServiceHealth(): Promise<ServiceHealth[]>;
  getTransactionAnomalies(): Promise<TransactionAnomaly[]>;
  getSecurityEvents(): Promise<SecurityEvent[]>;
  getSuspiciousLogins(): Promise<SuspiciousLogin[]>;
  getFraudAlerts(): Promise<FraudAlert[]>;
  getIncidents(): Promise<Incident[]>;
  getAuditEvents(): Promise<AuditEvent[]>;
  getMonitoringAlerts(): Promise<MonitoringAlert[]>;
  getIntegrationHealth(): Promise<IntegrationHealth[]>;
  getDatabaseHealth(): Promise<DatabaseHealth>;
}
