import React from 'react';
import { AlertTriangle, Database } from 'lucide-react';
import { monitoringService } from '../services/monitoringService';

interface DemoModeIndicatorProps {
  compact?: boolean;
}

export const DemoModeIndicator: React.FC<DemoModeIndicatorProps> = ({
  compact = false,
}) => {
  return (
    <div
      role="status"
      className={`rounded-xl border border-amber-300/80 dark:border-amber-500/40 bg-amber-50/95 dark:bg-amber-950/35 ${
        compact ? 'px-3.5 py-2' : 'px-4 py-3'
      } flex flex-col sm:flex-row sm:items-center justify-between gap-2`}
    >
      <div className="flex items-start sm:items-center gap-2.5">
        <AlertTriangle className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5 sm:mt-0" />
        <div className="text-xs">
          <span className="font-bold tracking-wide text-amber-950 dark:text-amber-200">
            DEMO DATA — NOT CONNECTED TO LIVE SYSTEM
          </span>
          {!compact && (
            <span className="block sm:inline sm:ml-2 text-amber-900/80 dark:text-amber-200/80">
              Displaying deterministic sample metrics. No production database, payment gateway, or live enforcement is active.
            </span>
          )}
        </div>
      </div>
      <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-amber-900/85 dark:text-amber-300 shrink-0">
        <Database className="w-3.5 h-3.5 shrink-0" />
        <span>{monitoringService.providerName}</span>
      </div>
    </div>
  );
};
