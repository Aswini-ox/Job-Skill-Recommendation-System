import React from 'react';

export default function Badge({
  children,
  variant = 'default',
  size = 'sm',
  dot = false,
  dotColor = '',
  className = '',
  ...props
}) {
  const variantStyles = {
    default: 'bg-surface-100 text-slate-700 border-surface-200 dark:bg-dark-800 dark:text-slate-300 dark:border-dark-700',
    brand: 'bg-brand-50 text-brand-700 border-brand-200 dark:bg-brand-950/60 dark:text-brand-300 dark:border-brand-800/80',
    accent: 'bg-accent-500/10 text-accent-700 border-accent-300/40 dark:bg-accent-950/40 dark:text-accent-300 dark:border-accent-700/60',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70',
    warning: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70',
    danger: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/70',
    outline: 'border border-surface-300 text-slate-700 dark:border-dark-700 dark:text-slate-300',
  };

  const sizeStyles = {
    xs: 'px-2 py-0.5 text-3xs font-bold rounded-md gap-1',
    sm: 'px-2.5 py-0.5 text-2xs font-bold rounded-lg gap-1.5',
    md: 'px-3 py-1 text-xs font-semibold rounded-xl gap-2',
  };

  const dotColorStyles = {
    default: 'bg-slate-400',
    brand: 'bg-brand-500',
    accent: 'bg-accent-500',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
  };

  return (
    <span
      className={`inline-flex items-center border font-medium transition-colors ${variantStyles[variant] || variantStyles.default} ${sizeStyles[size] || sizeStyles.sm} ${className}`}
      {...props}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full ${dotColor || dotColorStyles[variant] || 'bg-current'}`}
        />
      )}
      {children}
    </span>
  );
}
