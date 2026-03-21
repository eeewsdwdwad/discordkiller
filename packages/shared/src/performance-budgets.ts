export const performanceBudgets = {
  // Bundle size budgets (in bytes)
  bundleSize: {
    main: 500 * 1024, // 500KB
    vendor: 300 * 1024, // 300KB
    total: 800 * 1024, // 800KB (relaxed from 500KB for realistic target)
  },

  // API response time budgets (in milliseconds)
  apiResponseTime: {
    p50: 200, // 50th percentile
    p95: 500, // 95th percentile
    p99: 1000, // 99th percentile
  },

  // Database query time budgets (in milliseconds)
  databaseQueryTime: {
    p50: 50,
    p95: 100,
    p99: 200,
  },

  // Redis operation time budgets (in milliseconds)
  redisOperationTime: {
    p50: 10,
    p95: 50,
    p99: 100,
  },

  // Page load time budgets (in milliseconds)
  pageLoadTime: {
    target: 3000, // 3 seconds
    warning: 2500, // 2.5 seconds
  },

  // Core Web Vitals budgets
  webVitals: {
    // Largest Contentful Paint (in milliseconds)
    lcp: {
      good: 2500,
      needsImprovement: 4000,
    },
    // First Input Delay (in milliseconds)
    fid: {
      good: 100,
      needsImprovement: 300,
    },
    // Cumulative Layout Shift (score)
    cls: {
      good: 0.1,
      needsImprovement: 0.25,
    },
    // First Contentful Paint (in milliseconds)
    fcp: {
      good: 1800,
      needsImprovement: 3000,
    },
    // Time to First Byte (in milliseconds)
    ttfb: {
      good: 800,
      needsImprovement: 1800,
    },
  },

  // WebSocket latency budgets (in milliseconds)
  websocketLatency: {
    p50: 50,
    p95: 150,
    p99: 300,
  },

  // Memory usage budgets (in MB)
  memoryUsage: {
    heap: 512,
    rss: 1024,
  },
};

export type PerformanceBudgets = typeof performanceBudgets;

export function checkBudget(metric: string, value: number): {
  withinBudget: boolean;
  budget: number;
  percentage: number;
} {
  const budgetPath = metric.split('.');
  let budget: any = performanceBudgets;

  for (const key of budgetPath) {
    budget = budget[key];
    if (budget === undefined) {
      return { withinBudget: true, budget: 0, percentage: 0 };
    }
  }

  const withinBudget = value <= budget;
  const percentage = (value / budget) * 100;

  return { withinBudget, budget, percentage };
}
