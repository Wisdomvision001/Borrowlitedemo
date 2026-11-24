import React, { useMemo, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { SeverityBadge } from '../components/Badges';
import { BackendRequiredActionButton, DetailDrawer } from '../components/DetailDrawer';
import { MetricCard } from '../components/MetricCard';
import { MonitoringDistributionChart } from '../components/MonitoringChart';
import { MonitoringColumn, MonitoringTable } from '../components/MonitoringTable';
import { FilterBar } from '../components/SearchFilterControls';
import { ErrorState, LoadingState } from '../components/StateViews';
import { monitoringService, useMonitoringQuery } from '../services/monitoringService';
import { SecurityEvent, SeverityLevel } from '../types/monitoring';

export const SecurityOverviewPage: React.FC = () => {
  const { data, loading, error, reload } = useMonitoringQuery(() =>
    monitoringService.getSecurityEvents()
  );

  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | SeverityLevel>('All');
  const [classFilter, setClassFilter] = useState<'All' | SecurityEvent['classification']>('All');
  const [selected, setSelected] = useState<SecurityEvent | null>(null);

  const events = data ?? [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((e) => {
      if (severityFilter !== 'All' && e.severity !== severityFilter) return false;
      if (classFilter !== 'All' && e.classification !== classFilter) return false;
      if (!q) return true;
      return (
        e.category.toLowerCase().includes(q) ||
        e.title.toLowerCase().includes(q) ||
        e.sourceIp.toLowerCase().includes(q) ||
        e.targetResource.toLowerCase().includes(q)
      );
    });
  }, [events, search, severityFilter, classFilter]);

  if (loading) return <LoadingState label="Loading demonstration security observations..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const resetFilters = () => {
    setSearch('');
    setSeverityFilter('All');
    setClassFilter('All');
  };

  const columns: MonitoringColumn<SecurityEvent>[] = [
    {
      key: 'category',
      header: 'Category & Observation',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-white">{r.category}</p>
          <p className="text-[11px] text-[#64748B] dark:text-slate-400">{r.title}</p>
        </div>
      ),
    },
    {
      key: 'classification',
      header: 'Signal Classification',
      render: (r) => (
        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-[#172033] dark:text-slate-200 whitespace-nowrap">
          {r.classification}
        </span>
      ),
    },
    {
      key: 'source',
      header: 'Source IP (Sample) / Target',
      render: (r) => (
        <div>
          <p className="font-mono text-xs">{r.sourceIp}</p>
          <p className="text-[11px] text-[#64748B]">{r.targetResource}</p>
        </div>
      ),
    },
    {
      key: 'count',
      header: 'Observed Count',
      align: 'right',
      render: (r) => <span className="font-mono font-bold tabular-nums">{r.observedCount}</span>,
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (r) => <SeverityBadge severity={r.severity} />,
    },
  ];

  const chartData = [
    {
      label: 'Observed Event',
      count: events.filter((e) => e.classification === 'Observed Event').length,
      color: '#2563EB',
    },
    {
      label: 'Heuristic Indicator',
      count: events.filter((e) => e.classification === 'Heuristic Indicator').length,
      color: '#F59E0B',
    },
    {
      label: 'Unverified Pattern',
      count: events.filter((e) => e.classification === 'Unverified Pattern').length,
      color: '#DC2626',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-[#172033] dark:text-white">
          Security Overview (Demonstration Telemetry)
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-0.5">
          Observed security patterns and heuristic indicators across authentication, API abuse, privilege probes, and injection attempts.
        </p>
      </div>

      <div className="rounded-xl border border-amber-300/70 dark:border-amber-500/35 bg-amber-50/70 dark:bg-amber-950/20 p-4 flex items-start gap-3">
        <ShieldAlert className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
        <p className="text-xs text-[#172033] dark:text-amber-100 leading-relaxed">
          <strong className="font-bold">Observed Event vs Confirmed Attack:</strong>{' '}
          A suspicious event or heuristic indicator is not automatically proof of a successful account takeover or platform compromise. Every row below represents a sample observation requiring analyst verification.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <MetricCard
            label="Security Categories Covered"
            value={events.length}
            caption="Brute-force, stuffing, API abuse, SQLi/XSS, admin activity"
            tone="blue"
          />
          <MetricCard
            label="Critical / High Observations"
            value={events.filter((e) => e.severity === 'Critical' || e.severity === 'High').length}
            caption="Unverified / heuristic priority patterns"
            tone="danger"
          />
          <MetricCard
            label="Confirmed Breaches"
            value="0 (Unverified)"
            caption="Observations require investigation"
            tone="teal"
          />
          <MetricCard
            label="Live WAF / Blocking"
            value="Disabled"
            caption="Available after backend integration"
            tone="warning"
          />
        </div>
        <div className="lg:col-span-7">
          <MonitoringDistributionChart
            title="Signal Classification Breakdown (Sample)"
            subtitle="Separating raw observed events from heuristic and unverified attack patterns"
            data={chartData}
          />
        </div>
      </div>

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search category, source IP, or target resource..."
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
            id: 'classification',
            label: 'Filter by classification',
            value: classFilter,
            onChange: (v) => setClassFilter(v as 'All' | SecurityEvent['classification']),
            options: [
              { value: 'All', label: 'All Classifications' },
              { value: 'Observed Event', label: 'Observed Event' },
              { value: 'Heuristic Indicator', label: 'Heuristic Indicator' },
              { value: 'Unverified Pattern', label: 'Unverified Pattern' },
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
        title={selected?.category ?? 'Security Observation'}
        subtitle={selected ? `${selected.id} · ${selected.classification}` : undefined}
        footer={<BackendRequiredActionButton label="Apply IP Block / Throttle Rule" />}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-2">
              <SeverityBadge severity={selected.severity} />
              <span className="font-mono text-[#64748B]">{selected.detectedAt}</span>
            </div>
            <p className="text-sm text-[#172033] dark:text-slate-200 leading-relaxed">
              {selected.summary}
            </p>
            <div className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 p-4 space-y-2 bg-[#F5F7FB] dark:bg-slate-900/50">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Fictional Source IP</span>
                <span className="font-mono font-semibold">{selected.sourceIp}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Target Resource</span>
                <span className="font-mono font-semibold">{selected.targetResource}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Observed Count</span>
                <span className="font-mono font-bold">{selected.observedCount}</span>
              </div>
            </div>
            <div>
              <h4 className="font-bold text-[#172033] dark:text-white mb-1">
                Classification Note
              </h4>
              <p className="text-[#64748B] dark:text-slate-300 leading-relaxed">
                {selected.evidenceNotes}
              </p>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
};
