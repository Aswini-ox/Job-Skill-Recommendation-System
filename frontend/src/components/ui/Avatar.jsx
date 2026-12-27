import React from 'react';

export default function Avatar({
  src,
  alt = 'User',
  name = '',
  size = 'md',
  status = null,
  className = '',
}) {
  const sizeStyles = {
    sm: 'w-7 h-7 text-3xs',
    md: 'w-9 h-9 text-xs',
    lg: 'w-12 h-12 text-sm',
    xl: 'w-16 h-16 text-lg',
  };

  const getInitials = (n) => {
    if (!n) return 'AI';
    const parts = n.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0].slice(0, 2).toUpperCase();
  };

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      {src ? (
        <img
          src={src}
          alt={alt}
          className={`${sizeStyles[size] || sizeStyles.md} rounded-full object-cover border border-surface-200 dark:border-dark-700`}
        />
      ) : (
        <div
          className={`${sizeStyles[size] || sizeStyles.md} rounded-full bg-gradient-to-tr from-brand-600 to-accent-600 text-white font-bold flex items-center justify-center border border-white/20 shadow-xs select-none`}
        >
          {getInitials(name)}
        </div>
      )}
      {status && (
        <span
          className={`absolute bottom-0 right-0 block w-2.5 h-2.5 rounded-full ring-2 ring-surface-0 dark:ring-dark-900 ${
            status === 'online' ? 'bg-success-500' : status === 'away' ? 'bg-warning-500' : 'bg-slate-400'
          }`}
        />
      )}
    </div>
  );
}
