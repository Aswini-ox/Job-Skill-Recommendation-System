import React from 'react';
import { Search, RefreshCw } from 'lucide-react';
import Button from './Button';

/**
 * Phase 17 Empty State
 * Default Text per Phase 17:
 * No matching jobs found.
 * Try changing your search criteria.
 * [Clear Filters]
 */
export default function EmptyState({
  icon: Icon = Search,
  title = 'No matching jobs found.',
  description = 'Try changing your search criteria.',
  actionLabel,
  actionText,
  onAction,
  className = '',
}) {
  const btnLabel = actionLabel || actionText || 'Clear Filters';

  return (
    <div className={`card p-12 sm:p-16 text-center bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-4 max-w-lg mx-auto ${className}`}>
      <div className="w-12 h-12 rounded-2xl bg-surface-100 dark:bg-dark-800 text-slate-400 dark:text-slate-500 flex items-center justify-center mx-auto">
        <Icon className="w-6 h-6" />
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-bold text-dark-900 dark:text-white">
          {title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-sm mx-auto">
          {description}
        </p>
      </div>
      {onAction && (
        <div className="pt-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={onAction}
            leftIcon={RefreshCw}
            className="font-bold text-xs"
          >
            {btnLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
