import { useState, useCallback } from 'react';

interface RetryOptions {
  maxRetries?: number;
  initialDelay?: number;
  maxDelay?: number;
  backoffMultiplier?: number;
  onRetry?: (attempt: number, error: Error) => void;
}

interface RetryState {
  isRetrying: boolean;
  retryCount: number;
  nextRetryIn: number;
  error: Error | null;
}

export const useRetry = <T extends (...args: any[]) => Promise<any>>(
  fn: T,
  options: RetryOptions = {}
) => {
  const {
    maxRetries = 3,
    initialDelay = 1000,
    maxDelay = 10000,
    backoffMultiplier = 2,
    onRetry,
  } = options;

  const [state, setState] = useState<RetryState>({
    isRetrying: false,
    retryCount: 0,
    nextRetryIn: 0,
    error: null,
  });

  const calculateDelay = (attempt: number): number => {
    const delay = initialDelay * Math.pow(backoffMultiplier, attempt);
    return Math.min(delay, maxDelay);
  };

  const execute = useCallback(
    async (...args: Parameters<T>): Promise<ReturnType<T>> => {
      let lastError: Error | null = null;

      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
          setState((prev) => ({
            ...prev,
            isRetrying: attempt > 0,
            retryCount: attempt,
            error: null,
          }));

          const result = await fn(...args);

          setState({
            isRetrying: false,
            retryCount: 0,
            nextRetryIn: 0,
            error: null,
          });

          return result;
        } catch (error) {
          lastError = error as Error;

          if (attempt < maxRetries) {
            const delay = calculateDelay(attempt);
            setState((prev) => ({
              ...prev,
              nextRetryIn: delay,
              error: lastError,
            }));

            onRetry?.(attempt + 1, lastError);

            await new Promise((resolve) => setTimeout(resolve, delay));
          }
        }
      }

      setState({
        isRetrying: false,
        retryCount: maxRetries,
        nextRetryIn: 0,
        error: lastError,
      });

      throw lastError;
    },
    [fn, maxRetries, initialDelay, maxDelay, backoffMultiplier, onRetry]
  );

  const reset = useCallback(() => {
    setState({
      isRetrying: false,
      retryCount: 0,
      nextRetryIn: 0,
      error: null,
    });
  }, []);

  return {
    execute,
    reset,
    ...state,
  };
};

// Utility function for exponential backoff retry
export const retryWithBackoff = async <T,>(
  fn: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> => {
  const {
    maxRetries = 3,
    initialDelay = 1000,
    maxDelay = 10000,
    backoffMultiplier = 2,
  } = options;

  let lastError: Error;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (attempt < maxRetries) {
        const delay = Math.min(
          initialDelay * Math.pow(backoffMultiplier, attempt),
          maxDelay
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError!;
};
