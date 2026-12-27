import React from 'react';

export default function MatchScoreBadge({ score, size = 'md', showLabel = true }) {
  const numScore = typeof score === 'number' ? Math.round(score) : 0;
  
  let colorClass = 'text-brand-600 bg-brand-50 border-brand-200 dark:bg-brand-950/40 dark:text-brand-400 dark:border-brand-800/80';
  let ringColor = '#3b82f6';
  
  if (numScore >= 80) {
    colorClass = 'text-success-600 bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/80 shadow-xs shadow-emerald-500/10';
    ringColor = '#10b981';
  } else if (numScore >= 65) {
    colorClass = 'text-brand-600 bg-brand-50 border-brand-200 dark:bg-brand-950/40 dark:text-brand-400 dark:border-brand-800/80 shadow-xs shadow-brand-500/10';
    ringColor = '#3b82f6';
  } else if (numScore >= 50) {
    colorClass = 'text-warning-600 bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/80 shadow-xs shadow-amber-500/10';
    ringColor = '#f59e0b';
  } else {
    colorClass = 'text-slate-600 bg-slate-50 border-slate-200 dark:bg-slate-800/60 dark:text-slate-400 dark:border-slate-700';
    ringColor = '#64748b';
  }

  const radius = size === 'lg' ? 24 : size === 'sm' ? 14 : 18;
  const stroke = size === 'lg' ? 4 : size === 'sm' ? 2.5 : 3;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (numScore / 100) * circumference;

  return (
    <div className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-2xl border ${colorClass} transition-colors duration-200`}>
      <div className="relative flex items-center justify-center">
        <svg
          width={radius * 2 + stroke * 2}
          height={radius * 2 + stroke * 2}
          className="-rotate-90"
        >
          <circle
            cx={radius + stroke}
            cy={radius + stroke}
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth={stroke}
            className="opacity-15 dark:opacity-25"
          />
          <circle
            cx={radius + stroke}
            cy={radius + stroke}
            r={radius}
            fill="transparent"
            stroke={ringColor}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <span className={`absolute font-black tracking-tighter ${
          size === 'lg' ? 'text-sm' : size === 'sm' ? 'text-2xs' : 'text-xs'
        }`}>
          {numScore}%
        </span>
      </div>
      {showLabel && (
        <span className="text-2xs font-extrabold uppercase tracking-wider">
          Match
        </span>
      )}
    </div>
  );
}
