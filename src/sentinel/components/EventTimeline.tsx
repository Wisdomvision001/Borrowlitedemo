import React from 'react';
import { Clock } from 'lucide-react';

export interface TimelineEntry {
  id: string;
  title: string;
  subtitle: string;
  timestamp: string;
  badge?: React.ReactNode;
}

export const EventTimeline: React.FC<{
  title?: string;
  entries: TimelineEntry[];
}> = ({ title = 'Recent Operational Activity (Sample)', entries }) => (
  <div className="bg-white dark:bg-[#0D1830] rounded-xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
    <div className="px-5 py-3.5 border-b border-[#E2E8F0] dark:border-slate-800 flex items-center gap-2">
      <Clock className="w-4 h-4 text-[#2563EB]" />
      <h3 className="font-display font-bold text-sm text-[#172033] dark:text-white">
        {title}
      </h3>
    </div>
    <div className="p-5 space-y-4">
      {entries.map((entry, idx) => (
        <div key={entry.id} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB] mt-1 shrink-0" />
            {idx < entries.length - 1 && (
              <span className="w-px flex-1 bg-[#E2E8F0] dark:bg-slate-800 mt-1" />
            )}
          </div>
          <div className="flex-1 min-w-0 pb-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#172033] dark:text-white">
                {entry.title}
              </p>
              {entry.badge}
            </div>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mt-0.5">
              {entry.subtitle}
            </p>
            <p className="text-[11px] font-mono text-[#64748B] dark:text-slate-500 mt-1">
              {entry.timestamp}
            </p>
          </div>
        </div>
      ))}
    </div>
  </div>
);
