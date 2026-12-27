import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Reusable Accessible Dropdown Component
 * Supports custom trigger or default button, items with icons, badges, danger styles, headers, and dividers
 */
export default function Dropdown({
  trigger,
  label = 'Menu',
  items = [],
  align = 'right',
  width = 'w-56',
  className = '',
  isOpen: controlledIsOpen,
  onOpenChange,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = controlledIsOpen !== undefined;
  const isOpen = isControlled ? controlledIsOpen : internalOpen;
  const dropdownRef = useRef(null);

  const toggleDropdown = () => {
    const nextState = !isOpen;
    if (!isControlled) setInternalOpen(nextState);
    if (onOpenChange) onOpenChange(nextState);
  };

  const closeDropdown = () => {
    if (!isControlled) setInternalOpen(false);
    if (onOpenChange) onOpenChange(false);
  };

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        closeDropdown();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        closeDropdown();
      }
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const alignmentClass = align === 'left' ? 'left-0 origin-top-left' : 'right-0 origin-top-right';

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      {/* Trigger */}
      {trigger ? (
        <div 
          onClick={toggleDropdown} 
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              toggleDropdown();
            }
          }}
          role="button" 
          tabIndex={0} 
          aria-haspopup="true" 
          aria-expanded={isOpen}
        >
          {trigger}
        </div>
      ) : (
        <button
          type="button"
          onClick={toggleDropdown}
          aria-haspopup="true"
          aria-expanded={isOpen}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-surface-50 hover:bg-surface-100 dark:bg-dark-900 dark:hover:bg-dark-850 border border-surface-200 dark:border-dark-800 text-xs font-bold text-dark-900 dark:text-white transition-all shadow-xs cursor-pointer focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <span>{label}</span>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
      )}

      {/* Menu popover */}
      {isOpen && (
        <div
          role="menu"
          aria-orientation="vertical"
          className={`absolute ${alignmentClass} mt-2 ${width} rounded-2xl bg-surface-0 dark:bg-dark-900 border border-surface-200 dark:border-dark-800 shadow-2xl py-1.5 z-50 animate-scale-in focus:outline-none`}
        >
          {items.map((item, idx) => {
            if (item.type === 'divider') {
              return (
                <div key={idx} className="border-t border-surface-200 dark:border-dark-800 my-1" role="separator" />
              );
            }

            if (item.type === 'header') {
              return (
                <div key={idx} className="px-3.5 py-2 border-b border-surface-200 dark:border-dark-800 mb-1">
                  {item.title && <p className="text-xs font-black text-dark-900 dark:text-white truncate">{item.title}</p>}
                  {item.subtitle && <p className="text-3xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{item.subtitle}</p>}
                </div>
              );
            }

            const Icon = item.icon;
            const isDanger = item.danger;

            return (
              <button
                key={idx}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  if (!item.disabled && item.onClick) {
                    item.onClick();
                    closeDropdown();
                  }
                }}
                className={`w-full text-left px-3.5 py-2 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  isDanger
                    ? 'text-danger-500 hover:bg-danger-500/10'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-surface-100 dark:hover:bg-dark-800'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  {Icon && (
                    <Icon className={`w-4 h-4 shrink-0 ${isDanger ? 'text-danger-500' : 'text-slate-400 dark:text-slate-500'}`} />
                  )}
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span className="ml-2 px-1.5 py-0.2 rounded text-3xs font-extrabold bg-surface-100 dark:bg-dark-800 text-slate-600 dark:text-slate-300">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
