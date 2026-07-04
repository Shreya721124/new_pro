// ─────────────────────────────────────────────────────────────────────────────
//  src/components/ui/LoadingSpinner.tsx
//  Reusable loading & error states
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

export const LoadingSpinner: React.FC<{ message?: string }> = ({
  message = 'Loading data...',
}) => (
  <div className="flex flex-col items-center justify-center py-16 space-y-3">
    <div className="h-8 w-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
    <p className="text-xs text-slate-400 font-medium">{message}</p>
  </div>
);

export const ErrorMessage: React.FC<{ message: string; onRetry?: () => void }> = ({
  message,
  onRetry,
}) => (
  <div className="flex flex-col items-center justify-center py-16 space-y-3">
    <div className="p-3 rounded-full bg-rose-50 dark:bg-rose-950/20">
      <AlertCircle className="h-6 w-6 text-rose-500" />
    </div>
    <p className="text-xs text-slate-500 font-medium text-center max-w-xs">{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="flex items-center space-x-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white transition-colors"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        <span>Retry</span>
      </button>
    )}
  </div>
);
