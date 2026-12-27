import React from 'react';
import { Loader2 } from 'lucide-react';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className = '',
  type = 'button',
  onClick,
  ...props
}) {
  const variantStyles = {
    primary: 'bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white shadow-sm shadow-brand-500/25 border border-transparent dark:bg-brand-600 dark:hover:bg-brand-500',
    secondary: 'bg-surface-100 hover:bg-surface-200 text-slate-700 border border-surface-200/80 dark:bg-dark-800 dark:hover:bg-dark-750 dark:text-slate-200 dark:border-dark-700',
    accent: 'bg-gradient-to-r from-brand-600 to-accent-600 hover:from-brand-500 hover:to-accent-500 text-white shadow-md shadow-accent-500/20 border border-transparent',
    outline: 'border border-surface-300 hover:border-brand-500 text-dark-900 hover:bg-brand-50/50 dark:border-dark-700 dark:text-slate-200 dark:hover:border-brand-400 dark:hover:bg-brand-950/30',
    ghost: 'text-slate-600 hover:text-dark-900 hover:bg-surface-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-dark-800/80',
    danger: 'bg-danger-500 hover:bg-danger-600 active:bg-danger-700 text-white shadow-sm shadow-danger-500/20',
  };

  const sizeStyles = {
    xs: 'px-2.5 py-1 text-2xs rounded-lg gap-1 font-semibold',
    sm: 'px-3 py-1.5 text-xs rounded-xl gap-1.5 font-semibold',
    md: 'px-4 py-2 text-xs rounded-xl gap-2 font-bold',
    lg: 'px-5 py-2.5 text-sm rounded-2xl gap-2.5 font-bold',
    xl: 'px-6 py-3 text-base rounded-2xl gap-3 font-extrabold',
  };

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={`inline-flex items-center justify-center transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-dark-950 ${variantStyles[variant] || variantStyles.primary} ${sizeStyles[size] || sizeStyles.md} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current shrink-0" />
      ) : LeftIcon ? (
        <LeftIcon className="w-4 h-4 shrink-0" />
      ) : null}
      <span>{children}</span>
      {!isLoading && RightIcon && <RightIcon className="w-4 h-4 shrink-0" />}
    </button>
  );
}
