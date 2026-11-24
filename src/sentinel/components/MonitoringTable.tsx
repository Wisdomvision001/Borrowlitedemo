import React from 'react';
import { EmptyState } from './StateViews';

export interface MonitoringColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => React.ReactNode;
}

interface MonitoringTableProps<T> {
  columns: MonitoringColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  onResetFilters?: () => void;
}

export function MonitoringTable<T>({
  columns,
  rows,
  rowKey,
  onRowClick,
  emptyTitle = 'No matching sample records',
  emptyDescription = 'Adjust your search query or filters to inspect other demonstration entries.',
  onResetFilters,
}: MonitoringTableProps<T>) {
  if (rows.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        onReset={onResetFilters}
      />
    );
  }

  return (
    <div className="bg-white dark:bg-[#0D1830] rounded-xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E2E8F0] dark:border-slate-800 bg-[#F5F7FB] dark:bg-slate-900/60 text-[11px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`py-3 px-4 whitespace-nowrap ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800 text-xs sm:text-[13px]">
            {rows.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`transition-colors ${
                  onRowClick
                    ? 'cursor-pointer hover:bg-[#EFF6FF]/65 dark:hover:bg-slate-800/60'
                    : 'hover:bg-[#F5F7FB]/70 dark:hover:bg-slate-800/30'
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`py-3 px-4 align-middle ${
                      col.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
