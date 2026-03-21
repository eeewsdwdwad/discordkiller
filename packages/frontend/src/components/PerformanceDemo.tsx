import { useEffect } from 'react';
import { usePerformance } from '../hooks/usePerformance';
import { performanceMonitor } from '../lib/performance';

export function PerformanceDemo() {
  // Track component render performance
  usePerformance('PerformanceDemo');

  useEffect(() => {
    // Example: Track custom metric
    performanceMonitor.trackCustomMetric('demo_component_mounted', 1, {
      timestamp: Date.now(),
    });
  }, []);

  const handleSlowOperation = async () => {
    const start = Date.now();

    // Simulate slow operation
    await new Promise(resolve => setTimeout(resolve, 1000));

    const duration = Date.now() - start;
    performanceMonitor.trackCustomMetric('slow_operation', duration, {
      operation: 'demo_button_click',
    });
  };

  return (
    <div className="p-4 bg-gray-800 rounded-lg">
      <h3 className="text-lg font-bold mb-2">Performance Monitoring Demo</h3>
      <p className="text-sm text-gray-400 mb-4">
        This component demonstrates performance monitoring features.
      </p>
      <button
        onClick={handleSlowOperation}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        Trigger Slow Operation
      </button>
      <div className="mt-4 text-xs text-gray-500">
        <p>✓ Component render time tracked</p>
        <p>✓ Custom metrics tracked</p>
        <p>✓ API calls automatically tracked</p>
        <p>✓ Errors automatically captured</p>
      </div>
    </div>
  );
}
