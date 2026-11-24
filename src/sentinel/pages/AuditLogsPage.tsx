import React, { useMemo, useState } from 'react';
import { FileSearch } from 'lucide-react';
import { DetailDrawer } from '../components/DetailDrawer';
import { EventTimeline } from '../components/EventTimeline';
import { MetricCard } from '../components/MetricCard';
import { MonitoringColumn, MonitoringTable } from '../components/MonitoringTable';
import { FilterBar } from '../components/SearchFilterControls';
import { ErrorState, LoadingState } from '../components/StateViews';
import { monitoringService, useMonitoringQuery } from '../services/monitoringService';
import { AuditEvent, AuditEventCategory } from '../types/monitoring';

export const AuditLogsPage: React.FC = () => {
  const { data, loading, error, reload } = useMonitoringQuery(() =>
    monitoringService.getAuditEvents()
  );

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | AuditEventCategory>('All');
  const [outcomeFilter, setOutcomeFilter] = useState<'All' | AuditEvent['outcome']>('All');
  const [selected, setSelected] = useState<AuditEvent | null>(null);

  const events = data ?? [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((e) => {
      if (categoryFilter !== 'All' && e.eventCategory !== categoryFilter) return false;
      if (outcomeFilter !== 'All' && e.outcome !== outcomeFilter) return false;
      if (!q) return true;
      return (
        e.actor.toLowerCase().includes(q) ||
        e.action.toLowerCase().includes(q) ||
        e.affectedResource.toLowerCase().includes(q) ||
        e.sourceIp.toLowerCase().includes(q) ||
        e.details.toLowerCase().includes(q)
      );
    });
  }, [events, search, categoryFilter, outcomeFilter]);

  if (loading) return <LoadingState label="Loading demonstration audit trail..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('All');
    setOutcomeFilter('All');
  };

  const outcomeStyles: Record<AuditEvent['outcome'], string> = {
    Recorded: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/25 dark:text-emerald-400',
    Denied: 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/25 dark:text-red-400',
    'Pending Review':
      'bg-[#F59E0B]/10 text-[#B45309] border-[#F59E0B]/30 dark:text-amber-300',
  };

  const columns: MonitoringColumn<AuditEvent>[] = [
    {
      key: 'actor',
      header: 'Actor / Role',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-white">{r.actor}</p>
          <p className="text-[11px] text-[#64748B]">{r.actorRole}</p>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action & Affected Resource',
      render: (r) => (
        <div>
          <p className="font-medium text-[#172033] dark:text-slate-100">{r.action}</p>
          <p className="font-mono text-[11px] text-[#64748B]">{r.affectedResource}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (r) => (
        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-[#172033] dark:text-slate-200 whitespace-nowrap">
          {r.eventCategory}
        </span>
      ),
    },
    {
      key: 'outcome',
      header: 'Outcome',
      render: (r) => (
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap ${outcomeStyles[r.outcome]}`}
        >
          {r.outcome}
        </span>
      ),
    },
    {
      key: 'timestamp',
      header: 'Timestamp',
      render: (r) => (
        <span className="font-mono text-[11px] text-[#64748B] whitespace-nowrap">
          {r.timestamp}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-[#172033] dark:text-white">
          Audit Logs (Demonstration Trail)
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-0.5">
          Immutable-style sample audit log covering administrative actions, auth events, permissions, config drafts, transactions, security events, and incidents.
        </p>
      </div>

      <div className="rounded-xl border border-[#2563EB]/25 bg-[#EFF6FF] dark:bg-blue-950/30 p-4 flex items-start gap-3">
        <FileSearch className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
        <p className="text-xs text-[#102A56] dark:text-blue-200 leading-relaxed">
          <strong className="font-bold">Sanitized Audit Policy:</strong>{' '}
          Audit trails record actor references, actions, timestamps, and outcomes only. Passwords, transaction PINs, API secrets, and bearer tokens are strictly excluded.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          label="Sample Audit Entries"
          value={events.length}
          caption="Covering all 7 audit categories"
          tone="blue"
        />
        <MetricCard
          label="Denied Access Events"
          value={events.filter((e) => e.outcome === 'Denied').length}
          caption="Rejected unauthorized probes"
          tone="danger"
        />
        <MetricCard
          label="Pending Policy Reviews"
          value={events.filter((e) => e.outcome === 'Pending Review').length}
          caption="Awaiting dual-control approval"
          tone="warning"
        />
      </div>

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search actor, action, resource, or IP..."
        filters={[
          {
            id: 'category',
            label: 'Filter by audit category',
            value: categoryFilter,
            onChange: (v) => setCategoryFilter(v as 'All' | AuditEventCategory),
            options: [
              { value: 'All', label: 'All Audit Categories' },
              { value: 'Administrative Action', label: 'Administrative Action' },
              { value: 'Authentication Event', label: 'Authentication Event' },
              { value: 'Permission Change', label: 'Permission Change' },
              { value: 'Configuration Change', label: 'Configuration Change' },
              { value: 'Transaction Event', label: 'Transaction Event' },
              { value: 'Security Event', label: 'Security Event' },
              { value: 'Incident Activity', label: 'Incident Activity' },
            ],
          },
          {
            id: 'outcome',
            label: 'Filter by outcome',
            value: outcomeFilter,
            onChange: (v) => setOutcomeFilter(v as 'All' | AuditEvent['outcome']),
            options: [
              { value: 'All', label: 'All Outcomes' },
              { value: 'Recorded', label: 'Recorded' },
              { value: 'Denied', label: 'Denied' },
              { value: 'Pending Review', label: 'Pending Review' },
            ],
          },
        ]}
        onReset={resetFilters}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8">
          <MonitoringTable
            columns={columns}
            rows={filtered}
            rowKey={(r) => r.id}
            onRowClick={setSelected}
            onResetFilters={resetFilters}
          />
        </div>
        <div className="xl:col-span-4">
          <EventTimeline
            title="Recent Audit Sequence (Sample)"
            entries={filtered.slice(0, 6).map((e) => ({
              id: e.id,
              title: `${e.eventCategory}: ${e.action}`,
              subtitle: `${e.actor} (${e.outcome})`,
              timestamp: e.timestamp,
            }))}
          />
        </div>
      </div>

      <DetailDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.eventCategory ?? 'Audit Event Detail'}
        subtitle={selected ? `${selected.id} · ${selected.timestamp}` : undefined}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 p-4 space-y-2.5 bg-[#F5F7FB] dark:bg-slate-900/50">
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Actor</span>
                <span className="font-semibold text-right">
                  {selected.actor} ({selected.actorRole})
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Action</span>
                <span className="font-semibold text-right">{selected.action}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Affected Resource</span>
                <span className="font-mono font-semibold text-right">
                  {selected.affectedResource}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Outcome</span>
                <span className="font-semibold">{selected.outcome}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Source IP (Sample)</span>
                <span className="font-mono font-semibold">{selected.sourceIp}</span>
              </div>
            </div>
            <div>
              <h4 className="font-bold text-[#172033] dark:text-white mb-1">
                Sanitized Detail Note
              </h4>
              <p className="text-[#64748B] dark:text-slate-300 leading-relaxed">
                {selected.details}
              </p>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
};
