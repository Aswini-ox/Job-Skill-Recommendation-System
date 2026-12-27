import React from 'react';

export default function Input({
  label,
  helperText,
  error,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className = '',
  id,
  ...props
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  const accessibleLabel = props['aria-label'] || label || props.placeholder || 'Text input';

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-2xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {LeftIcon && (
          <div className="absolute left-3.5 pointer-events-none text-slate-400 dark:text-slate-500" aria-hidden="true">
            <LeftIcon className="w-4 h-4" />
          </div>
        )}
        <input
          id={inputId}
          aria-label={accessibleLabel}
          aria-invalid={Boolean(error)}
          className={`input-base ${LeftIcon ? 'pl-10' : ''} ${RightIcon ? 'pr-10' : ''} ${
            error ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500/20' : ''
          } ${className}`}
          {...props}
        />
        {RightIcon && (
          <div className="absolute right-3.5 pointer-events-none text-slate-400 dark:text-slate-500" aria-hidden="true">
            <RightIcon className="w-4 h-4" />
          </div>
        )}
      </div>
      {error ? (
        <p className="text-2xs font-semibold text-danger-500 dark:text-danger-400" role="alert">{error}</p>
      ) : helperText ? (
        <p className="text-2xs text-slate-500 dark:text-slate-400">{helperText}</p>
      ) : null}
    </div>
  );
}
