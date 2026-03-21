import { useCallback } from 'react';

/**
 * Hook for making screen reader announcements
 * Uses ARIA live regions to announce messages to screen readers
 */
export function useAnnouncer() {
  const announce = useCallback((message: string, priority: 'polite' | 'assertive' = 'polite') => {
    const announcer = document.getElementById(`aria-announcer-${priority}`);
    if (announcer) {
      // Clear and set new message
      announcer.textContent = '';
      setTimeout(() => {
        announcer.textContent = message;
      }, 100);
    }
  }, []);

  return { announce };
}
