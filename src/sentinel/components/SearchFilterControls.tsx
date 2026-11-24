import React from 'react';
import { RotateCcw, Search } from 'lucide-react';

export const SearchInput: React.FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
}> = ({
  value,
  onChange,
  placeholder = 'Search references, accounts, or messages...',
  ariaLabel = 'Search monitoring records',
}) => (
  <div className="relative flex-1 min-w-[200px]">
    <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-[#091224] text-xs font-medium text-[#172033] dark:text-slate-100 placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
    />
  </div>
);

export interface FilterSelectOption {
  value: string;
  label: string;
}

export interface FilterControl {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterSelectOption[];
}

export const FilterBar: React.FC<{
  searchValue?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  filters: FilterControl[];
  onReset?: () => void;
  rightSlot?: React.ReactNode;
}> = ({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  filters,
  onReset,
  rightSlot,
}) => (
  <div className="bg-white dark:bg-[#0D1830] rounded-xl border border-[#E2E8F0] dark:border-slate-800 p-3.5 flex flex-col lg:flex-row lg:items-center gap-3">
    {onSearchChange !== undefined && searchValue !== undefined && (
      <SearchInput
        value={searchValue}
        onChange={onSearchChange}
        placeholder={searchPlaceholder}
      />
    )}
    <div className="flex flex-wrap items-center gap-2">
      {filters.map((filter) => (
        <select
          key={filter.id}
          aria-label={filter.label}
          value={filter.value}
          onChange={(e) => filter.onChange(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-[#091224] text-xs font-semibold text-[#172033] dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
        >
          {filter.options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ))}
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-slate-700 text-xs font-semibold text-[#64748B] hover:text-[#172033] dark:hover:text-white hover:bg-[#F5F7FB] dark:hover:bg-slate-800 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      )}
      {rightSlot}
    </div>
  </div>
);
