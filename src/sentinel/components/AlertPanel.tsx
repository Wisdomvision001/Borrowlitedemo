import React from 'react';
import { BellRing, ChevronRight } from 'lucide-react';
import { MonitoringAlert } from '../types/monitoring';
import { AlertStatusBadge, SeverityBadge } from './Badges';

interface AlertPanelProps {
  title?: string;
  alerts: MonitoringAlert[];
  onSelectAlert?: (alert: MonitoringAlert) => void;
  onViewAll?: () => void;
}

export const AlertPanel: React.FC<AlertPanelProps> = ({
  title = 'Recent Monitoring Alerts (Sample)',
  alerts,
  onSelectAlert,
  onViewAll,
}) => (
  <div className="bg-white dark:bg-[#0D1830] rounded-xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
    <div className="px-5 py-3.5 border-b border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <BellRing className="w-4 h-4 text-[#2563EB]" />
        <h3 className="font-display font-bold text-sm text-[#172033] dark:text-white">
          {title}
        </h3>
      </div>
      {onViewAll && (
        <button
          type="button"
          onClick={onViewAll}
          className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline inline-flex items-center gap-0.5"
        >
          <span>Alerts Centre</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>

    <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
      {alerts.map((alert) => (
        <button
          key={alert.id}
          type="button"
          onClick={onSelectAlert ? () => onSelectAlert(alert) : undefined}
          className="w-full text-left px-5 py-3.5 hover:bg-[#EFF6FF]/60 dark:hover:bg-slate-800/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2"
        >
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={alert.severity} />
              <span className="text-xs font-semibold text-[#172033] dark:text-white truncate">
                {alert.title}
              </span>
            </div>
            <p className="text-xs text-[#64748B] dark:text-slate-400 line-clamp-1">
              {alert.relatedService} · Ref: <span className="font-mono">{alert.affectedReference}</span>
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <AlertStatusBadge status={alert.status} />
            <span className="text-[11px] font-mono text-[#64748B] dark:text-slate-400">
              {alert.detectionTime.split(' ')[1] ?? alert.detectionTime}
            </span>
          </div>
        </button>
      ))}
    </div>
  </div>
);
