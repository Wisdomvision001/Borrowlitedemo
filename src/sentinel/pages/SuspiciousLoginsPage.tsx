import React, { useMemo, useState } from 'react';
import { KeyRound, ShieldAlert } from 'lucide-react';
import { SeverityBadge } from '../components/Badges';
import { BackendRequiredActionButton, DetailDrawer } from '../components/DetailDrawer';
import { MetricCard } from '../components/MetricCard';
import { MonitoringColumn, MonitoringTable } from '../components/MonitoringTable';
import { FilterBar } from '../components/SearchFilterControls';
import { ErrorState, LoadingState } from '../components/StateViews';
import { monitoringService, useMonitoringQuery } from '../services/monitoringService';
import { SeverityLevel, SuspiciousLogin } from '../types/monitoring';

export const SuspiciousLoginsPage: React.FC = () => {
  const { data, loading, error, reload } = useMonitoringQuery(() =>
    monitoringService.getSuspiciousLogins()
  );

  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<'All' | SeverityLevel>('All');
  const [originFilter, setOriginFilter] = useState<
    'All' | SuspiciousLogin['eventOrigin']
  >('All');
  const [selected, setSelected] = useState<SuspiciousLogin | null>(null);

  const logins = data ?? [];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logins.filter((row) => {
      if (riskFilter !== 'All' && row.riskClassification !== riskFilter) return false;
      if (originFilter !== 'All' && row.eventOrigin !== originFilter) return false;
      if (!q) return true;
      return (
        row.accountReference.toLowerCase().includes(q) ||
        row.ipAddress.toLowerCase().includes(q) ||
        row.deviceBrowser.toLowerCase().includes(q) ||
        row.location.toLowerCase().includes(q) ||
        row.authOutcome.toLowerCase().includes(q)
      );
    });
  }, [logins, search, riskFilter, originFilter]);

  if (loading) {
    return <LoadingState label="Loading demonstration authentication telemetry..." />;
  }
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const resetFilters = () => {
    setSearch('');
    setRiskFilter('All');
    setOriginFilter('All');
  };

  const columns: MonitoringColumn<SuspiciousLogin>[] = [
    {
      key: 'account',
      header: 'Account Reference / Origin',
      render: (r) => (
        <div>
          <p className="font-mono font-semibold text-[#172033] dark:text-white">
            {r.accountReference}
          </p>
          <p className="text-[11px] text-[#64748B] dark:text-slate-400">
            {r.eventOrigin}
          </p>
        </div>
      ),
    },
    {
      key: 'ipLocation',
      header: 'IP & Sample Location',
      render: (r) => (
        <div>
          <p className="font-mono text-xs text-[#172033] dark:text-slate-200">
            {r.ipAddress}
          </p>
          <p className="text-[11px] text-[#64748B] dark:text-slate-400">
            {r.location}
          </p>
        </div>
      ),
    },
    {
      key: 'device',
      header: 'Device / Browser',
      render: (r) => (
        <span className="text-xs text-[#172033] dark:text-slate-200">
          {r.deviceBrowser}
        </span>
      ),
    },
    {
      key: 'outcome',
      header: 'Auth Outcome / Attempts',
      render: (r) => (
        <div>
          <p className="text-xs font-medium text-[#172033] dark:text-slate-200">
            {r.authOutcome}
          </p>
          <p className="text-[11px] font-mono text-[#64748B]">
            {r.repeatedAttempts} attempt{r.repeatedAttempts === 1 ? '' : 's'}
          </p>
        </div>
      ),
    },
    {
      key: 'risk',
      header: 'Risk',
      render: (r) => <SeverityBadge severity={r.riskClassification} />,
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
          Suspicious Logins & Authentication Telemetry
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 mt-0.5">
          Demonstration authentication stream separating normal customer password mistakes, platform auth faults, and automated brute-force patterns.
        </p>
      </div>

      <div className="rounded-xl border border-[#2563EB]/25 bg-[#EFF6FF] dark:bg-blue-950/30 p-4 flex items-start gap-3">
        <KeyRound className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
        <div className="text-xs text-[#102A56] dark:text-blue-200 leading-relaxed">
          <strong className="font-bold">Auth Fault Separation Rule:</strong>{' '}
          Sentinel explicitly separates{' '}
          <span className="font-semibold">User Credential Error</span> (e.g. incorrect customer password),{' '}
          <span className="font-semibold">System Auth Subsystem</span> (e.g. HTTP 500 token signer error), and{' '}
          <span className="font-semibold">Automated Pattern Indicator</span>. No passwords, PINs, or session tokens are ever exposed.
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          label="Sample Login Observations"
          value={logins.length}
          caption="Across customer & automated origins"
          tone="blue"
        />
        <MetricCard
          label="Automated Pattern Indicators"
          value={logins.filter((l) => l.eventOrigin === 'Automated Pattern Indicator').length}
          caption="Rate-limit / MFA challenge bursts"
          tone="danger"
        />
        <MetricCard
          label="System Auth Faults vs User Errors"
          value={`${logins.filter((l) => l.eventOrigin === 'System Auth Subsystem').length} / ${logins.filter((l) => l.eventOrigin === 'User Credential Error').length}`}
          caption="Auth service faults separated from typos"
          tone="teal"
        />
      </div>

      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search account ref, IP, device, or location..."
        filters={[
          {
            id: 'risk',
            label: 'Filter by risk classification',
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
            id: 'origin',
            label: 'Filter by event origin',
            value: originFilter,
            onChange: (v) =>
              setOriginFilter(v as 'All' | SuspiciousLogin['eventOrigin']),
            options: [
              { value: 'All', label: 'All Origins' },
              { value: 'User Credential Error', label: 'User Credential Error' },
              { value: 'System Auth Subsystem', label: 'System Auth Subsystem' },
              {
                value: 'Automated Pattern Indicator',
                label: 'Automated Pattern Indicator',
              },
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
        title={selected?.accountReference ?? 'Login Observation'}
        subtitle={selected ? `${selected.id} · ${selected.eventOrigin}` : undefined}
        footer={<BackendRequiredActionButton label="Revoke Active Sessions" />}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={selected.riskClassification} />
              <span className="font-mono text-[#64748B]">{selected.timestamp}</span>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] dark:border-slate-800 p-4 space-y-2.5 bg-[#F5F7FB] dark:bg-slate-900/50">
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Event Origin</span>
                <span className="font-semibold text-right">{selected.eventOrigin}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Authentication Outcome</span>
                <span className="font-semibold text-right">{selected.authOutcome}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Fictional Source IP</span>
                <span className="font-mono font-semibold">{selected.ipAddress}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Location (Sample GeoIP)</span>
                <span className="font-semibold">{selected.location}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Device / Browser</span>
                <span className="font-semibold text-right">{selected.deviceBrowser}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Repeated Attempts</span>
                <span className="font-mono font-bold">{selected.repeatedAttempts}</span>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-[#172033] dark:text-white mb-1">
                Analyst Note
              </h4>
              <p className="text-[#64748B] dark:text-slate-300 leading-relaxed">
                {selected.investigationNote}
              </p>
            </div>

            <div className="rounded-lg border border-amber-300/60 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-950/20 p-3 flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
              <p className="text-[11px] text-[#172033] dark:text-amber-100 leading-relaxed">
                Privacy boundary: passwords, transaction PINs, and raw session tokens are never stored, logged, or displayed in Sentinel.
              </p>
            </div>
          </div>
        )}
      </DetailDrawer>
    </div>
  );
};
