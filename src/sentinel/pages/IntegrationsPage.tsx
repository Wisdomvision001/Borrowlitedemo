import React, { useMemo, useState } from 'react';
import { HealthStatusBadge } from '../components/Badges';
import { DetailDrawer } from '../components/DetailDrawer';
import { MetricCard } from '../components/MetricCard';
import { MonitoringColumn, MonitoringTable } from '../components/MonitoringTable';
import { FilterBar } from '../components/SearchFilterControls';
import { ErrorState, LoadingState } from '../components/StateViews';
import { monitoringService, useMonitoringQuery } from '../services/monitoringService';
import { HealthStatus, IntegrationHealth } from '../types/monitoring';

export const IntegrationsPage: React.FC = () => {
  const { data, loading, error, reload } = useMonitoringQuery(() =>
    monitoringService.getIntegrationHealth()
  );

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | HealthStatus>('All');
  const [selected, setSelected] = useState<IntegrationHealth | null>(null);

  const integrations = data ?? [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return integrations.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.integrationType.toLowerCase().includes(q) ||
        item.sampleErrorMessages.some((m) => m.toLowerCase().includes(q))
      );
    });
  }, [integrations, search, statusFilter]);

  if (loading) return <LoadingState label="Loading sample integration statuses..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const columns: MonitoringColumn<IntegrationHealth>[] = [
    {
      key: 'name',
      header: 'Integration / Service',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-white">{r.name}</p>
          <p className="text-[11px] text-[#64748B] dark:text-slate-400">{r.integrationType}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Sample Availability',
      render: (r) => (
        <div className="space-y-1">
          <HealthStatusBadge status={r.status} />
          <div className="text-[11px] font-mono text-[#64748B]">{r.availabilityPercent}%</div>
        </div>
      ),
    },
    {
      key: 'latency',
      header: 'Response Time',
      align: 'right',
      render: (r) => <span className="font-mono tabular-nums">{r.responseTimeMs} ms</span>,
    },
    {
      key: 'errorRate',
      header: 'Error Rate / Failures',
      align: 'right',
      render: (r) => (
        <div>
          <span className="font-mono font-semibold tabular-nums">{r.errorRatePercent}%</span>
          <span className="block text-[11px] text-[#64748B]">{r.recentFailuresCount} recent</span>
        </div>
      ),
    },
    {
      key: 'lastSuccess',
      header: 'Last Successful Sample',
      render: (r) => (
        <span className="font-mono text-[11px] text-[#64748B] whitespace-nowrap">
          {r.lastSuccessfulResponse}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-[#172033] dark:text-white">
          API & Integrations
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-0.5">
          Sample health and inspection trace across payment gateway, airtime, data, electricity, cable TV, notifications, and internal API targets.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          label="Sample Integrations Tracked"
          value={integrations.length}
          caption="7 core upstream & internal targets"
          tone="blue"
        />
        <MetricCard
          label="Degraded Samples"
          value={integrations.filter((i) => i.status === 'Degraded').length}
          caption="Payment gateway & DisCo electricity switch"
          tone="warning"
        />
        <MetricCard
          label="Total Recent Sample Failures"
          value={integrations.reduce((s, i) => s + i.recentFailuresCount, 0)}
          caption="Click any row to inspect response history"
          tone="danger"
        />
      </div>

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search provider, integration type, or sample error..."
        filters={[
          {
            id: 'status',
            label: 'Filter by availability status',
            value: statusFilter,
            onChange: (v) => setStatusFilter(v as 'All' | HealthStatus),
            options: [
              { value: 'All', label: 'All Statuses' },
              { value: 'Healthy', label: 'Healthy' },
              { value: 'Degraded', label: 'Degraded' },
              { value: 'Down', label: 'Down' },
            ],
          },
        ]}
        onReset={() => {
          setSearch('');
          setStatusFilter('All');
        }}
      />

      <MonitoringTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.id}
        onRowClick={setSelected}
        onResetFilters={() => {
          setSearch('');
          setStatusFilter('All');
        }}
      />

      <DetailDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name ?? 'Integration Inspection'}
        subtitle={selected?.integrationType}
      >
        {selected && (
          <div className="space-y-5 text-xs">
            <div className="flex items-center justify-between">
              <HealthStatusBadge status={selected.status} />
              <span className="font-mono text-[#64748B]">
                Availability: {selected.availabilityPercent}%
              </span>
            </div>

            {selected.sampleErrorMessages.length > 0 && (
              <div className="space-y-2">
                <h4 className="font-bold text-[#172033] dark:text-white">
                  Example Error Messages
                </h4>
                <div className="space-y-1.5">
                  {selected.sampleErrorMessages.map((msg, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 font-mono text-[11px] text-[#DC2626] dark:text-red-300"
                    >
                      {msg}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="font-bold text-[#172033] dark:text-white">
                Demonstration Response History
              </h4>
              <div className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 divide-y divide-[#E2E8F0] dark:divide-slate-800">
                {selected.inspectionHistory.map((h, i) => (
                  <div key={i} className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-[#172033] dark:text-white">
                        HTTP {h.statusCode}
                      </span>
                      <span className="text-[#64748B] ml-2">{h.note}</span>
                    </div>
                    <div className="text-right font-mono text-[11px] text-[#64748B] shrink-0">
                      {h.latencyMs}ms · {h.timestamp}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
};
