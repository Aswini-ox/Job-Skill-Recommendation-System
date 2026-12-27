import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import Button from './Button';

/**
 * Phase 17 Error State
 * Default Text per Phase 17:
 * Something went wrong.
 * [Try Again]
 */
export default function ErrorState({
  icon: Icon = AlertCircle,
  title = 'Something went wrong.',
  message = 'We encountered an issue communicating with the service. Please try again.',
  actionLabel = 'Try Again',
  onRetry,
  className = '',
}) {
  return (
    <div className={`card p-8 sm:p-12 text-center bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/60 rounded-3xl space-y-4 max-w-md mx-auto ${className}`}>
      <div className="w-12 h-12 rounded-2xl bg-danger-500/10 text-danger-500 flex items-center justify-center mx-auto">
        <Icon className="w-6 h-6" />
      </div>
      <div className="space-y-1">
        <h3 className="text-base font-bold text-dark-900 dark:text-white">
          {title}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {message}
        </p>
      </div>
      {onRetry && (
        <div className="pt-2">
          <Button
            variant="danger"
            size="sm"
            onClick={onRetry}
            leftIcon={RefreshCw}
            className="font-bold text-xs"
          >
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
