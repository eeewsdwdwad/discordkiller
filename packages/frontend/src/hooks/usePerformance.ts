import { useEffect, useRef } from 'react';
import { performanceMonitor } from '../lib/performance';

export function usePerformance(componentName: string) {
  const renderStartTime = useRef<number>(Date.now());

  useEffect(() => {
    const renderDuration = Date.now() - renderStartTime.current;
    performanceMonitor.trackComponentRender(componentName, renderDuration);
  }, [componentName]);
}

export function useApiPerformance() {
  return {
    trackApiCall: (endpoint: string, duration: number, status: number) => {
      performanceMonitor.trackApiCall(endpoint, duration, status);
    },
  };
}
