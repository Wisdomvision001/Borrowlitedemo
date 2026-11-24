import React from 'react';
import {
  AlertSeverityLevel,
  HealthStatus,
  IncidentStatus,
  InvestigationStatus,
  SeverityLevel,
} from '../types/monitoring';

export const HealthStatusBadge: React.FC<{ status: HealthStatus }> = ({ status }) => {
  const styles: Record<HealthStatus, string> = {
    Healthy: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/25 dark:text-emerald-400',
    Degraded: 'bg-[#F59E0B]/10 text-[#B45309] border-[#F59E0B]/30 dark:text-amber-300',
    Down: 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/25 dark:text-red-400',
    Maintenance: 'bg-[#2563EB]/10 text-[#2563EB] border-[#2563EB]/25 dark:text-blue-400',
  };

  const dotColors: Record<HealthStatus, string> = {
    Healthy: 'bg-[#16A34A]',
    Degraded: 'bg-[#F59E0B]',
    Down: 'bg-[#DC2626]',
    Maintenance: 'bg-[#2563EB]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap ${styles[status]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotColors[status]}`} />
      <span>{status} (Sample)</span>
    </span>
  );
};

export const SeverityBadge: React.FC<{ severity: SeverityLevel | AlertSeverityLevel }> = ({
  severity,
}) => {
  const styles: Record<SeverityLevel | AlertSeverityLevel, string> = {
    Critical: 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/30 dark:text-red-400',
    High: 'bg-orange-500/10 text-orange-700 border-orange-500/30 dark:text-orange-300',
    Warning: 'bg-[#F59E0B]/10 text-[#B45309] border-[#F59E0B]/30 dark:text-amber-300',
    Medium: 'bg-[#F59E0B]/10 text-[#B45309] border-[#F59E0B]/30 dark:text-amber-300',
    Low: 'bg-[#0D9488]/10 text-[#0D9488] border-[#0D9488]/25 dark:text-teal-300',
    Informational: 'bg-[#2563EB]/10 text-[#2563EB] border-[#2563EB]/25 dark:text-blue-300',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-bold whitespace-nowrap ${styles[severity]}`}
    >
      {severity}
    </span>
  );
};

export const IncidentStatusBadge: React.FC<{ status: IncidentStatus }> = ({ status }) => {
  const styles: Record<IncidentStatus, string> = {
    New: 'bg-[#2563EB]/10 text-[#2563EB] border-[#2563EB]/25 dark:text-blue-300',
    Investigating: 'bg-[#F59E0B]/10 text-[#B45309] border-[#F59E0B]/30 dark:text-amber-300',
    Identified: 'bg-[#0D9488]/10 text-[#0D9488] border-[#0D9488]/25 dark:text-teal-300',
    Resolved: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/25 dark:text-emerald-400',
    Closed: 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
};

export const InvestigationStatusBadge: React.FC<{ status: InvestigationStatus }> = ({
  status,
}) => {
  const styles: Record<InvestigationStatus, string> = {
    New: 'bg-[#2563EB]/10 text-[#2563EB] border-[#2563EB]/25 dark:text-blue-300',
    Reviewing: 'bg-[#F59E0B]/10 text-[#B45309] border-[#F59E0B]/30 dark:text-amber-300',
    Escalated: 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/25 dark:text-red-400',
    Resolved: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/25 dark:text-emerald-400',
    Dismissed: 'bg-slate-100 text-slate-600 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
};

export const AlertStatusBadge: React.FC<{
  status: 'Open' | 'Acknowledged' | 'Resolved';
}> = ({ status }) => {
  const styles = {
    Open: 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/25 dark:text-red-400',
    Acknowledged: 'bg-[#F59E0B]/10 text-[#B45309] border-[#F59E0B]/30 dark:text-amber-300',
    Resolved: 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/25 dark:text-emerald-400',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap ${styles[status]}`}
    >
      {status}
    </span>
  );
};
