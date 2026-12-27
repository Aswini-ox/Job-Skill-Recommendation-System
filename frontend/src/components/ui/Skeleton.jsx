import React from 'react';

export function Skeleton({ className = '', ...props }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-surface-200/80 dark:bg-dark-800 ${className}`}
      {...props}
    />
  );
}

export function JobCardSkeleton() {
  return (
    <div className="card p-5 border-surface-200 dark:border-dark-800 bg-surface-0 dark:bg-dark-900 space-y-4">
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 flex-1">
          <Skeleton className="w-6 h-6 rounded-xl shrink-0 mt-0.5" />
          <div className="space-y-1.5 flex-1">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
        <Skeleton className="w-11 h-11 rounded-full shrink-0" />
      </div>

      {/* Chips row */}
      <div className="flex gap-2">
        <Skeleton className="h-5 w-20 rounded-lg" />
        <Skeleton className="h-5 w-16 rounded-lg" />
        <Skeleton className="h-5 w-24 rounded-lg" />
      </div>

      {/* Skills row */}
      <div className="space-y-1.5 pt-1">
        <Skeleton className="h-3 w-28" />
        <div className="flex gap-1.5">
          <Skeleton className="h-5 w-14 rounded-lg" />
          <Skeleton className="h-5 w-16 rounded-lg" />
          <Skeleton className="h-5 w-12 rounded-lg" />
        </div>
      </div>

      {/* Footer buttons */}
      <div className="flex items-center gap-2 pt-3 border-t border-surface-200/60 dark:border-dark-800">
        <Skeleton className="h-8 flex-1 rounded-xl" />
        <Skeleton className="h-8 w-16 rounded-xl" />
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="card p-5 bg-surface-0 dark:bg-dark-900 border-surface-200 dark:border-dark-800 space-y-2">
      <div className="flex justify-between">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-4 w-4 rounded-full" />
      </div>
      <Skeleton className="h-8 w-16" />
      <Skeleton className="h-2 w-32" />
    </div>
  );
}
