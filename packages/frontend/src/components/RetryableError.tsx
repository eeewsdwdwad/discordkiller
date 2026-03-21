import React, { useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { LoadingButton } from './LoadingButton';

interface RetryableErrorProps {
  error: Error | string;
  onRetry: () => void | Promise<void>;
  retryCount?: number;
  maxRetries?: number;
  nextRetryIn?: number;
  className?: string;
}

export const RetryableError: React.FC<RetryableErrorProps> = ({
  error,
  onRetry,
  retryCount = 0,
  maxRetries = 3,
  nextRetryIn,
  className = '',
}) => {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = async () => {
    setIsRetrying(true);
    try {
      await onRetry();
    } finally {
      setIsRetrying(false);
    }
  };

  const errorMessage = typeof error === 'string' ? error : error.message;
  const canRetry = retryCount < maxRetries;

  return (
    <div
      className={`flex flex-col items-center justify-center p-6 bg-gray-800 rounded-lg border border-red-500/30 ${className}`}
      role="alert"
      aria-live="assertive"
    >
      <div className="flex items-center gap-3 mb-4">
        <AlertCircle className="w-8 h-8 text-red-500" />
        <div className="text-left">
          <h3 className="text-lg font-semibold text-red-500">Error</h3>
          <p className="text-sm text-gray-300 mt-1">{errorMessage}</p>
        </div>
      </div>

      {canRetry && (
        <div className="flex flex-col items-center gap-2">
          {retryCount > 0 && (
            <p className="text-xs text-gray-400">
              Retry attempt {retryCount} of {maxRetries}
            </p>
          )}
          {nextRetryIn && nextRetryIn > 0 && (
            <p className="text-xs text-gray-400">
              Next retry in {Math.ceil(nextRetryIn / 1000)}s
            </p>
          )}
          <LoadingButton
            onClick={handleRetry}
            isLoading={isRetrying}
            loadingText="Retrying..."
            variant="primary"
            size="sm"
            className="mt-2"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </LoadingButton>
        </div>
      )}

      {!canRetry && retryCount >= maxRetries && (
        <p className="text-xs text-gray-500 mt-2">
          Maximum retry attempts reached. Please refresh the page.
        </p>
      )}
    </div>
  );
};
