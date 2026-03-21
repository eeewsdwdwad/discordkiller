import { useEffect, useState } from 'react';
import { encryptionService } from '../lib/encryption';
import { useAuthStore } from '../stores/authStore';

export function useEncryption() {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    const initializeEncryption = async () => {
      if (!user || isInitialized || isInitializing) return;

      setIsInitializing(true);
      setError(null);

      try {
        await encryptionService.initialize(user.id);
        setIsInitialized(true);
      } catch (err) {
        console.error('Failed to initialize encryption:', err);
        setError(err instanceof Error ? err.message : 'Failed to initialize encryption');
      } finally {
        setIsInitializing(false);
      }
    };

    initializeEncryption();
  }, [user, isInitialized, isInitializing]);

  return {
    isInitialized,
    isInitializing,
    error,
    deviceId: encryptionService.getDeviceId(),
    registrationId: encryptionService.getRegistrationId(),
  };
}
