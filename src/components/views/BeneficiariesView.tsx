import React, { useState } from 'react';
import { ArrowRight, Pencil, Plus, Smartphone, Trash2, Tv, UserCheck, X, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Beneficiary, BeneficiaryType } from '../../types';

export const BeneficiariesView: React.FC = () => {
  const { beneficiaries, addBeneficiary, updateBeneficiary, deleteBeneficiary, navigate } = useApp();
  const [filter, setFilter] = useState<'all' | BeneficiaryType>('all');
  const [showAdd, setShowAdd] = useState(false);

  const [label, setLabel] = useState('');
  const [type, setType] = useState<BeneficiaryType>('phone');
  const [provider, setProvider] = useState('mtn');
  const [accountNumber, setAccountNumber] = useState('');

  const [editing, setEditing] = useState<Beneficiary | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editProvider, setEditProvider] = useState('');
  const [editAccountNumber, setEditAccountNumber] = useState('');
  const [editMeterType, setEditMeterType] = useState<'Prepaid' | 'Postpaid'>('Prepaid');

  const filtered = beneficiaries.filter((b) => filter === 'all' || b.type === filter);

  const openEditModal = (ben: Beneficiary) => {
    setEditing(ben);
    setEditLabel(ben.label);
    setEditProvider(ben.provider);
    setEditAccountNumber(ben.accountNumber);
    setEditMeterType(ben.meterType ?? 'Prepaid');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editLabel.trim() || !editAccountNumber.trim()) return;
    updateBeneficiary(editing.id, {
      label: editLabel.trim(),
      provider: editProvider,
      accountNumber: editAccountNumber.trim(),
      meterType: editing.type === 'electricity' ? editMeterType : undefined,
    });
    setEditing(null);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !accountNumber.trim()) return;
    addBeneficiary({
      label: label.trim(),
      type,
      provider,
      accountNumber: accountNumber.trim(),
      meterType: type === 'electricity' ? 'Prepaid' : undefined,
    });
    setLabel('');
    setAccountNumber('');
    setShowAdd(false);
  };

  const handleQuickPay = (ben: Beneficiary) => {
    const route =
      ben.type === 'phone'
        ? 'airtime'
        : ben.type === 'electricity'
        ? 'electricity'
        : 'cable';
    navigate(route, {
      provider: ben.provider,
      accountNumber: ben.accountNumber,
      meterType: ben.meterType,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-[28px] text-[var(--text-primary)]">
            Beneficiaries
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            Save frequently used phone lines, prepaid meters, and smartcard decoders for one-click payment.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white text-xs font-bold shadow-sm transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add Beneficiary</span>
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="bg-[var(--bg-surface)] rounded-2xl p-6 border border-blue-200 dark:border-blue-500/40 shadow-sm space-y-4"
        >
          <h2 className="font-display font-bold text-base text-[var(--text-primary)]">
            New Beneficiary Account
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Account Type
              </label>
              <select
                value={type}
                onChange={(e) => {
                  const next = e.target.value as BeneficiaryType;
                  setType(next);
                  setProvider(
                    next === 'phone' ? 'mtn' : next === 'electricity' ? 'ikedc' : 'dstv'
                  );
                }}
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)]"
              >
                <option value="phone">Phone Number</option>
                <option value="electricity">Electricity Meter</option>
                <option value="cable">Cable TV Decoder</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Provider
              </label>
              <select
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)]"
              >
                {type === 'phone' && (
                  <>
                    <option value="mtn">MTN</option>
                    <option value="airtel">Airtel</option>
                    <option value="glo">Glo</option>
                    <option value="9mobile">9mobile</option>
                  </>
                )}
                {type === 'electricity' && (
                  <>
                    <option value="ikedc">IKEDC (Ikeja)</option>
                    <option value="ekedc">EKEDC (Eko)</option>
                    <option value="aedc">AEDC (Abuja)</option>
                    <option value="ibedc">IBEDC (Ibadan)</option>
                  </>
                )}
                {type === 'cable' && (
                  <>
                    <option value="dstv">DStv</option>
                    <option value="gotv">GOtv</option>
                    <option value="startimes">StarTimes</option>
                  </>
                )}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Nickname
              </label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Home Meter"
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)]"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Account / Number
              </label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="Number or Meter ID"
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] font-mono"
                required
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 rounded-full border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#0E5BEA] text-white text-xs font-bold hover:bg-[#0B4BC7]"
            >
              Save Beneficiary
            </button>
          </div>
        </form>
      )}

      <div className="inline-flex items-center gap-1 p-1 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl shadow-sm dark:shadow-none">
        {(
          [
            { id: 'all', label: 'All Saved' },
            { id: 'phone', label: 'Phone Lines' },
            { id: 'electricity', label: 'Meters' },
            { id: 'cable', label: 'Cable TV' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filter === t.id
                ? 'bg-[#0E5BEA] text-white'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[var(--bg-surface)] rounded-2xl p-10 text-center border border-[var(--border-card)]">
          <UserCheck className="w-8 h-8 text-[var(--text-muted)] opacity-50 mx-auto mb-2" />
          <p className="font-display font-semibold text-sm text-[var(--text-primary)]">
            No beneficiaries saved in this category
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Add a beneficiary above or save one during checkout.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((ben) => {
            const Icon =
              ben.type === 'phone'
                ? Smartphone
                : ben.type === 'electricity'
                ? Zap
                : Tv;
            return (
              <div
                key={ben.id}
                className="bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-card)] shadow-[0_6px_20px_rgba(11,29,72,0.05)] dark:shadow-none flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm text-[var(--text-primary)] truncate">
                        {ben.label}
                      </p>
                      <p className="text-xs font-semibold text-[#0E5BEA] dark:text-blue-400 uppercase mt-0.5">
                        {ben.provider}
                        {ben.meterType ? ` · ${ben.meterType}` : ''}
                      </p>
                      <p className="font-mono text-xs text-[var(--text-secondary)] mt-1 tabular-nums">
                        {ben.accountNumber}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditModal(ben)}
                      aria-label={`Edit ${ben.label}`}
                      className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[#0E5BEA] dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBeneficiary(ben.id)}
                      aria-label={`Delete ${ben.label}`}
                      className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleQuickPay(ben)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-full bg-[var(--bg-surface-muted)] hover:bg-[#0E5BEA] text-[var(--text-primary)] hover:text-white text-xs font-bold transition-colors"
                >
                  <span>Quick Pay</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#041239]/60 backdrop-blur-[2px]">
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md bg-[var(--bg-surface)] rounded-2xl shadow-2xl border border-[var(--border-subtle)] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[var(--text-primary)]">
                Edit Beneficiary
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Nickname
              </label>
              <input
                type="text"
                value={editLabel}
                onChange={(e) => setEditLabel(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Provider
              </label>
              <select
                value={editProvider}
                onChange={(e) => setEditProvider(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)]"
              >
                {editing.type === 'phone' && (
                  <>
                    <option value="mtn">MTN</option>
                    <option value="airtel">Airtel</option>
                    <option value="glo">Glo</option>
                    <option value="9mobile">9mobile</option>
                  </>
                )}
                {editing.type === 'electricity' && (
                  <>
                    <option value="ikedc">IKEDC (Ikeja)</option>
                    <option value="ekedc">EKEDC (Eko)</option>
                    <option value="aedc">AEDC (Abuja)</option>
                    <option value="ibedc">IBEDC (Ibadan)</option>
                  </>
                )}
                {editing.type === 'cable' && (
                  <>
                    <option value="dstv">DStv</option>
                    <option value="gotv">GOtv</option>
                    <option value="startimes">StarTimes</option>
                  </>
                )}
              </select>
            </div>

            {editing.type === 'electricity' && (
              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Meter Type
                </label>
                <select
                  value={editMeterType}
                  onChange={(e) => setEditMeterType(e.target.value as 'Prepaid' | 'Postpaid')}
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)]"
                >
                  <option value="Prepaid">Prepaid</option>
                  <option value="Postpaid">Postpaid</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Account / Number
              </label>
              <input
                type="text"
                value={editAccountNumber}
                onChange={(e) => setEditAccountNumber(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] font-mono text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="flex-1 py-2.5 px-4 rounded-full border border-[var(--border-subtle)] text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 px-4 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white text-xs font-bold"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
