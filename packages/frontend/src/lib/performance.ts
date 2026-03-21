import { onCLS, onINP, onLCP, onFCP, onTTFB, Metric } from 'web-vitals';

export interface PerformanceMetric {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  delta: number;
  id: string;
  navigationType: string;
  timestamp: number;
}

export interface CustomMetric {
  name: string;
  value: number;
  timestamp: number;
  metadata?: Record<string, any>;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private customMetrics: CustomMetric[] = [];
  private endpoint = '/api/metrics/frontend';
  private batchSize = 10;
  private flushInterval = 30000; // 30 seconds
  private flushTimer: NodeJS.Timeout | null = null;

  constructor() {
    this.initWebVitals();
    this.initCustomMetrics();
    this.startFlushTimer();
  }

  private initWebVitals() {
    // Track Core Web Vitals
    onCLS(this.handleMetric.bind(this));
    onINP(this.handleMetric.bind(this));
    onLCP(this.handleMetric.bind(this));
    onFCP(this.handleMetric.bind(this));
    onTTFB(this.handleMetric.bind(this));
  }

  private handleMetric(metric: Metric) {
    const performanceMetric: PerformanceMetric = {
      name: metric.name,
      value: metric.value,
      rating: metric.rating,
      delta: metric.delta,
      id: metric.id,
      navigationType: metric.navigationType,
      timestamp: Date.now(),
    };

    this.metrics.push(performanceMetric);
    console.debug('[Performance]', metric.name, metric.value, metric.rating);

    // Flush if batch size reached
    if (this.metrics.length >= this.batchSize) {
      this.flush();
    }
  }

  private initCustomMetrics() {
    // Track page load time
    if (typeof window !== 'undefined' && window.performance) {
      window.addEventListener('load', () => {
        setTimeout(() => {
          const perfData = window.performance.timing;
          const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;

          this.trackCustomMetric('page_load_time', pageLoadTime);
          this.trackCustomMetric('dom_content_loaded',
            perfData.domContentLoadedEventEnd - perfData.navigationStart
          );
          this.trackCustomMetric('time_to_interactive',
            perfData.domInteractive - perfData.navigationStart
          );
        }, 0);
      });
    }
  }

  public trackCustomMetric(name: string, value: number, metadata?: Record<string, any>) {
    const metric: CustomMetric = {
      name,
      value,
      timestamp: Date.now(),
      metadata,
    };

    this.customMetrics.push(metric);
    console.debug('[Custom Metric]', name, value);
  }

  public trackBundleSize(size: number) {
    this.trackCustomMetric('bundle_size', size);
  }

  public trackApiCall(endpoint: string, duration: number, status: number) {
    this.trackCustomMetric('api_call_duration', duration, {
      endpoint,
      status,
    });
  }

  public trackComponentRender(componentName: string, duration: number) {
    this.trackCustomMetric('component_render', duration, {
      component: componentName,
    });
  }

  private startFlushTimer() {
    this.flushTimer = setInterval(() => {
      this.flush();
    }, this.flushInterval);
  }

  private async flush() {
    if (this.metrics.length === 0 && this.customMetrics.length === 0) {
      return;
    }

    const payload = {
      webVitals: [...this.metrics],
      customMetrics: [...this.customMetrics],
      userAgent: navigator.userAgent,
      url: window.location.href,
      timestamp: Date.now(),
    };

    // Clear metrics
    this.metrics = [];
    this.customMetrics = [];

    try {
      // Get API base URL
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
      const metricsEndpoint = `${apiUrl}/metrics/frontend`;

      // Use sendBeacon for reliability (works even when page is closing)
      if (navigator.sendBeacon) {
        const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
        navigator.sendBeacon(metricsEndpoint, blob);
      } else {
        // Fallback to fetch
        await fetch(metricsEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          keepalive: true,
        });
      }
    } catch (error) {
      console.error('[Performance] Failed to send metrics:', error);
    }
  }

  public destroy() {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }
    this.flush();
  }
}

export const performanceMonitor = new PerformanceMonitor();
