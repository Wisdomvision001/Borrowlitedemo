import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Download,
  ReceiptText,
  Search,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../data/mockData';
import { TransactionCategory, TransactionStatus } from '../../types';
import { CategoryIcon } from '../CategoryIcon';

const CATEGORY_FILTERS: { id: 'all' | TransactionCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'airtime', label: 'Airtime' },
  { id: 'data', label: 'Data' },
  { id: 'electricity', label: 'Electricity' },
  { id: 'cable', label: 'Cable TV' },
  { id: 'borrow', label: 'Borrowing' },
  { id: 'repayment', label: 'Repayments' },
  { id: 'funding', label: 'Funding' },
];

type DateRangeFilter = 'all' | '7d' | '30d' | 'month';
type SortField = 'date' | 'amount';
type SortDir = 'asc' | 'desc';

export const TransactionsView: React.FC = () => {
  const { transactions, setSelectedReceipt, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | TransactionCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | TransactionStatus>('all');
  const [dateRange, setDateRange] = useState<DateRangeFilter>('all');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const totals = useMemo(() => {
    const spent = transactions
      .filter((t) => t.type === 'debit' && t.status !== 'Failed')
      .reduce((s, t) => s + t.amount, 0);
    const funded = transactions
      .filter((t) => t.category === 'funding')
      .reduce((s, t) => s + t.amount, 0);
    return { spent, funded, count: transactions.length };
  }, [transactions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = new Date();
    const nowMs = now.getTime();
    const startOfMonthMs = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    const matched = transactions.filter((tx) => {
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && tx.status !== statusFilter) return false;

      if (dateRange !== 'all') {
        const txMs = tx.timestampMs || Date.parse(tx.date.split(' · ')[0]) || 0;
        if (dateRange === '7d' && nowMs - txMs > 7 * 86400000) return false;
        if (dateRange === '30d' && nowMs - txMs > 30 * 86400000) return false;
        if (dateRange === 'month' && txMs < startOfMonthMs) return false;
      }

      if (!q) return true;
      return (
        tx.title.toLowerCase().includes(q) ||
        tx.reference.toLowerCase().includes(q) ||
        tx.recipient.toLowerCase().includes(q) ||
        tx.provider.toLowerCase().includes(q) ||
        (tx.note && tx.note.toLowerCase().includes(q))
      );
    });

    return [...matched].sort((a, b) => {
      const valA =
        sortField === 'date'
          ? a.timestampMs || Date.parse(a.date.split(' · ')[0]) || 0
          : a.amount;
      const valB =
        sortField === 'date'
          ? b.timestampMs || Date.parse(b.date.split(' · ')[0]) || 0
          : b.amount;
      return sortDir === 'asc' ? valA - valB : valB - valA;
    });
  }, [transactions, categoryFilter, statusFilter, dateRange, search, sortField, sortDir]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const handleExportCSV = () => {
    if (filtered.length === 0) {
      showToast('No transactions match the current filter to export.', 'warning');
      return;
    }

    const headers = [
      'Reference',
      'Title',
      'Category',
      'Provider',
      'Recipient',
      'Type',
      'Amount (NGN)',
      'Status',
      'Date',
      'Meter Token',
      'Note',
    ];

    const escapeCell = (val: string | number | undefined) => {
      let s = String(val ?? '');
      if (/^[=+\-@\t\r]/.test(s)) {
        s = `'${s}`;
      }
      return `"${s.replace(/"/g, '""')}"`;
    };

    const rows = filtered.map((tx) =>
      [
        tx.reference,
        tx.title,
        tx.category,
        tx.provider,
        tx.recipient,
        tx.type,
        tx.amount.toFixed(2),
        tx.status,
        tx.date,
        tx.token ?? '',
        tx.note ?? '',
      ]
        .map(escapeCell)
        .join(',')
    );

    // UTF-8 BOM + CRLF ensures clean opening in Excel, Google Sheets, and Numbers
    const csvContent = `\uFEFF${[headers.map(escapeCell).join(','), ...rows].join('\r\n')}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `borrowlite-statement-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    showToast(`Exported ${filtered.length} transaction(s) to CSV.`, 'success');
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="w-3.5 h-3.5 opacity-60" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-[#0E5BEA] dark:text-blue-400" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-[#0E5BEA] dark:text-blue-400" />
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-[28px] text-[var(--text-primary)]">
            Transactions
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            Complete account ledger across wallet funding, airtime, data, utility bills, and borrowing.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCSV}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-blue-300 dark:hover:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold text-[var(--text-primary)] shadow-sm dark:shadow-none transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-[#0E5BEA] dark:text-blue-400" />
          <span>Export CSV Statement ({filtered.length})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-card)] shadow-[0_6px_20px_rgba(11,29,72,0.05)] dark:shadow-none">
          <p className="text-xs font-medium text-[var(--text-muted)]">Total Outflow & Repayments</p>
          <p className="font-display font-extrabold text-2xl text-[var(--text-primary)] mt-1 tabular-nums">
            {formatNaira(totals.spent)}
          </p>
        </div>
        <div className="bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-card)] shadow-[0_6px_20px_rgba(11,29,72,0.05)] dark:shadow-none">
          <p className="text-xs font-medium text-[var(--text-muted)]">Total Wallet Deposits</p>
          <p className="font-display font-extrabold text-2xl text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
            {formatNaira(totals.funded)}
          </p>
        </div>
        <div className="bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-card)] shadow-[0_6px_20px_rgba(11,29,72,0.05)] dark:shadow-none">
          <p className="text-xs font-medium text-[var(--text-muted)]">Recorded Transactions</p>
          <p className="font-display font-extrabold text-2xl text-[#0E5BEA] dark:text-blue-400 mt-1 tabular-nums">
            {totals.count}
          </p>
        </div>
      </div>

      <div className="bg-[var(--bg-surface)] rounded-2xl p-5 sm:p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none space-y-5">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[var(--bg-surface-muted)] rounded-xl">
            {CATEGORY_FILTERS.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  categoryFilter === cat.id
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | TransactionStatus)}
                className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Statuses</option>
                <option value="Successful">Successful</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>

              <select
                aria-label="Filter by date range"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value as DateRangeFilter)}
                className="px-3 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Time</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="month">This Month</option>
              </select>

              <span className="text-xs text-[var(--text-muted)] tabular-nums">
                Showing {filtered.length} of {transactions.length}
              </span>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reference, phone, meter..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <ReceiptText className="w-8 h-8 text-[var(--text-muted)] opacity-50 mx-auto" />
            <p className="font-display font-semibold text-sm text-[var(--text-primary)]">
              No matching transactions
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Try clearing your search query or adjusting the status, category, or date range filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[11.5px] font-semibold text-[var(--text-muted)]">
                  <th className="py-3 pr-4">Service</th>
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4">Account / Recipient</th>
                  <th className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => toggleSort('date')}
                      className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors"
                    >
                      <span>Date</span>
                      {renderSortIcon('date')}
                    </button>
                  </th>
                  <th className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleSort('amount')}
                      className="inline-flex items-center justify-end gap-1 ml-auto hover:text-[var(--text-primary)] transition-colors"
                    >
                      <span>Amount</span>
                      {renderSortIcon('amount')}
                    </button>
                  </th>
                  <th className="py-3 pl-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] text-[13px]">
                {filtered.map((tx) => (
                  <tr
                    key={tx.id}
                    onClick={() => setSelectedReceipt(tx)}
                    className="hover:bg-[var(--bg-surface-subtle)] cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 pr-4">
                      <div className="flex items-center gap-3">
                        <CategoryIcon category={tx.category} size="sm" />
                        <div className="min-w-0">
                          <p className="font-semibold text-[var(--text-primary)] whitespace-nowrap">
                            {tx.title}
                          </p>
                          <p className="text-xs text-[var(--text-muted)] truncate max-w-[200px]">
                            {tx.provider}
                            {tx.token ? ` · Token: ${tx.token}` : ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {tx.reference}
                    </td>
                    <td className="py-3.5 px-4 text-[var(--text-secondary)] tabular-nums whitespace-nowrap">
                      {tx.recipient}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[var(--text-muted)] tabular-nums whitespace-nowrap">
                      {tx.date}
                    </td>
                    <td className="py-3.5 px-4 text-right font-display font-bold text-[var(--text-primary)] tabular-nums whitespace-nowrap">
                      {tx.type === 'credit' ? '+ ' : '- '}
                      {formatNaira(tx.amount)}
                    </td>
                    <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                      <span
                        className={`text-xs font-semibold ${
                          tx.status === 'Successful'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : tx.status === 'Pending'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {tx.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
