import React from 'react';
import { ChevronDown } from 'lucide-react';

export default function Select({
  label,
  options = [],
  value,
  onChange,
  error,
  helperText,
  className = '',
  id,
  ...props
}) {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  const accessibleLabel = props['aria-label'] || label || 'Select option';

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-2xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        <select
          id={selectId}
          value={value}
          onChange={onChange}
          aria-label={accessibleLabel}
          aria-invalid={Boolean(error)}
          className={`select-base appearance-none pr-9 cursor-pointer ${
            error ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500/20' : ''
          } ${className}`}
          {...props}
        >
          {options.map((opt) => {
            const val = typeof opt === 'object' ? opt.value : opt;
            const text = typeof opt === 'object' ? opt.label : opt;
            return (
              <option key={val} value={val} className="bg-surface-0 dark:bg-dark-900 text-dark-900 dark:text-white">
                {text}
              </option>
            );
          })}
        </select>
        <div className="absolute right-3 pointer-events-none text-slate-400 dark:text-slate-500" aria-hidden="true">
          <ChevronDown className="w-4 h-4" />
        </div>
      </div>
      {error ? (
        <p className="text-2xs font-semibold text-danger-500 dark:text-danger-400" role="alert">{error}</p>
      ) : helperText ? (
        <p className="text-2xs text-slate-500 dark:text-slate-400">{helperText}</p>
      ) : null}
    </div>
  );
}
