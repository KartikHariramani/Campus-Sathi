import React from 'react';
import { cn } from '../../lib/utils';
import { CheckCircle, ShieldCheck, Tag, RefreshCw } from 'lucide-react';

interface BadgeProps {
  children?: React.ReactNode;
  variant?: 'verified' | 'room_owner' | 'owner' | 'sell' | 'rent' | 'pending' | 'approved' | 'rejected' | 'sold' | 'rented' | 'removed' | 'primary' | 'outline' | 'veg' | 'nonveg';
  className?: string;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'primary',
  className,
  size = 'md',
}) => {
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs font-medium';

  let variantClasses = 'bg-slate-100 text-slate-700 border border-slate-200';
  let icon = null;

  switch (variant) {
    case 'verified':
      variantClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200';
      icon = <CheckCircle className="w-3.5 h-3.5 mr-1 text-emerald-600 inline" />;
      break;
    case 'room_owner':
    case 'owner':
      variantClasses = 'bg-indigo-50 text-indigo-700 border-indigo-200';
      icon = <ShieldCheck className="w-3.5 h-3.5 mr-1 text-indigo-600 inline" />;
      break;
    case 'sell':
      variantClasses = 'bg-blue-600 text-white shadow-sm font-semibold';
      icon = <Tag className="w-3 h-3 mr-1 inline" />;
      break;
    case 'rent':
      variantClasses = 'bg-amber-500 text-white shadow-sm font-semibold';
      icon = <RefreshCw className="w-3 h-3 mr-1 inline" />;
      break;
    case 'pending':
      variantClasses = 'bg-amber-50 text-amber-800 border-amber-300 font-semibold';
      break;
    case 'approved':
      variantClasses = 'bg-emerald-100 text-emerald-800 border-emerald-300 font-semibold';
      break;
    case 'rejected':
      variantClasses = 'bg-rose-50 text-rose-700 border-rose-200 font-semibold';
      break;
    case 'sold':
      variantClasses = 'bg-slate-700 text-slate-100 font-semibold';
      break;
    case 'veg':
      variantClasses = 'bg-emerald-50 text-emerald-800 border border-emerald-300';
      break;
    case 'nonveg':
      variantClasses = 'bg-rose-50 text-rose-800 border border-rose-300';
      break;
    case 'primary':
      variantClasses = 'bg-brand-50 text-brand-700 border-brand-200';
      break;
    case 'outline':
      variantClasses = 'bg-transparent text-slate-600 border border-slate-300';
      break;
  }

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border transition-colors',
        sizeClasses,
        variantClasses,
        className
      )}
    >
      {icon}
      {children}
    </span>
  );
};
