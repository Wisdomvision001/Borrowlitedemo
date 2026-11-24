import React, { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import { formatNaira } from '../../data/mockData';
import { InvestigationStatusBadge, SeverityBadge } from '../components/Badges';
import { BackendRequiredActionButton, DetailDrawer } from '../components/DetailDrawer';
import { MetricCard } from '../components/MetricCard';
import { MonitoringColumn, MonitoringTable } from '../components/MonitoringTable';
import { FilterBar } from '../components/SearchFilterControls';
import { ErrorState, LoadingState } from '../components/StateViews';
import { monitoringService, useMonitoringQuery } from '../services/monitoringService';
import {
  SeverityLevel,
  TransactionAnomaly,
  TransactionIssueType,
} from '../types/monitoring';

export const TransactionMonitoringPage: React.FC = () => {
  const { data, loading, error, reload } = useMonitoringQuery(() =>
    monitoringService.getTransactionAnomalies()
  );

  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | SeverityLevel>('All');
  const [issueFilter, setIssueFilter] = useState<'All' | TransactionIssueType>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | TransactionAnomaly['transactionStatus']>('All');
  const [dateFilter, setDateFilter] = useState<'All' | TransactionAnomaly['dateBucket']>('All');
  const [selected, setSelected] = useState<TransactionAnomaly | null>(null);

  const anomalies = data ?? [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return anomalies.filter((item) => {
      if (severityFilter !== 'All' && item.severity !== severityFilter) return false;
      if (issueFilter !== 'All' && item.detectedIssue !== issueFilter) return false;
      if (statusFilter !== 'All' && item.transactionStatus !== statusFilter) return false;
      if (dateFilter !== 'All' && item.dateBucket !== dateFilter) return false;
      if (!q) return true;
      return (
        item.transactionReference.toLowerCase().includes(q) ||
        item.customerReference.toLowerCase().includes(q) ||
        item.idempotencyKey.toLowerCase().includes(q) ||
        item.detectedIssue.toLowerCase().includes(q)
      );
    });
  }, [anomalies, search, severityFilter, issueFilter, statusFilter, dateFilter]);

  if (loading) return <LoadingState label="Loading example transaction anomalies..." />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const resetFilters = () => {
    setSearch('');
    setSeverityFilter('All');
    setIssueFilter('All');
    setStatusFilter('All');
    setDateFilter('All');
  };

  const columns: MonitoringColumn<TransactionAnomaly>[] = [
    {
      key: 'ref',
      header: 'Transaction / Customer',
      render: (r) => (
        <div>
          <p className="font-mono font-bold text-[#172033] dark:text-white">
            {r.transactionReference}
          </p>
          <p className="text-[11px] text-[#64748B] dark:text-slate-400">
            {r.customerReference} · {r.transactionType}
          </p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (r) => (
        <span className="font-display font-bold tabular-nums text-[#172033] dark:text-white">
          {formatNaira(r.amountNgn)}
        </span>
      ),
    },
    {
      key: 'issue',
      header: 'Detected Issue (Example)',
      render: (r) => (
        <span className="text-xs font-medium text-[#172033] dark:text-slate-200">
          {r.detectedIssue}
        </span>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (r) => <SeverityBadge severity={r.severity} />,
    },
    {
      key: 'txStatus',
      header: 'Tx Status',
      render: (r) => (
        <span className="text-xs font-semibold text-[#64748B] dark:text-slate-300">
          {r.transactionStatus}
        </span>
      ),
    },
    {
      key: 'detectedAt',
      header: 'Detection Time',
      render: (r) => (
        <span className="font-mono text-[11px] text-[#64748B] dark:text-slate-400 whitespace-nowrap">
          {r.detectedAt}
        </span>
      ),
    },
    {
      key: 'invStatus',
      header: 'Investigation',
      render: (r) => <InvestigationStatusBadge status={r.investigationStatus} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-[#172033] dark:text-white">
          Transaction Monitoring & Integrity
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-0.5">
          Demonstration ledger integrity anomalies designed to surface discrepancies prior to customer complaints.
        </p>
      </div>

      {/* Operational Integrity Principle Notice */}
      <div className="rounded-xl border border-[#2563EB]/25 bg-[#EFF6FF] dark:bg-blue-950/30 p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
        <div className="text-xs text-[#102A56] dark:text-blue-200 leading-relaxed">
          <strong className="font-bold">Reconciliation & Duplicate Detection Rule:</strong>{' '}
          Matching transaction amounts alone is never sufficient to confirm duplicates. Production backend verification requires correlating{' '}
          <span className="font-mono">transactionReference</span>, gateway settlement IDs,{' '}
          <span className="font-mono">idempotencyKey</span>, and immutable ledger postings. Automatic refunds or wallet adjustments are intentionally disabled.
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          label="Example Integrity Anomalies"
          value={anomalies.length}
          caption="Covering all 8 integrity failure patterns"
          tone="blue"
        />
        <MetricCard
          label="Critical Sample Cases"
          value={anomalies.filter((a) => a.severity === 'Critical').length}
          caption="Missing credit, duplicate refund, ledger drift"
          tone="danger"
        />
        <MetricCard
          label="Unbalanced Ledger Samples"
          value={anomalies.filter((a) => !a.ledgerBalanced).length}
          caption="Pending manual ledger verification"
          tone="warning"
        />
      </div>

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search tx ref, customer ref, or idempotency key..."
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
            id: 'issue',
            label: 'Filter by issue type',
            value: issueFilter,
            onChange: (v) => setIssueFilter(v as 'All' | TransactionIssueType),
            options: [
              { value: 'All', label: 'All Issue Types' },
              {
                value: 'Payment successful but wallet not credited',
                label: 'Payment successful but wallet not credited',
              },
              {
                value: 'Wallet debited but requested service not completed',
                label: 'Wallet debited, service incomplete',
              },
              {
                value: 'Duplicate transaction processing',
                label: 'Duplicate transaction processing',
              },
              { value: 'Duplicate refund', label: 'Duplicate refund' },
              {
                value: 'Transaction stuck in pending state',
                label: 'Stuck in pending state',
              },
              {
                value: 'Payment gateway response inconsistent with internal transaction state',
                label: 'Gateway vs internal state mismatch',
              },
              {
                value: 'Ledger balance inconsistency',
                label: 'Ledger balance inconsistency',
              },
              {
                value: 'Repeated provider failure',
                label: 'Repeated provider failure',
              },
            ],
          },
          {
            id: 'status',
            label: 'Filter by transaction status',
            value: statusFilter,
            onChange: (v) =>
              setStatusFilter(v as 'All' | TransactionAnomaly['transactionStatus']),
            options: [
              { value: 'All', label: 'All Tx Statuses' },
              { value: 'Successful', label: 'Successful' },
              { value: 'Pending', label: 'Pending' },
              { value: 'Failed', label: 'Failed' },
              { value: 'Reversed', label: 'Reversed' },
            ],
          },
          {
            id: 'date',
            label: 'Filter by date bucket',
            value: dateFilter,
            onChange: (v) => setDateFilter(v as 'All' | TransactionAnomaly['dateBucket']),
            options: [
              { value: 'All', label: 'All Dates' },
              { value: 'Today', label: 'Today' },
              { value: 'Last 7 Days', label: 'Last 7 Days' },
              { value: 'Last 30 Days', label: 'Last 30 Days' },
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
        title={selected?.detectedIssue ?? 'Transaction Anomaly'}
        subtitle={selected ? `${selected.transactionReference} · ${selected.customerReference}` : undefined}
        footer={
          <div className="flex flex-wrap gap-2">
            <BackendRequiredActionButton label="Issue Manual Refund / Ledger Adjustment" />
          </div>
        }
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={selected.severity} />
              <InvestigationStatusBadge status={selected.investigationStatus} />
            </div>
            <div className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 p-4 space-y-2.5 bg-[#F5F7FB] dark:bg-slate-900/50">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Idempotency Key</span>
                <span className="font-mono font-semibold">{selected.idempotencyKey}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Amount</span>
                <span className="font-bold tabular-nums">{formatNaira(selected.amountNgn)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Internal Tx Status</span>
                <span className="font-semibold">{selected.transactionStatus}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Gateway Response (Sample)</span>
                <span className="font-semibold text-right">{selected.gatewayStatus}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">Ledger Balanced</span>
                <span className="font-bold">{selected.ledgerBalanced ? 'Yes' : 'Discrepancy Detected'}</span>
              </div>
            </div>
            <div>
              <h4 className="font-bold text-[#172033] dark:text-white mb-1">
                Analyst Investigation Guidance
              </h4>
              <p className="text-[#64748B] dark:text-slate-300 leading-relaxed">
                {selected.investigationGuidance}
              </p>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
};
