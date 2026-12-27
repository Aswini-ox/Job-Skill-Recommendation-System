import React from 'react';

/**
 * CareerMatch AI - Unified Brand Logo Component
 * Supports: full logo, icon only, wordmark only, multiple sizes, badges
 */
export default function Logo({ 
  size = 'md', 
  iconOnly = false,
  wordmarkOnly = false,
  showBadge = false, 
  badgeText = 'AI',
  className = '',
  onClick
}) {
  const sizeMap = {
    sm: {
      iconBox: 'w-7 h-7',
      img: 'w-7 h-7',
      title: 'text-sm',
      sub: 'text-[9px]',
      badge: 'text-[9px] px-1.5 py-0.2',
      gap: 'gap-2',
    },
    md: {
      iconBox: 'w-9 h-9',
      img: 'w-9 h-9 sm:w-10 sm:h-10',
      title: 'text-base',
      sub: 'text-3xs',
      badge: 'text-2xs px-2 py-0.5',
      gap: 'gap-2.5',
    },
    lg: {
      iconBox: 'w-12 h-12',
      img: 'w-12 h-12',
      title: 'text-lg',
      sub: 'text-2xs',
      badge: 'text-xs px-2 py-0.5',
      gap: 'gap-3',
    },
    xl: {
      iconBox: 'w-16 h-16',
      img: 'w-16 h-16',
      title: 'text-2xl',
      sub: 'text-xs',
      badge: 'text-xs px-2.5 py-1',
      gap: 'gap-3.5',
    },
  };

  const s = sizeMap[size] || sizeMap.md;

  const iconElement = (
    <div className="relative shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
      <img
        src="/logo.png"
        alt="CareerMatch AI"
        className={`${s.img} object-contain select-none filter drop-shadow-sm`}
        draggable="false"
      />
    </div>
  );

  const wordmarkElement = (
    <div className="flex flex-col select-none leading-none">
      <div className="flex items-center gap-1.5">
        <span className={`font-black tracking-tight text-dark-900 dark:text-white ${s.title}`}>
          CareerMatch <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 via-brand-500 to-accent-600 dark:from-brand-400 dark:to-accent-400">AI</span>
        </span>
        {showBadge && (
          <span className={`font-bold uppercase tracking-wider rounded-full bg-brand-50 text-brand-700 border border-brand-200 dark:bg-brand-950/70 dark:text-brand-300 dark:border-brand-800/80 ${s.badge}`}>
            {badgeText}
          </span>
        )}
      </div>
      <span className={`${s.sub} text-slate-500 dark:text-slate-400 font-medium tracking-wide mt-0.5`}>
        Job & Skill Recommendation
      </span>
    </div>
  );

  if (iconOnly) {
    return (
      <div className={`inline-flex items-center cursor-pointer ${className}`} onClick={onClick}>
        {iconElement}
      </div>
    );
  }

  if (wordmarkOnly) {
    return (
      <div className={`inline-flex items-center cursor-pointer ${className}`} onClick={onClick}>
        {wordmarkElement}
      </div>
    );
  }

  return (
    <div 
      className={`inline-flex items-center ${s.gap} cursor-pointer group ${className}`}
      onClick={onClick}
      aria-label="CareerMatch AI"
    >
      {iconElement}
      {wordmarkElement}
    </div>
  );
}
