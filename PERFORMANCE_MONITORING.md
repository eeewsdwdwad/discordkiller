# Performance Monitoring Implementation

## Overview

Comprehensive performance monitoring has been implemented for NEXUS, covering both frontend and backend with Real User Monitoring (RUM), error tracking, and performance budgets.

## Components Implemented

### Frontend Monitoring

#### 1. Web Vitals Tracking (`packages/frontend/src/lib/performance.ts`)
- **Core Web Vitals**:
  - LCP (Largest Contentful Paint)
  - FID (First Input Delay)
  - CLS (Cumulative Layout Shift)
  - FCP (First Contentful Paint)
  - TTFB (Time to First Byte)

- **Custom Metrics**:
  - Page load time
  - DOM content loaded time
  - Time to Interactive
  - Bundle size
  - API call duration
  - Component render time

- **Features**:
  - Automatic batching (sends every 10 metrics or 30 seconds)
  - Uses `sendBeacon` API for reliability
  - Tracks metrics even when page is closing

#### 2. Error Tracking (`packages/frontend/src/lib/error-tracking.ts`)
- Global error handler for uncaught errors
- Unhandled promise rejection tracking
- Component error boundaries
- Contextual error information
- Severity levels (error, warning, info)

#### 3. Error Boundary Component (`packages/frontend/src/components/ErrorBoundary.tsx`)
- React error boundary for catching component errors
- User-friendly error display
- Automatic error reporting
- Page refresh option

#### 4. Performance Hooks (`packages/frontend/src/hooks/usePerformance.ts`)
- `usePerformance(componentName)` - Track component render time
- `useApiPerformance()` - Track API call performance

#### 5. Enhanced API Client (`packages/frontend/src/lib/api-client.ts`)
- Automatic API call performance tracking
- Request/response timing
- Error tracking for failed requests
- Integration with performance monitor

### Backend Monitoring

#### 1. Metrics Routes (`packages/backend/src/routes/metrics.routes.ts`)
- `/metrics` - Prometheus metrics endpoint
- `/metrics/frontend` - Frontend performance metrics collection
- `/metrics/errors` - Frontend error tracking

#### 2. Existing Metrics Infrastructure
- HTTP request duration and count (`middleware/metrics.middleware.ts`)
- Database query performance (`utils/metrics-prisma.ts`)
- Redis operation performance (`utils/metrics-redis.ts`)
- WebSocket connection and message tracking (`utils/metrics.ts`)
- WebSocket performance monitoring (`utils/websocket-performance.ts`)

### Performance Budgets

#### Bundle Size (`packages/shared/src/performance-budgets.ts`)
- Main bundle: 500KB
- Vendor bundle: 300KB
- Total: 800KB

#### API Response Time
- p50: < 200ms
- p95: < 500ms
- p99: < 1000ms

#### Database Query Time
- p50: < 50ms
- p95: < 100ms
- p99: < 200ms

#### Redis Operations
- p50: < 10ms
- p95: < 50ms
- p99: < 100ms

#### Page Load Time
- Target: < 3 seconds
- Warning: > 2.5 seconds

#### Core Web Vitals
- **LCP**: < 2.5s (good), < 4s (needs improvement)
- **FID**: < 100ms (good), < 300ms (needs improvement)
- **CLS**: < 0.1 (good), < 0.25 (needs improvement)
- **FCP**: < 1.8s (good), < 3s (needs improvement)
- **TTFB**: < 800ms (good), < 1.8s (needs improvement)

## Usage

### Frontend

#### Automatic Monitoring
Performance monitoring is automatically initialized in `main.tsx`:

```typescript
import { performanceMonitor } from './lib/performance';
import { errorTracker } from './lib/error-tracking';
```

#### Track Component Performance
```typescript
import { usePerformance } from './hooks/usePerformance';

function MyComponent() {
  usePerformance('MyComponent');
  // Component code...
}
```

#### Track Custom Metrics
```typescript
import { performanceMonitor } from './lib/performance';

// Track custom metric
performanceMonitor.trackCustomMetric('custom_action', 1234, {
  userId: 'user-123',
  action: 'button_click'
});

// Track bundle size
performanceMonitor.trackBundleSize(512000);
```

#### Manual Error Tracking
```typescript
import { errorTracker } from './lib/error-tracking';

try {
  // Code that might throw
} catch (error) {
  errorTracker.captureException(error, {
    context: 'user_action',
    userId: user.id
  });
}

// Log messages
errorTracker.captureMessage('Important event', 'info', {
  eventType: 'user_login'
});
```

### Backend

#### Access Metrics
```bash
# Prometheus metrics
curl http://localhost:3000/metrics

# Health check
curl http://localhost:3000/health
```

#### WebSocket Performance
```typescript
import { WebSocketPerformanceMonitor } from './utils/websocket-performance';

const wsMonitor = new WebSocketPerformanceMonitor(io);
const metrics = wsMonitor.getMetrics(socketId);
```

## Testing

Run the performance monitoring test:

```bash
./test-performance.sh
```

This will:
1. Check backend health
2. Test Prometheus metrics endpoint
3. Test frontend metrics collection
4. Test error tracking
5. Display performance budgets

## Monitoring Stack Integration

The performance metrics integrate with the existing monitoring stack:

- **Prometheus**: Scrapes `/metrics` endpoint
- **Grafana**: Visualizes metrics in dashboards
- **Loki**: Aggregates logs including performance data

Start the monitoring stack:
```bash
./start-monitoring.sh
```

Access dashboards:
- Grafana: http://localhost:3001 (admin/admin)
- Prometheus: http://localhost:9090

## Bundle Analysis

Build the frontend with bundle analysis:

```bash
cd packages/frontend
pnpm build
```

View the bundle analysis report:
```bash
open dist/stats.html
```

## Performance Budget Enforcement

The build process will warn if bundles exceed budgets. Check the build output for warnings.

## Best Practices

1. **Component Performance**: Use `usePerformance` hook for expensive components
2. **API Calls**: API performance is tracked automatically
3. **Error Boundaries**: Wrap route components in ErrorBoundary
4. **Custom Metrics**: Track business-critical user actions
5. **Regular Monitoring**: Review Grafana dashboards weekly
6. **Budget Compliance**: Keep bundle sizes under budget limits

## Metrics Collected

### Frontend
- Core Web Vitals (LCP, FID, CLS, FCP, TTFB)
- Page load time
- Time to Interactive
- API call duration and status
- Component render time
- Bundle size
- JavaScript errors
- Unhandled promise rejections

### Backend
- HTTP request duration and count
- Database query duration and count
- Redis operation duration and count
- WebSocket connections (active count)
- WebSocket message count
- Memory usage (heap, RSS)
- CPU usage
- Active users, servers, channels

## Troubleshooting

### Metrics Not Appearing
1. Check backend is running: `curl http://localhost:3000/health`
2. Check browser console for errors
3. Verify network requests to `/metrics/frontend`

### High Bundle Size
1. Run bundle analyzer: `pnpm build` in frontend
2. Review `dist/stats.html`
3. Consider code splitting or lazy loading

### Performance Issues
1. Check Grafana dashboards
2. Review slow API endpoints in logs
3. Check database query performance
4. Monitor Redis operation times

## Future Enhancements

- [ ] Sentry integration for advanced error tracking
- [ ] Real-time performance alerts
- [ ] Performance regression testing in CI/CD
- [ ] User session replay
- [ ] Custom performance dashboards per feature
