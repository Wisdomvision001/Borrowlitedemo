import React from 'react';
import { motion } from 'motion/react';

interface BorrowLiteIconLoaderProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export const BorrowLiteIconLoader: React.FC<BorrowLiteIconLoaderProps> = ({
  size = 'md',
  label,
}) => {
  const dimensions =
    size === 'lg'
      ? { outer: 'w-24 h-24', inner: 'w-16 h-16 p-2.5', ring: 'border-[3px]' }
      : size === 'sm'
      ? { outer: 'w-8 h-8', inner: 'w-6 h-6 p-1', ring: 'border-2' }
      : { outer: 'w-14 h-14', inner: 'w-10 h-10 p-1.5', ring: 'border-2' };

  return (
    <div className="inline-flex items-center gap-3">
      <div className={`relative flex items-center justify-center ${dimensions.outer}`}>
        <span
          aria-hidden="true"
          className={`absolute inset-0 rounded-full ${dimensions.ring} border-blue-400/20 border-t-[#3B82F6] border-r-[#60A5FA] animate-spin`}
        />
        <span
          aria-hidden="true"
          className="absolute inset-1 rounded-full bg-blue-400/15 animate-pulse"
        />
        <div
          className={`relative rounded-2xl bg-gradient-to-br from-[#EFF6FF] to-[#CFE1FE] ring-1 ring-white/40 shadow-md flex items-center justify-center ${dimensions.inner}`}
        >
          <img
            src="/assets/aistudio/ico_7787926f.webp"
            alt="BorrowLite loading icon"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain mix-blend-multiply"
          />
        </div>
      </div>
      {label && (
        <span className="text-xs font-semibold text-[var(--text-secondary)]">
          {label}
        </span>
      )}
    </div>
  );
};

interface LoadingScreenProps {
  message?: string;
  submessage?: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  message = 'Loading BorrowLite...',
  submessage = 'Stay Bright. Pay Light.',
}) => {
  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label={message}
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.35, ease: 'easeOut' } }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#041239] via-[#061A4D] to-[#0B2A7A] text-white px-6 overflow-hidden select-none"
    >
      {/* Subtle ambient glow behind the icon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute w-[360px] h-[360px] rounded-full bg-[#2563EB]/25 blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center text-center space-y-6"
      >
        {/* BorrowLite Icon with orbital ring */}
        <div className="relative flex items-center justify-center w-28 h-28">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-[3px] border-blue-300/15 border-t-[#60A5FA] border-r-[#93C5FD] animate-spin"
          />
          <motion.span
            aria-hidden="true"
            animate={{ scale: [1, 1.12, 1], opacity: [0.35, 0.7, 0.35] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-2 rounded-full bg-[#60A5FA]/20 blur-md"
          />
          <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-[#EFF6FF] to-[#CFE1FE] ring-2 ring-white/35 shadow-[0_12px_36px_rgba(37,99,235,0.45)] flex items-center justify-center p-3">
            <img
              src="/assets/aistudio/ico_7787926f.webp"
              alt="BorrowLite"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain mix-blend-multiply"
            />
          </div>
        </div>

        {/* Brand wordmark & subtitle */}
        <div className="space-y-1.5">
          <div className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-white">
            Borrow<span className="text-[#60A5FA]">Lite</span>
          </div>
          <p className="text-xs sm:text-sm font-medium text-blue-100/80">
            {submessage}
          </p>
        </div>

        {/* Animated progress track */}
        <div className="w-52 space-y-2">
          <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
              className="h-full w-1/2 rounded-full bg-gradient-to-r from-[#60A5FA] via-white to-[#3B82F6]"
            />
          </div>
          <p className="text-[11px] font-medium tracking-wide text-blue-200/75">
            {message}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};
