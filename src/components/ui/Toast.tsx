import { useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useUiStore, type ToastMessage } from '../../store/useUiStore';

interface ToastItemProps {
  toast: ToastMessage;
}

const ToastItem = ({ toast }: ToastItemProps) => {
  const { dismissToast } = useUiStore();

  useEffect(() => {
    // If we want any component-specific mount/unmount effect.
  }, []);

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <CheckCircle className="text-green-500 shrink-0" size={20} />;
      case 'error':
        return <XCircle className="text-red-500 shrink-0" size={20} />;
      case 'warning':
        return <AlertTriangle className="text-amber-500 shrink-0" size={20} />;
      case 'info':
        return <Info className="text-blue-500 shrink-0" size={20} />;
      default:
        return null;
    }
  };

  const getBorderColor = () => {
    switch (toast.type) {
      case 'success':
        return 'border-l-green-500';
      case 'error':
        return 'border-l-red-500';
      case 'warning':
        return 'border-l-amber-500';
      case 'info':
        return 'border-l-blue-500';
      default:
        return 'border-l-gray-300';
    }
  };

  const getProgressBarColor = () => {
    switch (toast.type) {
      case 'success':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      case 'warning':
        return 'bg-amber-500';
      case 'info':
        return 'bg-blue-500';
      default:
        return 'bg-gray-300';
    }
  };

  return (
    <div
      className={`relative flex items-start gap-3 p-4 bg-white dark:bg-slate-800 text-gray-800 dark:text-gray-200 rounded-xl shadow-lg border-l-4 ${getBorderColor()} pointer-events-auto w-full max-w-sm sm:max-w-md transition-all duration-300 animate-slide-in overflow-hidden`}
      role="alert"
    >
      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes shrinkProgress {
          from { width: 100%; }
          to { width: 0%; }
        }
        .animate-slide-in {
          animation: slideIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-toast-progress {
          animation: shrinkProgress 3000ms linear forwards;
        }
      `}</style>

      {getIcon()}
      
      <div className="flex-1 text-sm font-medium pr-4 leading-snug">
        {toast.message}
      </div>

      <button
        onClick={() => dismissToast(toast.id)}
        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors rounded-lg p-0.5"
        aria-label="Dismiss toast"
      >
        <X size={16} />
      </button>

      {/* Expiry progress bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-100 dark:bg-slate-700/50">
        <div className={`h-full ${getProgressBarColor()} animate-toast-progress`} />
      </div>
    </div>
  );
};

export const ToastContainer = () => {
  const { toasts } = useUiStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 pointer-events-none w-full max-w-[calc(100vw-2rem)] sm:max-w-md px-4 sm:px-0">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  );
};
