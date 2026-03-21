import { useCallback } from 'react';
import { useToastStore, ToastType } from '../stores/toastStore';

export const useToast = () => {
  const { addToast } = useToastStore();

  const toast = useCallback(
    (message: string, type: ToastType = 'info', duration?: number) => {
      addToast(message, type, duration);
    },
    [addToast]
  );

  const success = useCallback(
    (message: string, duration?: number) => {
      addToast(message, 'success', duration);
    },
    [addToast]
  );

  const error = useCallback(
    (message: string, duration?: number) => {
      addToast(message, 'error', duration);
    },
    [addToast]
  );

  const warning = useCallback(
    (message: string, duration?: number) => {
      addToast(message, 'warning', duration);
    },
    [addToast]
  );

  const info = useCallback(
    (message: string, duration?: number) => {
      addToast(message, 'info', duration);
    },
    [addToast]
  );

  return {
    toast,
    success,
    error,
    warning,
    info,
  };
};
