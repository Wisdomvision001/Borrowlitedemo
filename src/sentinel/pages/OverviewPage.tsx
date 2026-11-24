import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ChevronRight,
  Database,
  PlugZap,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../data/mockData';
import { AlertPanel } from '../components/AlertPanel';
import {
  HealthStatusBadge,
  IncidentStatusBadge,
  InvestigationStatusBadge,
  SeverityBadge,
} from '../components/Badges';
import { BackendRequiredActionButton, DetailDrawer } from '../components/DetailDrawer';
import { EventTimeline } from '../components/EventTimeline';
import { MetricCard } from '../components/MetricCard';
import {
  MonitoringDistributionChart,
  MonitoringLatencyChart,
} from '../components/MonitoringChart';
import { ErrorState, LoadingState } from '../components/StateViews';
import { monitoringService, useMonitoringQuery } from '../services/monitoringService';
import { MonitoringAlert } from '../types/monitoring';

export const OverviewPage: React.FC = () => {
  const { openSentinel } = useApp();
  const { data, loading, error, reload } = useMonitoringQuery(() =>
    monitoringService.getOverview()
  );
  const [selectedAlert, setSelectedAlert] = useState<MonitoringAlert | null>(null);

  if (loading) return <LoadingState label="Loading Sentinel overview snapshot..." />;
  if (error || !data) {
    return (
      <ErrorState
        message={error ?? 'No demonstration overview payload available.'}
        onRetry={reload}
      />
    );
  }

  const {
    systemHealth,
    apiHealthSummary,
    databaseHealth,
    topAnomalies,
    recentSecurityEvents,
    openIncidents,
    recentAlerts,
    incidentSeverityDistribution,
    recentOperationalActivity,
  } = data;

  const severityColors: Record<string, string> = {
    Critical: '#DC2626',
    High: '#EA580C',
    Medium: '#F59E0B',
    Low: '#0D9488',
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[#172033] dark:text-white">
            Sentinel Operations Overview
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-0.5">
            Sample health, transaction integrity, integration status, and observed security indicators. Last sample update: {systemHealth.lastUpdated}.
          </p>
        </div>
        <HealthStatusBadge status={systemHealth.overallStatus} />
      </div>

      {/* Top KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Sample API Health"
          value={`${systemHealth.avgApiResponseMs} ms`}
          caption={`Sample error rate: ${systemHealth.requestErrorRatePercent}% · Uptime ${systemHealth.uptimePercent}%`}
          tone="blue"
          icon={<Activity className="w-4 h-4 text-[#2563EB]" />}
        />
        <MetricCard
          label="Sample Database Health"
          value={`${databaseHealth.avgQueryResponseMs} ms`}
          caption={`Pool usage ${databaseHealth.connectionPoolUsagePercent}% · ${databaseHealth.consistencyWarningsCount} sample warnings`}
          tone="teal"
          icon={<Database className="w-4 h-4 text-[#0D9488]" />}
        />
        <MetricCard
          label="Payment & Provider Sample"
          value={`${systemHealth.integrationsHealthyCount} / ${systemHealth.integrationsTotalCount} Healthy`}
          caption={`Gateway: ${systemHealth.paymentGatewayStatus} · Queue depth: ${systemHealth.activeQueueJobs}`}
          tone="warning"
          icon={<PlugZap className="w-4 h-4 text-[#F59E0B]" />}
        />
        <MetricCard
          label="Open Demo Incidents"
          value={openIncidents.length}
          caption={`${topAnomalies.length} sample anomalies · ${recentSecurityEvents.length} observed security patterns`}
          tone="danger"
          icon={<ShieldAlert className="w-4 h-4 text-[#DC2626]" />}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <MonitoringLatencyChart
            title="Sample API Response Latency (p50 vs p95)"
            subtitle="Example 6-hour response trend from deterministic demonstration fixtures"
            data={systemHealth.throughputSeries.map((pt) => ({
              time: pt.time,
              primary: pt.avgLatencyMs,
              secondary: pt.p95LatencyMs,
            }))}
            primaryLabel="Sample Avg (ms)"
            secondaryLabel="Sample p95 (ms)"
          />
        </div>
        <div className="lg:col-span-5">
          <MonitoringDistributionChart
            title="Sample Incident Severity Distribution"
            subtitle="Breakdown of demonstration incidents by assigned severity level"
            data={incidentSeverityDistribution.map((d) => ({
              label: d.severity,
              count: d.count,
              color: severityColors[d.severity] ?? '#2563EB',
            }))}
          />
        </div>
      </div>

      {/* Gateway & Service Providers + Open Sample Incidents */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-white dark:bg-[#0D1830] rounded-xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <div className="px-5 py-3.5 border-b border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-display font-bold text-sm text-[#172033] dark:text-white">
              Payment Gateway & Service Providers (Sample)
            </h2>
            <button
              type="button"
              onClick={() => openSentinel('integrations')}
              className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline inline-flex items-center gap-0.5"
            >
              <span>Inspect All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
            {apiHealthSummary.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="px-5 py-3 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-[#172033] dark:text-white truncate">
                    {item.name}
                  </p>
                  <p className="text-[#64748B] dark:text-slate-400">
                    {item.integrationType} · {item.responseTimeMs} ms · {item.errorRatePercent}% err
                  </p>
                </div>
                <HealthStatusBadge status={item.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white dark:bg-[#0D1830] rounded-xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <div className="px-5 py-3.5 border-b border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-display font-bold text-sm text-[#172033] dark:text-white">
              Open Demonstration Incidents
            </h2>
            <button
              type="button"
              onClick={() => openSentinel('incidents')}
              className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline inline-flex items-center gap-0.5"
            >
              <span>Manage Demo Incidents</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
            {openIncidents.map((inc) => (
              <div key={inc.incidentId} className="px-5 py-3.5 space-y-1.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-[#2563EB] dark:text-blue-400">
                      {inc.incidentId}
                    </span>
                    <SeverityBadge severity={inc.severity} />
                  </div>
                  <IncidentStatusBadge status={inc.status} />
                </div>
                <p className="font-semibold text-[#172033] dark:text-white">{inc.title}</p>
                <p className="text-[#64748B] dark:text-slate-400 line-clamp-1">
                  {inc.affectedService} · {inc.affectedRecordsCount} sample affected records
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Transaction Anomalies & Security Observations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-white dark:bg-[#0D1830] rounded-xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <div className="px-5 py-3.5 border-b border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#F59E0B]" />
              <h2 className="font-display font-bold text-sm text-[#172033] dark:text-white">
                Example Transaction Anomalies
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openSentinel('transaction-monitoring')}
              className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline inline-flex items-center gap-0.5"
            >
              <span>All Anomalies</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
            {topAnomalies.map((anm) => (
              <div
                key={anm.id}
                className="px-5 py-3 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-[#172033] dark:text-white">
                      {anm.transactionReference}
                    </span>
                    <SeverityBadge severity={anm.severity} />
                  </div>
                  <p className="text-[#64748B] dark:text-slate-400 truncate">
                    {anm.detectedIssue}
                  </p>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  <div className="font-bold tabular-nums text-[#172033] dark:text-white">
                    {formatNaira(anm.amountNgn)}
                  </div>
                  <InvestigationStatusBadge status={anm.investigationStatus} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white dark:bg-[#0D1830] rounded-xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <div className="px-5 py-3.5 border-b border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between">
            <h2 className="font-display font-bold text-sm text-[#172033] dark:text-white">
              Demonstration Security Events (Observed)
            </h2>
            <button
              type="button"
              onClick={() => openSentinel('security-overview')}
              className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline inline-flex items-center gap-0.5"
            >
              <span>Security SOC</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
            {recentSecurityEvents.map((evt) => (
              <div key={evt.id} className="px-5 py-3 space-y-1 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#172033] dark:text-white">
                    {evt.category}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10.5px] font-semibold text-[#64748B] dark:text-slate-300">
                      {evt.classification}
                    </span>
                    <SeverityBadge severity={evt.severity} />
                  </div>
                </div>
                <p className="text-[#64748B] dark:text-slate-400 truncate">
                  {evt.summary}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Alerts + Operational Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <AlertPanel
            alerts={recentAlerts}
            onSelectAlert={setSelectedAlert}
            onViewAll={() => openSentinel('alerts')}
          />
        </div>
        <div className="lg:col-span-5">
          <EventTimeline
            entries={recentOperationalActivity.map((act) => ({
              id: act.id,
              title: act.action,
              subtitle: `${act.actor} · ${act.affectedResource}`,
              timestamp: act.timestamp,
            }))}
          />
        </div>
      </div>

      <DetailDrawer
        open={Boolean(selectedAlert)}
        onClose={() => setSelectedAlert(null)}
        title={selectedAlert?.title ?? 'Sample Alert Detail'}
        subtitle={
          selectedAlert
            ? `${selectedAlert.id} · ${selectedAlert.category}`
            : undefined
        }
        footer={<BackendRequiredActionButton label="Acknowledge / Dispatch Live Alert" />}
      >
        {selectedAlert && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-2">
              <SeverityBadge severity={selectedAlert.severity} />
              <span className="font-mono text-[#64748B]">{selectedAlert.detectionTime}</span>
            </div>
            <p className="text-sm text-[#172033] dark:text-slate-200 leading-relaxed">
              {selectedAlert.summary}
            </p>
            <div className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 p-3.5 space-y-2 bg-[#F5F7FB] dark:bg-slate-900/50">
              <div>
                <span className="text-[#64748B] block">Affected Service</span>
                <span className="font-semibold text-[#172033] dark:text-white">
                  {selectedAlert.relatedService}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block">Affected Reference</span>
                <span className="font-mono font-semibold text-[#172033] dark:text-white">
                  {selectedAlert.affectedReference}
                </span>
              </div>
              <div>
                <span className="text-[#64748B] block">Recommended Verification</span>
                <span className="text-[#172033] dark:text-slate-200">
                  {selectedAlert.recommendedCheck}
                </span>
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
};
