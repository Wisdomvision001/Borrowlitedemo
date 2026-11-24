import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, MessageSquare, Send, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const FAQS = [
  {
    q: 'How does BorrowLite Airtime & Data Credit work?',
    a: 'Eligible accounts start with an instant ₦5,000 starter credit limit (and can unlock up to ₦100,000 across higher tiers). Borrowed airtime or data is delivered immediately and due within 14 days with a transparent 5% service fee.',
  },
  {
    q: 'When do I get my Electricity Prepaid Token?',
    a: 'Prepaid meter tokens are generated immediately after payment confirmation and stored in your Transactions ledger so you can retrieve them anytime.',
  },
  {
    q: 'Can I make partial repayments on active borrowings?',
    a: 'Yes! Visit Repayments from the sidebar to pay any portion of your balance or settle in full from your wallet.',
  },
];

export const SupportModal: React.FC = () => {
  const { isSupportModalOpen, setSupportModalOpen, userProfile } = useApp();
  const [subject, setSubject] = useState('Airtime / Bill Payment Inquiry');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isSupportModalOpen) return null;

  const handleClose = () => {
    setSubmitted(false);
    setMessage('');
    setSupportModalOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#041239]/60 backdrop-blur-[2px]">
      <div className="w-full max-w-lg bg-[var(--bg-surface)] rounded-2xl shadow-2xl border border-[var(--border-subtle)] overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400 flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-[var(--text-primary)]">
                BorrowLite Support
              </h2>
              <p className="text-xs text-[var(--text-muted)]">Quick answers & ticket assistance</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close support modal"
            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <div>
            <h3 className="text-xs font-semibold text-[var(--text-muted)] mb-2.5 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Frequently Asked Questions</span>
            </h3>
            <div className="space-y-2.5">
              {FAQS.map((faq) => (
                <div
                  key={faq.q}
                  className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]"
                >
                  <p className="text-[13px] font-semibold text-[var(--text-primary)]">{faq.q}</p>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>

          {submitted ? (
            <div className="p-5 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-emerald-400 mx-auto mb-2" />
              <p className="font-display font-semibold text-sm text-[var(--text-primary)]">
                Support Request Logged
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                We’ve queued your inquiry for {userProfile.email}. Average response time is under 15 minutes.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-4 px-5 py-2 rounded-full bg-[#0E5BEA] text-white text-xs font-semibold hover:bg-[#0B4BC7]"
              >
                Back to App
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5 pt-2 border-t border-[var(--border-subtle)]">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">Send a Message</h3>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">Topic</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>Airtime / Bill Payment Inquiry</option>
                  <option>Credit Limit & Borrowing</option>
                  <option>Wallet Funding Issue</option>
                  <option>Meter / Smartcard Verification</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                  Describe how we can help
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Include transaction reference or meter/phone number if applicable..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white text-sm font-semibold transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>Submit Support Request</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
