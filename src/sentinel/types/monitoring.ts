export type SeverityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export type AlertSeverityLevel = 'Critical' | 'High' | 'Warning' | 'Informational';

export type HealthStatus = 'Healthy' | 'Degraded' | 'Down' | 'Maintenance';

export type InvestigationStatus =
  | 'New'
  | 'Reviewing'
  | 'Escalated'
  | 'Resolved'
  | 'Dismissed';

export type IncidentStatus =
  | 'New'
  | 'Investigating'
  | 'Identified'
  | 'Resolved'
  | 'Closed';

export interface TimeSeriesMetricPoint {
  time: string;
  avgLatencyMs: number;
  p95LatencyMs: number;
  errorRatePercent: number;
  requestsPerMin: number;
}

export interface SystemHealthSnapshot {
  overallStatus: HealthStatus;
  sampleLabel: string;
  lastUpdated: string;
  uptimePercent: number;
  avgApiResponseMs: number;
  requestErrorRatePercent: number;
  activeQueueJobs: number;
  failedJobsLast24h: number;
  paymentGatewayStatus: HealthStatus;
  databaseStatus: HealthStatus;
  integrationsHealthyCount: number;
  integrationsTotalCount: number;
  throughputSeries: TimeSeriesMetricPoint[];
}

export type ServiceCategory =
  | 'Application Availability'
  | 'Server Response Time'
  | 'Request Error Rates'
  | 'Background Jobs'
  | 'Queue Processing'
  | 'Authentication Service'
  | 'Payment Processing'
  | 'External Integrations';

export interface ServiceHealth {
  id: string;
  name: string;
  category: ServiceCategory;
  status: HealthStatus;
  uptimePercent: number;
  responseTimeMs: number;
  errorRatePercent: number;
  queueDepth?: number;
  lastCheckedAt: string;
  sampleNote: string;
}

export type TransactionIssueType =
  | 'Payment successful but wallet not credited'
  | 'Wallet debited but requested service not completed'
  | 'Duplicate transaction processing'
  | 'Duplicate refund'
  | 'Transaction stuck in pending state'
  | 'Payment gateway response inconsistent with internal transaction state'
  | 'Ledger balance inconsistency'
  | 'Repeated provider failure';

export interface TransactionAnomaly {
  id: string;
  transactionReference: string;
  customerReference: string;
  idempotencyKey: string;
  transactionType: 'Wallet Funding' | 'Airtime VTU' | 'Data Bundle' | 'Electricity' | 'Cable TV' | 'Refund';
  amountNgn: number;
  detectedIssue: TransactionIssueType;
  severity: SeverityLevel;
  transactionStatus: 'Successful' | 'Pending' | 'Failed' | 'Reversed';
  gatewayStatus: string;
  ledgerBalanced: boolean;
  detectedAt: string;
  dateBucket: 'Today' | 'Last 7 Days' | 'Last 30 Days';
  investigationStatus: InvestigationStatus;
  investigationGuidance: string;
}

export type SecurityEventCategory =
  | 'Suspicious Login Attempt'
  | 'Repeated Failed Authentication'
  | 'Brute-Force Pattern'
  | 'Credential-Stuffing Pattern'
  | 'Suspicious IP Activity'
  | 'Account Takeover Indicator'
  | 'Unauthorized Access Attempt'
  | 'Privilege Escalation Indicator'
  | 'API Abuse'
  | 'Injection Attack Pattern'
  | 'Suspicious Administrative Activity';

export interface SecurityEvent {
  id: string;
  category: SecurityEventCategory;
  title: string;
  classification: 'Observed Event' | 'Heuristic Indicator' | 'Unverified Pattern';
  severity: SeverityLevel;
  sourceIp: string;
  targetResource: string;
  observedCount: number;
  detectedAt: string;
  summary: string;
  evidenceNotes: string;
}

export interface SuspiciousLogin {
  id: string;
  accountReference: string;
  timestamp: string;
  ipAddress: string;
  deviceBrowser: string;
  location: string;
  authOutcome:
    | 'Incorrect Password (Customer Input)'
    | 'System Authentication Failure'
    | 'Rate-Limited (Sample Rule)'
    | 'MFA Verification Pending'
    | 'Successful After Prior Failures';
  eventOrigin: 'User Credential Error' | 'System Auth Subsystem' | 'Automated Pattern Indicator';
  riskClassification: SeverityLevel;
  repeatedAttempts: number;
  investigationNote: string;
}

export type FraudIndicatorType =
  | 'Unusual Transaction Frequency'
  | 'Repeated Transactions'
  | 'Unusual Account Activity'
  | 'Suspicious Account Behaviour'
  | 'Repeated Payment Attempts'
  | 'Unusual Refund Pattern'
  | 'Potential Account Compromise';

export interface FraudAlert {
  id: string;
  indicatorType: FraudIndicatorType;
  riskLevel: SeverityLevel;
  accountReference: string;
  relatedTransactionRefs: string[];
  detectionTime: string;
  investigationStatus: InvestigationStatus;
  heuristicScore: number;
  rationale: string;
}

export interface Incident {
  incidentId: string;
  title: string;
  description: string;
  category: 'Transaction Integrity' | 'Application Reliability' | 'Security Observation' | 'Database & Queue';
  severity: SeverityLevel;
  affectedService: string;
  firstDetected: string;
  lastDetected: string;
  affectedRecordsCount: number;
  relatedReferences: string[];
  status: IncidentStatus;
  assignedAdmin: string;
  investigationNotes: string[];
  resolutionInfo: string;
}

export type AuditEventCategory =
  | 'Administrative Action'
  | 'Authentication Event'
  | 'Permission Change'
  | 'Configuration Change'
  | 'Transaction Event'
  | 'Security Event'
  | 'Incident Activity';

export interface AuditEvent {
  id: string;
  actor: string;
  actorRole: string;
  action: string;
  affectedResource: string;
  timestamp: string;
  eventCategory: AuditEventCategory;
  outcome: 'Recorded' | 'Denied' | 'Pending Review';
  sourceIp: string;
  details: string;
}

export interface MonitoringAlert {
  id: string;
  title: string;
  summary: string;
  severity: AlertSeverityLevel;
  category: 'Transaction Integrity' | 'API & Integrations' | 'Database Health' | 'Security' | 'Queue';
  relatedService: string;
  detectionTime: string;
  affectedReference: string;
  status: 'Open' | 'Acknowledged' | 'Resolved';
  recommendedCheck: string;
}

export interface IntegrationHistoryEntry {
  timestamp: string;
  statusCode: number;
  latencyMs: number;
  note: string;
}

export interface IntegrationHealth {
  id: string;
  name: string;
  integrationType:
    | 'Payment Gateway'
    | 'Airtime Provider'
    | 'Data Provider'
    | 'Electricity Provider'
    | 'Cable TV Provider'
    | 'Notification Service'
    | 'Internal Application API';
  status: HealthStatus;
  availabilityPercent: number;
  responseTimeMs: number;
  errorRatePercent: number;
  lastSuccessfulResponse: string;
  recentFailuresCount: number;
  sampleErrorMessages: string[];
  inspectionHistory: IntegrationHistoryEntry[];
}

export interface DatabaseQueryMetricPoint {
  time: string;
  avgQueryMs: number;
  p95QueryMs: number;
  poolUsagePercent: number;
  failedQueries: number;
}

export interface DatabaseConsistencyWarning {
  id: string;
  checkName: string;
  tableGroup: string;
  severity: SeverityLevel;
  detail: string;
  detectedAt: string;
}

export interface DatabaseHealth {
  connectivityStatus: HealthStatus;
  engineLabel: string;
  lastCheckedAt: string;
  avgQueryResponseMs: number;
  p95QueryResponseMs: number;
  failedQueriesLastHour: number;
  activeConnections: number;
  maxPoolConnections: number;
  connectionPoolUsagePercent: number;
  databaseErrorsLastHour: number;
  failedWritesLastHour: number;
  transactionRollbacksLastHour: number;
  consistencyWarningsCount: number;
  querySeries: DatabaseQueryMetricPoint[];
  consistencyWarnings: DatabaseConsistencyWarning[];
}

export interface IncidentSeverityDistribution {
  severity: SeverityLevel;
  count: number;
}

export interface SentinelOverviewPayload {
  systemHealth: SystemHealthSnapshot;
  apiHealthSummary: IntegrationHealth[];
  databaseHealth: DatabaseHealth;
  topAnomalies: TransactionAnomaly[];
  recentSecurityEvents: SecurityEvent[];
  openIncidents: Incident[];
  recentAlerts: MonitoringAlert[];
  incidentSeverityDistribution: IncidentSeverityDistribution[];
  recentOperationalActivity: AuditEvent[];
}
