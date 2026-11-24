import React from 'react';
import { AlertTriangle, Database, Gauge, RefreshCw } from 'lucide-react';
import { HealthStatusBadge, SeverityBadge } from '../components/Badges';
import { MetricCard } from '../components/MetricCard';
import { MonitoringLatencyChart } from '../components/MonitoringChart';
import { MonitoringColumn, MonitoringTable } from '../components/MonitoringTable';
import { ErrorState, LoadingState } from '../components/StateViews';
import { monitoringService, useMonitoringQuery } from '../services/monitoringService';
import { DatabaseConsistencyWarning } from '../types/monitoring';

export const DatabaseHealthPage: React.FC = () => {
  const { data, loading, error, reload } = useMonitoringQuery(() =>
    monitoringService.getDatabaseHealth()
  );

  if (loading) return <LoadingState label="Loading demonstration database metrics..." />;
  if (error || !data) {
    return (
      <ErrorState
        message={error ?? 'Failed to load demonstration database health.'}
        onRetry={reload}
      />
    );
  }

  const warningColumns: MonitoringColumn<DatabaseConsistencyWarning>[] = [
    {
      key: 'checkName',
      header: 'Consistency Check (Sample)',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-white">{r.checkName}</p>
          <p className="font-mono text-[11px] text-[#64748B]">{r.tableGroup}</p>
        </div>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (r) => <SeverityBadge severity={r.severity} />,
    },
    {
      key: 'detail',
      header: 'Sample Observation',
      render: (r) => (
        <span className="text-xs text-[#64748B] dark:text-slate-300">{r.detail}</span>
      ),
    },
    {
      key: 'detectedAt',
      header: 'Detected At',
      render: (r) => (
        <span className="font-mono text-[11px] text-[#64748B] whitespace-nowrap">
          {r.detectedAt}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[#172033] dark:text-white">
            Database Health (Demonstration Metrics)
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-0.5">
            {data.engineLabel}. No database credentials, DSNs, or connection strings are stored or displayed.
          </p>
        </div>
        <HealthStatusBadge status={data.connectivityStatus} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Sample Query Latency"
          value={`${data.avgQueryResponseMs} ms`}
          caption={`p95 sample query: ${data.p95QueryResponseMs} ms`}
          tone="blue"
          icon={<Gauge className="w-4 h-4 text-[#2563EB]" />}
        />
        <MetricCard
          label="Connection Pool Usage (Sample)"
          value={`${data.connectionPoolUsagePercent}%`}
          caption={`${data.activeConnections} / ${data.maxPoolConnections} sample slots`}
          tone="teal"
          icon={<Database className="w-4 h-4 text-[#0D9488]" />}
        />
        <MetricCard
          label="Failed Queries / Writes (1h)"
          value={`${data.failedQueriesLastHour} / ${data.failedWritesLastHour}`}
          caption={`${data.databaseErrorsLastHour} sample DB errors`}
          tone="warning"
          icon={<AlertTriangle className="w-4 h-4 text-[#F59E0B]" />}
        />
        <MetricCard
          label="Tx Rollbacks (1h Sample)"
          value={data.transactionRollbacksLastHour}
          caption={`${data.consistencyWarningsCount} data consistency warnings`}
          tone="danger"
          icon={<RefreshCw className="w-4 h-4 text-[#DC2626]" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8">
          <MonitoringLatencyChart
            title="Sample Query Response Time (Avg vs p95)"
            subtitle="Example relational ledger query timing metrics (ms)"
            data={data.querySeries.map((pt) => ({
              time: pt.time,
              primary: pt.avgQueryMs,
              secondary: pt.p95QueryMs,
            }))}
            primaryLabel="Avg Query (ms)"
            secondaryLabel="p95 Query (ms)"
          />
        </div>

        <div className="lg:col-span-4 bg-white dark:bg-[#0D1830] rounded-xl border border-[#E2E8F0] dark:border-slate-800 p-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="font-display font-bold text-sm text-[#172033] dark:text-white">
              Sample Pool & Error Breakdown
            </h3>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-[#64748B]">Pool Utilization</span>
                <span className="font-mono font-bold">{data.connectionPoolUsagePercent}%</span>
              </div>
              <svg
                className="w-full h-2.5 rounded-full overflow-hidden"
                viewBox="0 0 100 10"
                preserveAspectRatio="none"
                role="progressbar"
                aria-valuenow={data.connectionPoolUsagePercent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Sample connection pool usage"
              >
                <rect
                  width="100"
                  height="10"
                  rx="5"
                  className="fill-slate-100 dark:fill-slate-800"
                />
                <rect
                  width={Math.min(100, Math.max(0, data.connectionPoolUsagePercent))}
                  height="10"
                  rx="5"
                  fill="#2563EB"
                />
              </svg>
            </div>
            <div className="space-y-2 text-xs pt-2 border-t border-[#E2E8F0] dark:border-slate-800">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Database Errors (1h)</span>
                <span className="font-mono font-semibold">{data.databaseErrorsLastHour}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Failed Writes (1h)</span>
                <span className="font-mono font-semibold">{data.failedWritesLastHour}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Rollbacks (1h)</span>
                <span className="font-mono font-semibold">{data.transactionRollbacksLastHour}</span>
              </div>
            </div>
          </div>
          <p className="text-[11px] text-[#64748B] pt-4 border-t border-[#E2E8F0] dark:border-slate-800">
            Last sample check: <span className="font-mono">{data.lastCheckedAt}</span>
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="font-display font-bold text-sm text-[#172033] dark:text-white">
          Data Consistency Warnings (Sample)
        </h2>
        <MonitoringTable
          columns={warningColumns}
          rows={data.consistencyWarnings}
          rowKey={(r) => r.id}
        />
      </div>
    </div>
  );
};
