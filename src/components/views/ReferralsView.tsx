import React, { useState } from 'react';
import { Check, Copy, Gift, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatNaira } from '../../data/mockData';

export const ReferralsView: React.FC = () => {
  const { referrals, claimReferralBonus, userProfile } = useApp();
  const [copied, setCopied] = useState(false);

  const referralCode = `${userProfile.firstName.toUpperCase()}-BL2025`;
  const totalEarned = referrals
    .filter((r) => r.claimed)
    .reduce((sum, r) => sum + r.reward, 0);
  const claimableTotal = referrals
    .filter((r) => r.status === 'Completed' && !r.claimed)
    .reduce((sum, r) => sum + r.reward, 0);

  const handleCopy = () => {
    navigator.clipboard?.writeText(referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-[28px] text-[var(--text-primary)]">
          Referrals
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-0.5">
          Invite friends to BorrowLite and earn ₦500.00 wallet bonus on their first transaction.
        </p>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-[#061D59] via-[#0B2C80] to-[#1150D4] text-white p-6 sm:p-7 shadow-[0_12px_28px_rgba(6,29,89,0.2)] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-200">
            <Gift className="w-4 h-4" />
            <span>BorrowLite Rewards</span>
          </div>
          <h2 className="font-display font-extrabold text-2xl text-white">
            Share your code, earn ₦500 per friend
          </h2>
          <p className="text-sm text-blue-100/85">
            Your friends get instant access to airtime, data, electricity, and cable TV payments.
          </p>
        </div>

        <div className="bg-white/10 border border-white/20 rounded-2xl p-4 flex items-center justify-between gap-4 min-w-[260px]">
          <div>
            <p className="text-[11px] text-blue-200">Your Referral Code</p>
            <p className="font-mono font-bold text-lg tracking-wider text-white mt-0.5">
              {referralCode}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#0B1D48] text-xs font-bold hover:bg-blue-50 transition-colors whitespace-nowrap"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-card)] shadow-[0_6px_20px_rgba(11,29,72,0.05)] dark:shadow-none">
          <p className="text-xs font-medium text-[var(--text-muted)]">Invited Friends</p>
          <p className="font-display font-extrabold text-2xl text-[var(--text-primary)] mt-1 tabular-nums">
            {referrals.length}
          </p>
        </div>
        <div className="bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-card)] shadow-[0_6px_20px_rgba(11,29,72,0.05)] dark:shadow-none">
          <p className="text-xs font-medium text-[var(--text-muted)]">Total Claimed</p>
          <p className="font-display font-extrabold text-2xl text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">
            {formatNaira(totalEarned)}
          </p>
        </div>
        <div className="bg-[var(--bg-surface)] rounded-2xl p-5 border border-[var(--border-card)] shadow-[0_6px_20px_rgba(11,29,72,0.05)] dark:shadow-none">
          <p className="text-xs font-medium text-[var(--text-muted)]">Ready to Claim</p>
          <p className="font-display font-extrabold text-2xl text-[#0E5BEA] dark:text-blue-400 mt-1 tabular-nums">
            {formatNaira(claimableTotal)}
          </p>
        </div>
      </div>

      <div className="bg-[var(--bg-surface)] rounded-2xl p-6 border border-[var(--border-card)] shadow-[0_8px_24px_rgba(11,29,72,0.05)] dark:shadow-none">
        <h2 className="font-display font-bold text-base text-[var(--text-primary)] mb-4">
          Invited Friends
        </h2>
        <div className="divide-y divide-[var(--border-subtle)]">
          {referrals.map((ref) => (
            <div
              key={ref.id}
              className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-[var(--text-primary)]">{ref.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Joined {ref.joinedDate} · {ref.status}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <span className="font-display font-bold text-sm text-[var(--text-primary)] tabular-nums">
                  {formatNaira(ref.reward)}
                </span>
                {ref.status === 'Completed' && !ref.claimed ? (
                  <button
                    type="button"
                    onClick={() => claimReferralBonus(ref.id)}
                    className="px-4 py-1.5 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white text-xs font-bold transition-colors"
                  >
                    Claim to Wallet
                  </button>
                ) : ref.claimed ? (
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Claimed</span>
                ) : (
                  <span className="text-xs font-medium text-amber-600 dark:text-amber-400">Awaiting 1st Tx</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
