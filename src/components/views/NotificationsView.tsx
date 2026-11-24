import React, { useState } from 'react';
import { Bell, CheckCheck, Handshake, ReceiptText, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const NotificationsView: React.FC = () => {
  const {
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    navigate,
  } = useApp();

  const [tab, setTab] = useState<'all' | 'unread'>('all');
  const visible = notifications.filter((n) => (tab === 'unread' ? !n.read : true));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-[28px] text-[var(--text-primary)]">
            Notifications
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            Alerts for transactions, credit due dates, and account updates.
          </p>
        </div>
        {unreadNotificationCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-blue-300 dark:hover:border-blue-500 text-xs font-semibold text-[#0E5BEA] dark:text-blue-400 shadow-sm dark:shadow-none transition-colors whitespace-nowrap"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      <div className="inline-flex items-center gap-1 p-1 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl shadow-sm dark:shadow-none">
        <button
          type="button"
          onClick={() => setTab('all')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            tab === 'all' ? 'bg-[#0E5BEA] text-white' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('unread')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            tab === 'unread' ? 'bg-[#0E5BEA] text-white' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          Unread ({unreadNotificationCount})
        </button>
      </div>

      <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none divide-y divide-[var(--border-subtle)]">
        {visible.length === 0 ? (
          <div className="p-12 text-center">
            <Bell className="w-8 h-8 text-[var(--text-muted)] opacity-50 mx-auto mb-2" />
            <p className="font-display font-semibold text-sm text-[var(--text-primary)]">
              You’re all caught up
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">No unread notifications remaining.</p>
          </div>
        ) : (
          visible.map((item) => {
            const Icon =
              item.category === 'borrowing'
                ? Handshake
                : item.category === 'transaction'
                ? ReceiptText
                : ShieldCheck;
            return (
              <div
                key={item.id}
                className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  !item.read ? 'bg-blue-50/40 dark:bg-blue-500/10' : ''
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      !item.read
                        ? 'bg-[#0E5BEA] text-white'
                        : 'bg-[var(--bg-surface-muted)] text-[var(--text-muted)]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-display font-bold text-sm text-[var(--text-primary)]">
                        {item.title}
                      </p>
                      {!item.read && (
                        <span className="text-[11px] font-semibold text-[#0E5BEA] dark:text-blue-400">New</span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">{item.message}</p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-1.5">{item.timestamp}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(item.id)}
                      className="px-3 py-1.5 rounded-full border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]"
                    >
                      Mark Read
                    </button>
                  )}
                  {item.targetRoute && (
                    <button
                      type="button"
                      onClick={() => {
                        markNotificationRead(item.id);
                        navigate(item.targetRoute!);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-500/15 hover:bg-blue-100 dark:hover:bg-blue-500/25 text-xs font-semibold text-[#0E5BEA] dark:text-blue-400"
                    >
                      Open
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
