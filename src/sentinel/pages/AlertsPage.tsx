import React, { useMemo, useState } from 'react';
import { Bell } from 'lucide-react';
import { AlertStatusBadge, SeverityBadge } from '../components/Badges';
import { BackendRequiredActionButton, DetailDrawer } from '../components/DetailDrawer';
import { MetricCard } from '../components/MetricCard';
import { MonitoringColumn, MonitoringTable } from '../components/MonitoringTable';
import { FilterBar } from '../components/SearchFilterControls';
import { ErrorState, LoadingState } from '../components/StateViews';
import { monitoringService, useMonitoringQuery } from '../services/monitoringService';
import { AlertSeverityLevel, MonitoringAlert } from '../types/monitoring';

export const AlertsPage: React.FC = () => {
  const { data, loading, error, reload } = useMonitoringQuery(() =>
    monitoringService.getMonitoringAlerts()
  );

  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | AlertSeverityLevel>('All');
  const [categoryFilter, setCategoryFilter] = useState<
    'All' | MonitoringAlert['category']
  >('All');
  const [statusFilter, setStatusFilter] = useState<'All' | MonitoringAlert['status']>('All');
  const [selected, setSelected] = useState<MonitoringAlert | null>(null);

  const alerts = data ?? [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return alerts.filter((a) => {
      if (severityFilter !== 'All' && a.severity !== severityFilter) return false;
      if (categoryFilter !== 'All' && a.category !== categoryFilter) return false;
      if (statusFilter !== 'All' && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.relatedService.toLowerCase().includes(q) ||
        a.affectedReference.toLowerCase().includes(q)
      );
    });
  }, [alerts, search, severityFilter, categoryFilter, statusFilter]);

  if (loading) return <LoadingState label="Loading demonstration alerts..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const resetFilters = () => {
    setSearch('');
    setSeverityFilter('All');
    setCategoryFilter('All');
    setStatusFilter('All');
  };

  const columns: MonitoringColumn<MonitoringAlert>[] = [
    {
      key: 'title',
      header: 'Alert Title & Service (Sample)',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-white">{r.title}</p>
          <p className="text-[11px] text-[#64748B] dark:text-slate-400">
            {r.category} · {r.relatedService}
          </p>
        </div>
      ),
    },
    {
      key: 'ref',
      header: 'Affected Reference',
      render: (r) => (
        <span className="font-mono text-xs font-semibold text-[#172033] dark:text-slate-200">
          {r.affectedReference}
        </span>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (r) => <SeverityBadge severity={r.severity} />,
    },
    {
      key: 'status',
      header: 'Alert Status',
      render: (r) => <AlertStatusBadge status={r.status} />,
    },
    {
      key: 'time',
      header: 'Detection Time',
      render: (r) => (
        <span className="font-mono text-[11px] text-[#64748B] whitespace-nowrap">
          {r.detectionTime}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-[#172033] dark:text-white">
          Alerts Centre (Demonstration Rules)
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-0.5">
          Sample threshold, integrity, security, and queue alerts with affected references and analyst verification checklists.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Sample Alerts"
          value={alerts.length}
          caption="Critical, High, Warning & Informational"
          tone="blue"
          icon={<Bell className="w-4 h-4 text-[#2563EB]" />}
        />
        <MetricCard
          label="Open Sample Alerts"
          value={alerts.filter((a) => a.status === 'Open').length}
          caption="Pending verification"
          tone="danger"
        />
        <MetricCard
          label="Acknowledged Samples"
          value={alerts.filter((a) => a.status === 'Acknowledged').length}
          caption="Under investigation"
          tone="warning"
        />
        <MetricCard
          label="Resolved Samples"
          value={alerts.filter((a) => a.status === 'Resolved').length}
          caption="Verified clean"
          tone="success"
        />
      </div>

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search alert title, service, or affected reference..."
        filters={[
          {
            id: 'severity',
            label: 'Filter by alert severity',
            value: severityFilter,
            onChange: (v) => setSeverityFilter(v as 'All' | AlertSeverityLevel),
            options: [
              { value: 'All', label: 'All Severities' },
              { value: 'Critical', label: 'Critical' },
              { value: 'High', label: 'High' },
              { value: 'Warning', label: 'Warning' },
              { value: 'Informational', label: 'Informational' },
            ],
          },
          {
            id: 'category',
            label: 'Filter by category',
            value: categoryFilter,
            onChange: (v) =>
              setCategoryFilter(v as 'All' | MonitoringAlert['category']),
            options: [
              { value: 'All', label: 'All Categories' },
              { value: 'Transaction Integrity', label: 'Transaction Integrity' },
              { value: 'API & Integrations', label: 'API & Integrations' },
              { value: 'Database Health', label: 'Database Health' },
              { value: 'Security', label: 'Security' },
              { value: 'Queue', label: 'Queue' },
            ],
          },
          {
            id: 'status',
            label: 'Filter by alert status',
            value: statusFilter,
            onChange: (v) => setStatusFilter(v as 'All' | MonitoringAlert['status']),
            options: [
              { value: 'All', label: 'All Statuses' },
              { value: 'Open', label: 'Open' },
              { value: 'Acknowledged', label: 'Acknowledged' },
              { value: 'Resolved', label: 'Resolved' },
            ],
          },
        ]}
        onReset={resetFilters}
      />

      <MonitoringTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.id}
        onRowClick={setSelected}
        onResetFilters={resetFilters}
      />

      <DetailDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title ?? 'Sample Alert Detail'}
        subtitle={selected ? `${selected.id} · ${selected.category}` : undefined}
        footer={
          <BackendRequiredActionButton label="Acknowledge / Dispatch Live Alert" />
        }
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={selected.severity} />
              <AlertStatusBadge status={selected.status} />
              <span className="font-mono text-[#64748B]">{selected.detectionTime}</span>
            </div>

            <p className="text-sm text-[#172033] dark:text-slate-200 leading-relaxed">
              {selected.summary}
            </p>

            <div className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 p-4 space-y-2.5 bg-[#F5F7FB] dark:bg-slate-900/50">
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Related Service</span>
                <span className="font-semibold text-right">{selected.relatedService}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Affected Reference</span>
                <span className="font-mono font-semibold text-right">
                  {selected.affectedReference}
                </span>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-[#172033] dark:text-white mb-1">
                Recommended Verification Step
              </h4>
              <p className="text-[#64748B] dark:text-slate-300 leading-relaxed">
                {selected.recommendedCheck}
              </p>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
};
