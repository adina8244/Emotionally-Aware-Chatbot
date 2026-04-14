import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="flex flex-col items-center gap-3 py-8 px-4 text-center">
      <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center">
        <AlertCircle className="w-5 h-5 text-rose-400" />
      </div>
      <p className="text-sm text-rose-400 max-w-xs leading-relaxed">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 text-xs text-rose-400 hover:text-rose-500 transition-colors font-medium"
        >
          <RefreshCw className="w-3 h-3" />
          Try again
        </button>
      )}
    </div>
  );
}
