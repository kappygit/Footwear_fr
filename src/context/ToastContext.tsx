import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  title?: string;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType, title?: string) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'info', title?: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type, title }]);

    // Auto dismiss after 4.5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}

      {/* Floating Toast Notification Stack */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none select-none">
        {toasts.map((toast) => {
          let icon = <Info className="w-4 h-4 text-primary-600 shrink-0 mt-0.5" />;

          if (toast.type === 'success') {
            icon = <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />;
          } else if (toast.type === 'error') {
            icon = <AlertCircle className="w-4 h-4 text-danger shrink-0 mt-0.5" />;
          } else if (toast.type === 'warning') {
            icon = <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" />;
          }

          return (
            <div
              key={toast.id}
              className="
                pointer-events-auto p-3 bg-white rounded-lg border border-gray-200
                shadow-lg flex items-start gap-2.5 transition-all
                animate-in fade-in slide-in-from-top-2 duration-150
              "
            >
              {icon}
              <div className="flex-1 min-w-0 text-xs">
                {toast.title && (
                  <p className="font-semibold text-gray-900 leading-tight mb-0.5">
                    {toast.title}
                  </p>
                )}
                <p className="text-gray-600 leading-relaxed break-words font-normal">
                  {toast.message}
                </p>
              </div>
              <button
                onClick={() => dismissToast(toast.id)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-0.5 rounded cursor-pointer -mr-0.5"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
