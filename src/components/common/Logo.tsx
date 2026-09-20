import React from 'react';
import { cn } from '../../lib/utils';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  variant?: 'dark' | 'light' | 'white';
}

export const Logo: React.FC<LogoProps> = ({
  className,
  size = 'md',
  showSubtitle = true,
  variant = 'dark',
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg sm:text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl',
  };

  const isLight = variant === 'light' || variant === 'white';

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none group', className)}>
      {/* Visual Vector Icon */}
      <div
        className={cn(
          'relative rounded-2xl bg-gradient-to-tr from-brand-700 via-brand-600 to-sky-500 text-white flex items-center justify-center shadow-md shadow-brand-500/25 shrink-0 group-hover:scale-105 transition-all duration-300 p-1.5',
          iconSizes[size]
        )}
      >
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          {/* Mortarboard Hat Top */}
          <polygon points="50,16 88,36 50,56 12,36" fill="#FFFFFF" />
          {/* Cap Base */}
          <path d="M26,45 L26,66 C26,78 50,86 50,86 C50,86 74,78 74,66 L74,45 L50,58 Z" fill="#E2E8F0" opacity="0.95" />
          {/* Tassel Ribbon & Ball */}
          <path d="M78,40 L84,62 L80,78" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
          <circle cx="80" cy="80" r="4.5" fill="#F59E0B" />
          {/* Center Button */}
          <circle cx="50" cy="36" r="3.5" fill="#F59E0B" />
        </svg>
      </div>

      {/* Brand Typography */}
      <div className="flex flex-col leading-tight">
        <div className={cn('font-black tracking-tight flex items-baseline', textSizes[size])}>
          <span className={isLight ? 'text-white' : 'text-slate-900'}>
            Campus
          </span>
          <span className="text-brand-500">
            Sathi
          </span>
        </div>
        {showSubtitle && (
          <span
            className={cn(
              'text-[9px] sm:text-[10px] font-bold tracking-wider uppercase',
              isLight ? 'text-brand-300' : 'text-slate-500'
            )}
          >
            GCOEN Khapri, Nagpur
          </span>
        )}
      </div>
    </div>
  );
};
