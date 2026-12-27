import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback(({ type = 'success', title, message, duration = 3500 }) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, title, message }]);
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      {/* Toast Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
        {toasts.map((toast) => {
          const typeStyles = {
            success: 'bg-surface-0 dark:bg-dark-900 border-emerald-500/40 text-emerald-600 dark:text-emerald-400',
            error: 'bg-surface-0 dark:bg-dark-900 border-danger-500/40 text-danger-600 dark:text-danger-400',
            info: 'bg-surface-0 dark:bg-dark-900 border-brand-500/40 text-brand-600 dark:text-brand-400',
          };

          const Icon = toast.type === 'error' ? AlertCircle : toast.type === 'info' ? Info : CheckCircle2;

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto p-4 rounded-2xl border shadow-xl flex items-start gap-3 animate-fade-up ${typeStyles[toast.type] || typeStyles.success}`}
            >
              <Icon className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="flex-1 space-y-0.5">
                {toast.title && (
                  <h4 className="text-xs font-bold text-dark-900 dark:text-white">{toast.title}</h4>
                )}
                {toast.message && (
                  <p className="text-2xs text-slate-500 dark:text-slate-400">{toast.message}</p>
                )}
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="text-slate-400 hover:text-dark-900 dark:hover:text-white p-1 rounded-lg"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    // Fallback if not wrapped
    return {
      addToast: () => {},
    };
  }
  return context;
}
