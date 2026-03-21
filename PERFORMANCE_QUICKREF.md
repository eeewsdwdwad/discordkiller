# Performance Monitoring Quick Reference

## Frontend Usage

### Automatic Tracking
Performance monitoring is automatically initialized. No setup needed!

### Track Component Performance
```typescript
import { usePerformance } from './hooks/usePerformance';

function MyComponent() {
  usePerformance('MyComponent');
  return <div>...</div>;
}
```

### Track Custom Metrics
```typescript
import { performanceMonitor } from './lib/performance';

performanceMonitor.trackCustomMetric('action_name', duration, {
  metadata: 'optional'
});
```

### Track Errors
```typescript
import { errorTracker } from './lib/error-tracking';

try {
  // risky code
} catch (error) {
  errorTracker.captureException(error, { context: 'info' });
}
```

## Backend Endpoints

- `GET /metrics` - Prometheus metrics
- `POST /metrics/frontend` - Frontend performance data
- `POST /metrics/errors` - Frontend error tracking
- `GET /health` - Health check

## Testing

```bash
./test-performance.sh
```

## Build with Bundle Analysis

```bash
cd packages/frontend
pnpm build:analyze
```

Opens `dist/stats.html` with bundle visualization.

## Performance Budgets

- Bundle: 500KB (main), 300KB (vendor)
- API p95: < 500ms
- DB p95: < 100ms
- Page load: < 3s
- LCP: < 2.5s
- FID: < 100ms
- CLS: < 0.1

## Monitoring Stack

```bash
./start-monitoring.sh
```

- Grafana: http://localhost:3001
- Prometheus: http://localhost:9090

## Documentation

See `PERFORMANCE_MONITORING.md` for full details.
