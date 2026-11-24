import React, { useState } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';
import { WebsiteSection } from '../types';

interface PublicNavbarProps {
  activePage: 'website' | 'login' | 'register';
  activeSection?: WebsiteSection;
}

export const PublicNavbar: React.FC<PublicNavbarProps> = ({
  activePage,
  activeSection,
}) => {
  const { websiteSection, openWebsite, openAuth } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentSection = activeSection ?? websiteSection;

  const handleWebsiteSection = (section: WebsiteSection) => {
    setMobileOpen(false);
    openWebsite(section);
  };

  const handleAuthNav = (mode: 'login' | 'register') => {
    setMobileOpen(false);
    openAuth(mode);
  };

  const navItems: {
    id: string;
    label: string;
    isActive: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'home',
      label: 'Home',
      isActive: activePage === 'website' && currentSection === 'home',
      onClick: () => handleWebsiteSection('home'),
    },
    {
      id: 'services',
      label: 'Services',
      isActive: activePage === 'website' && currentSection === 'services',
      onClick: () => handleWebsiteSection('services'),
    },
    {
      id: 'borrowing',
      label: 'Borrowing',
      isActive: activePage === 'website' && currentSection === 'borrowing',
      onClick: () => handleWebsiteSection('borrowing'),
    },
    {
      id: 'tiers',
      label: 'Credit Tiers',
      isActive: activePage === 'website' && currentSection === 'tiers',
      onClick: () => handleWebsiteSection('tiers'),
    },
    {
      id: 'login',
      label: 'Sign In',
      isActive: activePage === 'login',
      onClick: () => handleAuthNav('login'),
    },
  ];

  return (
    <header className="sticky top-0 z-40 h-16 bg-white/90 dark:bg-[#0B1528]/90 backdrop-blur-md border-b border-[var(--border-subtle)] transition-colors">
      <div className="max-w-[1200px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left: Blended Logo + Wordmark */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => handleWebsiteSection('home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded-xl py-1 pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#EFF6FF] to-[#CFE1FE] ring-1 ring-blue-200/80 dark:ring-blue-300/30 flex items-center justify-center shrink-0 p-1 shadow-xs">
            <img
              src="/assets/aistudio/ico_7787926f.webp"
              alt="BorrowLite logo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain mix-blend-multiply"
            />
          </span>
          <span className="font-display font-bold text-[17px] tracking-tight text-[var(--text-primary)] whitespace-nowrap">
            Borrow<span className="text-[#0E5BEA] dark:text-[#60A5FA]">Lite</span>
          </span>
        </motion.button>

        {/* Center: Single-line navigation links with shared-layout sliding underline */}
        <nav
          aria-label="Website navigation"
          className="hidden md:flex items-center gap-6 lg:gap-7"
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`relative py-2 text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded ${
                item.isActive
                  ? 'text-[#0E5BEA] dark:text-[#60A5FA]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {item.label}
              {item.isActive && (
                <motion.span
                  layoutId="public-nav-underline"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#0E5BEA] dark:bg-[#60A5FA]"
                />
              )}
            </button>
          ))}
        </nav>

        {/* Right: Get Started CTA -> Signup Page + Mobile Trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleAuthNav('register')}
            className={`inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs sm:text-[13px] font-bold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
              activePage === 'register'
                ? 'bg-[#061A4D] dark:bg-blue-500 text-white shadow-sm'
                : 'bg-[#0E5BEA] hover:bg-[#0B4BC7] text-white shadow-[0_6px_18px_rgba(14,91,234,0.28)]'
            }`}
          >
            <span>Get Started</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden p-2 rounded-lg text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Dropdown Navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] shadow-lg"
          >
            <div className="px-4 py-3 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    item.isActive
                      ? 'bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-[#60A5FA]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleAuthNav('register')}
                className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-semibold text-[#0E5BEA] dark:text-[#60A5FA] hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors"
              >
                Get Started
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
