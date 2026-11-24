import React, { useMemo, useState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { IncidentStatusBadge, SeverityBadge } from '../components/Badges';
import { BackendRequiredActionButton, DetailDrawer } from '../components/DetailDrawer';
import { MetricCard } from '../components/MetricCard';
import { MonitoringDistributionChart } from '../components/MonitoringChart';
import { MonitoringColumn, MonitoringTable } from '../components/MonitoringTable';
import { FilterBar } from '../components/SearchFilterControls';
import { ErrorState, LoadingState } from '../components/StateViews';
import { monitoringService, useMonitoringQuery } from '../services/monitoringService';
import { Incident, IncidentStatus, SeverityLevel } from '../types/monitoring';

export const IncidentsPage: React.FC = () => {
  const { data, loading, error, reload } = useMonitoringQuery(() =>
    monitoringService.getIncidents()
  );

  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | SeverityLevel>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | IncidentStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | Incident['category']>('All');
  const [selected, setSelected] = useState<Incident | null>(null);

  const incidents = data ?? [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return incidents.filter((inc) => {
      if (severityFilter !== 'All' && inc.severity !== severityFilter) return false;
      if (statusFilter !== 'All' && inc.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && inc.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        inc.incidentId.toLowerCase().includes(q) ||
        inc.title.toLowerCase().includes(q) ||
        inc.affectedService.toLowerCase().includes(q) ||
        inc.relatedReferences.some((r) => r.toLowerCase().includes(q))
      );
    });
  }, [incidents, search, severityFilter, statusFilter, categoryFilter]);

  if (loading) return <LoadingState label="Loading demonstration incident records..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const resetFilters = () => {
    setSearch('');
    setSeverityFilter('All');
    setStatusFilter('All');
    setCategoryFilter('All');
  };

  const severityChartData = [
    {
      label: 'Critical',
      count: incidents.filter((i) => i.severity === 'Critical').length,
      color: '#DC2626',
    },
    {
      label: 'High',
      count: incidents.filter((i) => i.severity === 'High').length,
      color: '#EA580C',
    },
    {
      label: 'Medium',
      count: incidents.filter((i) => i.severity === 'Medium').length,
      color: '#F59E0B',
    },
    {
      label: 'Low',
      count: incidents.filter((i) => i.severity === 'Low').length,
      color: '#0D9488',
    },
  ];

  const columns: MonitoringColumn<Incident>[] = [
    {
      key: 'idTitle',
      header: 'Incident ID & Title (Sample)',
      render: (r) => (
        <div>
          <p className="font-mono text-xs font-bold text-[#2563EB] dark:text-blue-400">
            {r.incidentId}
          </p>
          <p className="font-semibold text-[#172033] dark:text-white">{r.title}</p>
        </div>
      ),
    },
    {
      key: 'service',
      header: 'Category / Service',
      render: (r) => (
        <div>
          <p className="text-xs font-medium text-[#172033] dark:text-slate-200">
            {r.category}
          </p>
          <p className="text-[11px] text-[#64748B] dark:text-slate-400">
            {r.affectedService}
          </p>
        </div>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (r) => <SeverityBadge severity={r.severity} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <IncidentStatusBadge status={r.status} />,
    },
    {
      key: 'records',
      header: 'Affected Records',
      align: 'right',
      render: (r) => (
        <span className="font-mono font-bold tabular-nums">{r.affectedRecordsCount}</span>
      ),
    },
    {
      key: 'owner',
      header: 'Assigned Admin',
      render: (r) => (
        <span className="text-xs text-[#64748B] dark:text-slate-300 whitespace-nowrap">
          {r.assignedAdmin}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-[#172033] dark:text-white">
          Incidents & Investigation Records
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-0.5">
          Sample operational, integrity, and security incidents tracked with affected services, investigation notes, and resolution boundaries.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <MetricCard
            label="Sample Incidents"
            value={incidents.length}
            caption="Across integrity, reliability & security"
            tone="blue"
            icon={<LockKeyhole className="w-4 h-4 text-[#2563EB]" />}
          />
          <MetricCard
            label="Active / Open Samples"
            value={incidents.filter((i) => i.status !== 'Resolved' && i.status !== 'Closed').length}
            caption="New, Investigating, or Identified"
            tone="warning"
          />
          <MetricCard
            label="Critical Severity"
            value={incidents.filter((i) => i.severity === 'Critical').length}
            caption="Ledger & refund integrity priority"
            tone="danger"
          />
          <MetricCard
            label="Resolved Samples"
            value={incidents.filter((i) => i.status === 'Resolved' || i.status === 'Closed').length}
            caption="Closed sample timelines"
            tone="success"
          />
        </div>

        <div className="lg:col-span-7">
          <MonitoringDistributionChart
            title="Sample Incident Severity Distribution"
            subtitle="Count of demonstration incidents grouped by assigned severity"
            data={severityChartData}
          />
        </div>
      </div>

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search incident ID, title, service, or ref..."
        filters={[
          {
            id: 'severity',
            label: 'Filter by severity',
            value: severityFilter,
            onChange: (v) => setSeverityFilter(v as 'All' | SeverityLevel),
            options: [
              { value: 'All', label: 'All Severities' },
              { value: 'Critical', label: 'Critical' },
              { value: 'High', label: 'High' },
              { value: 'Medium', label: 'Medium' },
              { value: 'Low', label: 'Low' },
            ],
          },
          {
            id: 'status',
            label: 'Filter by incident status',
            value: statusFilter,
            onChange: (v) => setStatusFilter(v as 'All' | IncidentStatus),
            options: [
              { value: 'All', label: 'All Statuses' },
              { value: 'New', label: 'New' },
              { value: 'Investigating', label: 'Investigating' },
              { value: 'Identified', label: 'Identified' },
              { value: 'Resolved', label: 'Resolved' },
              { value: 'Closed', label: 'Closed' },
            ],
          },
          {
            id: 'category',
            label: 'Filter by category',
            value: categoryFilter,
            onChange: (v) => setCategoryFilter(v as 'All' | Incident['category']),
            options: [
              { value: 'All', label: 'All Categories' },
              { value: 'Transaction Integrity', label: 'Transaction Integrity' },
              { value: 'Application Reliability', label: 'Application Reliability' },
              { value: 'Security Observation', label: 'Security Observation' },
              { value: 'Database & Queue', label: 'Database & Queue' },
            ],
          },
        ]}
        onReset={resetFilters}
      />

      <MonitoringTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.incidentId}
        onRowClick={setSelected}
        onResetFilters={resetFilters}
      />

      <DetailDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title ?? 'Sample Incident Detail'}
        subtitle={
          selected ? `${selected.incidentId} · ${selected.category}` : undefined
        }
        footer={<BackendRequiredActionButton label="Update Production Incident Status" />}
      >
        {selected && (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={selected.severity} />
              <IncidentStatusBadge status={selected.status} />
            </div>

            <p className="text-sm text-[#172033] dark:text-slate-200 leading-relaxed">
              {selected.description}
            </p>

            <div className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 p-4 space-y-2.5 bg-[#F5F7FB] dark:bg-slate-900/50">
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Affected Service</span>
                <span className="font-semibold text-right">{selected.affectedService}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">First Detected</span>
                <span className="font-mono">{selected.firstDetected}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Last Detected</span>
                <span className="font-mono">{selected.lastDetected}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Affected Records (Sample)</span>
                <span className="font-mono font-bold">{selected.affectedRecordsCount}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Assigned Admin</span>
                <span className="font-semibold">{selected.assignedAdmin}</span>
              </div>
              <div>
                <span className="text-[#64748B] block mb-1">Related References</span>
                <div className="flex flex-wrap gap-1.5">
                  {selected.relatedReferences.map((ref) => (
                    <span
                      key={ref}
                      className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 font-mono text-[11px]"
                    >
                      {ref}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-[#172033] dark:text-white mb-2">
                Investigation Notes (Sample)
              </h4>
              <ul className="space-y-2">
                {selected.investigationNotes.map((note, idx) => (
                  <li
                    key={idx}
                    className="p-2.5 rounded-lg border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900/40 text-[#172033] dark:text-slate-200 leading-relaxed"
                  >
                    {note}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-[#172033] dark:text-white mb-1">
                Resolution & Integration Note
              </h4>
              <p className="text-[#64748B] dark:text-slate-300 leading-relaxed">
                {selected.resolutionInfo}
              </p>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
};
