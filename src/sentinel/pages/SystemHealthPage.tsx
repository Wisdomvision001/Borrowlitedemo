import React, { useMemo, useState } from 'react';
import { Activity, Clock, Cpu, Layers } from 'lucide-react';
import { HealthStatusBadge } from '../components/Badges';
import { DetailDrawer } from '../components/DetailDrawer';
import { MetricCard } from '../components/MetricCard';
import { MonitoringLatencyChart } from '../components/MonitoringChart';
import { MonitoringColumn, MonitoringTable } from '../components/MonitoringTable';
import { FilterBar } from '../components/SearchFilterControls';
import { ErrorState, LoadingState } from '../components/StateViews';
import { monitoringService, useMonitoringQuery } from '../services/monitoringService';
import { HealthStatus, ServiceCategory, ServiceHealth } from '../types/monitoring';

export const SystemHealthPage: React.FC = () => {
  const snapshotQuery = useMonitoringQuery(() => monitoringService.getSystemHealth());
  const servicesQuery = useMonitoringQuery(() => monitoringService.getServiceHealth());

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | HealthStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ServiceCategory>('All');
  const [selectedService, setSelectedService] = useState<ServiceHealth | null>(null);

  const services = servicesQuery.data ?? [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((svc) => {
      if (statusFilter !== 'All' && svc.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && svc.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        svc.name.toLowerCase().includes(q) ||
        svc.category.toLowerCase().includes(q) ||
        svc.sampleNote.toLowerCase().includes(q)
      );
    });
  }, [services, search, statusFilter, categoryFilter]);

  if (snapshotQuery.loading || servicesQuery.loading) {
    return <LoadingState label="Loading sample service health telemetry..." />;
  }
  if (snapshotQuery.error || servicesQuery.error || !snapshotQuery.data) {
    return (
      <ErrorState
        message={snapshotQuery.error ?? servicesQuery.error ?? 'Failed to load service health.'}
        onRetry={() => {
          snapshotQuery.reload();
          servicesQuery.reload();
        }}
      />
    );
  }

  const snap = snapshotQuery.data;

  const columns: MonitoringColumn<ServiceHealth>[] = [
    {
      key: 'name',
      header: 'Service / Subsystem',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-white">{row.name}</p>
          <p className="text-[11px] text-[#64748B] dark:text-slate-400">{row.category}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Sample Status',
      render: (row) => <HealthStatusBadge status={row.status} />,
    },
    {
      key: 'response',
      header: 'Response Time',
      align: 'right',
      render: (row) => (
        <span className="font-mono font-semibold tabular-nums">{row.responseTimeMs} ms</span>
      ),
    },
    {
      key: 'errorRate',
      header: 'Error Rate',
      align: 'right',
      render: (row) => (
        <span
          className={`font-mono font-semibold tabular-nums ${
            row.errorRatePercent > 1.5
              ? 'text-[#DC2626] dark:text-red-400'
              : 'text-[#172033] dark:text-slate-200'
          }`}
        >
          {row.errorRatePercent}%
        </span>
      ),
    },
    {
      key: 'checked',
      header: 'Last Checked (Sample)',
      render: (row) => (
        <span className="font-mono text-[11px] text-[#64748B] dark:text-slate-400 whitespace-nowrap">
          {row.lastCheckedAt}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[#172033] dark:text-white">
            System Health
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-0.5">
            Sample availability, response time, error rates, background jobs, queue processing, authentication, and payment pipeline metrics.
          </p>
        </div>
        <HealthStatusBadge status={snap.overallStatus} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Sample Availability"
          value={`${snap.uptimePercent}%`}
          caption="Example 24h availability index"
          tone="success"
          icon={<Activity className="w-4 h-4 text-[#16A34A]" />}
        />
        <MetricCard
          label="Sample Server Latency"
          value={`${snap.avgApiResponseMs} ms`}
          caption="Sample mean API response"
          tone="blue"
          icon={<Clock className="w-4 h-4 text-[#2563EB]" />}
        />
        <MetricCard
          label="Sample Error Rate"
          value={`${snap.requestErrorRatePercent}%`}
          caption="Sample HTTP 5xx + timeout ratio"
          tone="warning"
          icon={<Cpu className="w-4 h-4 text-[#F59E0B]" />}
        />
        <MetricCard
          label="Active Sample Queue Jobs"
          value={snap.activeQueueJobs}
          caption={`${snap.failedJobsLast24h} sample failed jobs (24h)`}
          tone="teal"
          icon={<Layers className="w-4 h-4 text-[#0D9488]" />}
        />
      </div>

      <MonitoringLatencyChart
        title="Sample Service Latency & p95 Trend"
        subtitle="Demonstration series across core application services"
        data={snap.throughputSeries.map((p) => ({
          time: p.time,
          primary: p.avgLatencyMs,
          secondary: p.p95LatencyMs,
        }))}
        primaryLabel="Avg Latency (ms)"
        secondaryLabel="p95 Latency (ms)"
      />

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search service or monitoring category..."
        filters={[
          {
            id: 'status',
            label: 'Filter by status',
            value: statusFilter,
            onChange: (v) => setStatusFilter(v as 'All' | HealthStatus),
            options: [
              { value: 'All', label: 'All Sample Statuses' },
              { value: 'Healthy', label: 'Healthy' },
              { value: 'Degraded', label: 'Degraded' },
              { value: 'Down', label: 'Down' },
            ],
          },
          {
            id: 'category',
            label: 'Filter by category',
            value: categoryFilter,
            onChange: (v) => setCategoryFilter(v as 'All' | ServiceCategory),
            options: [
              { value: 'All', label: 'All Categories' },
              { value: 'Application Availability', label: 'Application Availability' },
              { value: 'Server Response Time', label: 'Server Response Time' },
              { value: 'Request Error Rates', label: 'Request Error Rates' },
              { value: 'Background Jobs', label: 'Background Jobs' },
              { value: 'Queue Processing', label: 'Queue Processing' },
              { value: 'Authentication Service', label: 'Authentication Service' },
              { value: 'Payment Processing', label: 'Payment Processing' },
              { value: 'External Integrations', label: 'External Integrations' },
            ],
          },
        ]}
        onReset={() => {
          setSearch('');
          setStatusFilter('All');
          setCategoryFilter('All');
        }}
      />

      <MonitoringTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.id}
        onRowClick={setSelectedService}
        onResetFilters={() => {
          setSearch('');
          setStatusFilter('All');
          setCategoryFilter('All');
        }}
      />

      <DetailDrawer
        open={Boolean(selectedService)}
        onClose={() => setSelectedService(null)}
        title={selectedService?.name ?? 'Service Detail'}
        subtitle={selectedService?.category}
      >
        {selectedService && (
          <div className="space-y-4 text-xs">
            <HealthStatusBadge status={selectedService.status} />
            <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#E2E8F0] dark:border-slate-800 p-4 bg-[#F5F7FB] dark:bg-slate-900/50">
              <div>
                <span className="text-[#64748B] block">Sample Uptime</span>
                <span className="font-bold text-sm tabular-nums">{selectedService.uptimePercent}%</span>
              </div>
              <div>
                <span className="text-[#64748B] block">Response Time</span>
                <span className="font-bold text-sm tabular-nums">{selectedService.responseTimeMs} ms</span>
              </div>
              <div>
                <span className="text-[#64748B] block">Error Rate</span>
                <span className="font-bold text-sm tabular-nums">{selectedService.errorRatePercent}%</span>
              </div>
              <div>
                <span className="text-[#64748B] block">Last Checked</span>
                <span className="font-mono">{selectedService.lastCheckedAt}</span>
              </div>
            </div>
            <p className="text-sm text-[#172033] dark:text-slate-200 leading-relaxed">
              {selectedService.sampleNote}
            </p>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
};
