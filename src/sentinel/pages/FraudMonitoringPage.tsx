import React, { useMemo, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { InvestigationStatusBadge, SeverityBadge } from '../components/Badges';
import { BackendRequiredActionButton, DetailDrawer } from '../components/DetailDrawer';
import { MetricCard } from '../components/MetricCard';
import { MonitoringColumn, MonitoringTable } from '../components/MonitoringTable';
import { FilterBar } from '../components/SearchFilterControls';
import { ErrorState, LoadingState } from '../components/StateViews';
import { monitoringService, useMonitoringQuery } from '../services/monitoringService';
import {
  FraudAlert,
  FraudIndicatorType,
  InvestigationStatus,
  SeverityLevel,
} from '../types/monitoring';

export const FraudMonitoringPage: React.FC = () => {
  const { data, loading, error, reload } = useMonitoringQuery(() =>
    monitoringService.getFraudAlerts()
  );

  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<'All' | SeverityLevel>('All');
  const [indicatorFilter, setIndicatorFilter] = useState<'All' | FraudIndicatorType>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | InvestigationStatus>('All');
  const [selected, setSelected] = useState<FraudAlert | null>(null);

  const alerts = data ?? [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return alerts.filter((item) => {
      if (riskFilter !== 'All' && item.riskLevel !== riskFilter) return false;
      if (indicatorFilter !== 'All' && item.indicatorType !== indicatorFilter) return false;
      if (statusFilter !== 'All' && item.investigationStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        item.accountReference.toLowerCase().includes(q) ||
        item.indicatorType.toLowerCase().includes(q) ||
        item.rationale.toLowerCase().includes(q) ||
        item.relatedTransactionRefs.some((ref) => ref.toLowerCase().includes(q))
      );
    });
  }, [alerts, search, riskFilter, indicatorFilter, statusFilter]);

  if (loading) {
    return <LoadingState label="Loading demonstration fraud heuristic indicators..." />;
  }
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const resetFilters = () => {
    setSearch('');
    setRiskFilter('All');
    setIndicatorFilter('All');
    setStatusFilter('All');
  };

  const avgScore =
    alerts.length > 0
      ? Math.round(alerts.reduce((sum, a) => sum + a.heuristicScore, 0) / alerts.length)
      : 0;

  const columns: MonitoringColumn<FraudAlert>[] = [
    {
      key: 'indicator',
      header: 'Fraud Indicator (Sample)',
      render: (r) => (
        <div>
          <p className="font-semibold text-[#172033] dark:text-white">{r.indicatorType}</p>
          <p className="font-mono text-[11px] text-[#64748B]">{r.accountReference}</p>
        </div>
      ),
    },
    {
      key: 'refs',
      header: 'Related Tx Refs',
      render: (r) => (
        <span className="font-mono text-[11px] text-[#64748B] dark:text-slate-300">
          {r.relatedTransactionRefs.join(', ')}
        </span>
      ),
    },
    {
      key: 'score',
      header: 'Heuristic Score',
      align: 'right',
      render: (r) => (
        <span className="font-mono font-bold tabular-nums text-[#172033] dark:text-white">
          {r.heuristicScore} / 100
        </span>
      ),
    },
    {
      key: 'risk',
      header: 'Risk Level',
      render: (r) => <SeverityBadge severity={r.riskLevel} />,
    },
    {
      key: 'status',
      header: 'Investigation',
      render: (r) => <InvestigationStatusBadge status={r.investigationStatus} />,
    },
    {
      key: 'time',
      header: 'Detected At',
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
          Fraud Monitoring & Risk Indicators
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-0.5">
          Demonstration behavioural and velocity heuristics surfaced for manual review prior to any account restriction.
        </p>
      </div>

      <div className="rounded-xl border border-amber-300/70 dark:border-amber-500/35 bg-amber-50/70 dark:bg-amber-950/20 p-4 flex items-start gap-3">
        <ShieldAlert className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
        <p className="text-xs text-[#172033] dark:text-amber-100 leading-relaxed">
          <strong className="font-bold">Unusual Activity Is Not Confirmed Fraud:</strong>{' '}
          Repeated purchases or bursts of activity can result from legitimate customer retries or poor mobile connectivity. Sentinel displays heuristic indicators for investigation only and does not automatically freeze customer accounts.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Sample Fraud Indicators"
          value={alerts.length}
          caption="Covering 7 behavioural patterns"
          tone="blue"
        />
        <MetricCard
          label="Escalated / Critical-High"
          value={alerts.filter((a) => a.riskLevel === 'Critical' || a.riskLevel === 'High').length}
          caption="Priority analyst queue"
          tone="danger"
        />
        <MetricCard
          label="Mean Heuristic Score"
          value={`${avgScore} / 100`}
          caption="Sample rule confidence score"
          tone="warning"
        />
        <MetricCard
          label="Confirmed Fraud Cases"
          value="0 (Pending)"
          caption="Manual analyst confirmation required"
          tone="teal"
        />
      </div>

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search account ref, tx ref, or indicator..."
        filters={[
          {
            id: 'risk',
            label: 'Filter by risk level',
            value: riskFilter,
            onChange: (v) => setRiskFilter(v as 'All' | SeverityLevel),
            options: [
              { value: 'All', label: 'All Risk Levels' },
              { value: 'Critical', label: 'Critical' },
              { value: 'High', label: 'High' },
              { value: 'Medium', label: 'Medium' },
              { value: 'Low', label: 'Low' },
            ],
          },
          {
            id: 'indicator',
            label: 'Filter by indicator type',
            value: indicatorFilter,
            onChange: (v) => setIndicatorFilter(v as 'All' | FraudIndicatorType),
            options: [
              { value: 'All', label: 'All Indicator Types' },
              { value: 'Unusual Transaction Frequency', label: 'Unusual Transaction Frequency' },
              { value: 'Repeated Transactions', label: 'Repeated Transactions' },
              { value: 'Unusual Account Activity', label: 'Unusual Account Activity' },
              { value: 'Suspicious Account Behaviour', label: 'Suspicious Account Behaviour' },
              { value: 'Repeated Payment Attempts', label: 'Repeated Payment Attempts' },
              { value: 'Unusual Refund Pattern', label: 'Unusual Refund Pattern' },
              { value: 'Potential Account Compromise', label: 'Potential Account Compromise' },
            ],
          },
          {
            id: 'status',
            label: 'Filter by investigation status',
            value: statusFilter,
            onChange: (v) => setStatusFilter(v as 'All' | InvestigationStatus),
            options: [
              { value: 'All', label: 'All Investigation Statuses' },
              { value: 'New', label: 'New' },
              { value: 'Reviewing', label: 'Reviewing' },
              { value: 'Escalated', label: 'Escalated' },
              { value: 'Resolved', label: 'Resolved' },
              { value: 'Dismissed', label: 'Dismissed' },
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
        title={selected?.indicatorType ?? 'Fraud Indicator Detail'}
        subtitle={selected ? `${selected.id} · ${selected.accountReference}` : undefined}
        footer={<BackendRequiredActionButton label="Restrict Account / Escalate" />}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={selected.riskLevel} />
              <InvestigationStatusBadge status={selected.investigationStatus} />
              <span className="font-mono text-[#64748B]">{selected.detectionTime}</span>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 p-4 space-y-2.5 bg-[#F5F7FB] dark:bg-slate-900/50">
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Account Reference</span>
                <span className="font-mono font-semibold">{selected.accountReference}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Heuristic Risk Score</span>
                <span className="font-mono font-bold">{selected.heuristicScore} / 100</span>
              </div>
              <div>
                <span className="text-[#64748B] block mb-1">Related Sample Transactions</span>
                <div className="flex flex-wrap gap-1.5">
                  {selected.relatedTransactionRefs.map((ref) => (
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
              <h4 className="font-bold text-[#172033] dark:text-white mb-1">
                Heuristic Rationale
              </h4>
              <p className="text-[#64748B] dark:text-slate-300 leading-relaxed">
                {selected.rationale}
              </p>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
};
