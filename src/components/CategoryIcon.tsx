import React from 'react';
import {
  ArrowDownLeft,
  Handshake,
  RefreshCw,
  Smartphone,
  Tv,
  Wifi,
  Zap,
} from 'lucide-react';
import { TransactionCategory } from '../types';

interface CategoryIconProps {
  category: TransactionCategory;
  size?: 'sm' | 'md';
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  category,
  size = 'md',
}) => {
  const dims = size === 'sm' ? 'w-9 h-9' : 'w-11 h-11';
  const iconDims = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  switch (category) {
    case 'airtime':
      return (
        <div className={`${dims} rounded-full bg-blue-50 dark:bg-blue-500/15 text-[#1366F6] dark:text-blue-400 flex items-center justify-center shrink-0`}>
          <Smartphone className={iconDims} />
        </div>
      );
    case 'data':
      return (
        <div className={`${dims} rounded-full bg-sky-50 dark:bg-sky-500/15 text-[#0284C7] dark:text-sky-400 flex items-center justify-center shrink-0`}>
          <Wifi className={iconDims} />
        </div>
      );
    case 'electricity':
      return (
        <div className={`${dims} rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-500 dark:text-amber-400 flex items-center justify-center shrink-0`}>
          <Zap className={iconDims} />
        </div>
      );
    case 'cable':
      return (
        <div className={`${dims} rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0`}>
          <Tv className={iconDims} />
        </div>
      );
    case 'borrow':
      return (
        <div className={`${dims} rounded-full bg-blue-50 dark:bg-blue-500/15 text-[#0E5BEA] dark:text-blue-400 flex items-center justify-center shrink-0`}>
          <Handshake className={iconDims} />
        </div>
      );
    case 'repayment':
      return (
        <div className={`${dims} rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0`}>
          <RefreshCw className={iconDims} />
        </div>
      );
    case 'funding':
    default:
      return (
        <div className={`${dims} rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0`}>
          <ArrowDownLeft className={iconDims} />
        </div>
      );
  }
};
