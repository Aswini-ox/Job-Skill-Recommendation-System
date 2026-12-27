import React from 'react';

export function ProgressBar({
  value = 0,
  max = 100,
  variant = 'brand',
  size = 'md',
  showLabel = false,
  className = '',
}) {
  const percentage = Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  const variantGradients = {
    brand: 'from-brand-600 to-accent-600',
    success: 'from-emerald-500 to-teal-500',
    warning: 'from-amber-500 to-orange-500',
    danger: 'from-rose-500 to-red-600',
  };

  const heightStyles = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };

  return (
    <div className={`w-full space-y-1 ${className}`}>
      {showLabel && (
        <div className="flex justify-between text-2xs font-bold text-slate-600 dark:text-slate-300">
          <span>Progress</span>
          <span>{percentage}%</span>
        </div>
      )}
      <div className={`w-full ${heightStyles[size] || heightStyles.md} bg-surface-200 dark:bg-dark-800 rounded-full overflow-hidden`}>
        <div
          className={`h-full bg-gradient-to-r ${variantGradients[variant] || variantGradients.brand} transition-all duration-500 ease-out rounded-full`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export function ProgressRing({
  score = 0,
  size = 56,
  strokeWidth = 5,
  showText = true,
  className = '',
}) {
  const numSize = typeof size === 'number' ? size : (size === 'sm' ? 40 : size === 'lg' ? 64 : 52);
  const radius = (numSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  let colorClass = 'text-emerald-500';
  if (score < 50) colorClass = 'text-rose-500';
  else if (score < 70) colorClass = 'text-amber-500';
  else if (score < 85) colorClass = 'text-brand-500';

  return (
    <div className={`relative inline-flex items-center justify-center select-none ${className}`} style={{ width: numSize, height: numSize }}>
      <svg className="transform -rotate-90" width={numSize} height={numSize}>
        {/* Background track */}
        <circle
          className="text-surface-200 dark:text-dark-800"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={numSize / 2}
          cy={numSize / 2}
        />
        {/* Filled ring */}
        <circle
          className={`${colorClass} transition-all duration-700 ease-out`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx={numSize / 2}
          cy={numSize / 2}
        />
      </svg>
      {showText && (
        <span className="absolute text-xs font-black tracking-tight text-dark-900 dark:text-white">
          {Math.round(score)}%
        </span>
      )}
    </div>
  );
}
