# Advanced Rate Limiting Documentation

## Overview

NEXUS implements a sophisticated distributed rate limiting system using Redis as the backing store. The system provides multiple layers of protection with tier-based limits, endpoint-specific limits, and IP-based throttling.

## Architecture

### Components

1. **Redis Store**: Distributed rate limit storage using `rate-limit-redis`
2. **Tier-Based Limiting**: Different limits based on subscription tier
3. **Endpoint-Specific Limiting**: Custom limits for sensitive operations
4. **IP-Based Limiting**: Protection against DDoS and abuse
5. **Prometheus Metrics**: Real-time monitoring and alerting

### Rate Limit Tiers

| Tier | Requests/Minute | Use Case |
|------|----------------|----------|
| FREE | 100 | Free users |
| PRO | 500 | Pro subscribers |
| PRO_PLUS | 1000 | Premium subscribers |

### Endpoint-Specific Limits

| Endpoint | Limit | Window | Purpose |
|----------|-------|--------|---------|
| Message Send | 5 requests | 1 second | Prevent spam |
| File Upload | 10 requests | 1 hour | Prevent abuse |
| Server Create | 10 requests | 1 day | Prevent mass creation |

## Implementation

### Middleware Stack

```typescript
// IP-based rate limiting (first line of defense)
app.use('/api/', createIpRateLimiter(60 * 1000, 200));

// Add rate limit headers
app.use('/api/', rateLimitHeaders);

// Tier-based rate limiting (requires authentication)
app.use('/api/', createTierRateLimiter('api'));

// Endpoint-specific rate limiting
router.post('/messages', authenticate, createEndpointRateLimiter('messageSend'), createMessage);
```

### Rate Limit Headers

All rate-limited responses include standard headers:

- `RateLimit-Limit`: Maximum requests allowed
- `RateLimit-Remaining`: Requests remaining in current window
- `RateLimit-Reset`: Unix timestamp when limit resets
- `X-RateLimit-Tier`: User's subscription tier

### Response Format

When rate limit is exceeded:

```json
{
  "error": "Too many requests",
  "message": "Rate limit exceeded. Please try again later.",
  "retryAfter": 45
}
```

HTTP Status: `429 Too Many Requests`

## API Endpoints

### Get Rate Limit Status

```
GET /api/rate-limits/me
Authorization: Bearer <token>
```

Response:
```json
{
  "tier": "PRO",
  "limits": {
    "windowMs": 60000,
    "max": 500
  },
  "endpoints": {
    "messageSend": { "windowMs": 1000, "max": 5 },
    "fileUpload": { "windowMs": 3600000, "max": 10 },
    "serverCreate": { "windowMs": 86400000, "max": 10 }
  }
}
```

### Clear Rate Limits (Admin)

```
DELETE /api/rate-limits/users/:userId
Authorization: Bearer <admin-token>
```

### Get Configuration

```
GET /api/rate-limits/config
```

## Monitoring

### Prometheus Metrics

1. **rate_limit_hits_total**: Counter of rate limit checks
   - Labels: `tier`, `endpoint`, `limited`

2. **rate_limit_check_duration_seconds**: Histogram of check duration
   - Labels: `tier`

### Grafana Dashboard

Monitor rate limiting with these queries:

```promql
# Rate limit hit rate by tier
rate(rate_limit_hits_total{limited="true"}[5m])

# Rate limit check latency
histogram_quantile(0.95, rate(rate_limit_check_duration_seconds_bucket[5m]))
```

## Configuration

### Environment Variables

```env
REDIS_URL=redis://localhost:6379
```

### Customizing Limits

Edit `RATE_LIMIT_CONFIG` in `advanced-rate-limit.ts`:

```typescript
export const RATE_LIMIT_CONFIG = {
  tiers: {
    FREE: { windowMs: 60000, max: 100 },
    PRO: { windowMs: 60000, max: 500 },
    PRO_PLUS: { windowMs: 60000, max: 1000 },
  },
  endpoints: {
    messageSend: { windowMs: 1000, max: 5 },
    // Add custom endpoints here
  },
};
```

## Premium Features

### PRO_PLUS Benefits

- 10x higher rate limits (1000 req/min)
- Priority processing
- Bypass certain non-critical limits
- Enhanced monitoring

### Implementation

```typescript
// Check if user is premium
const tier = getUserTier(req);
if (tier === SubscriptionTier.PRO_PLUS) {
  // Apply premium benefits
}
```

## Testing

### Unit Tests

```bash
pnpm test advanced-rate-limit.test.ts
```

### Integration Tests

```bash
pnpm test advanced-rate-limit.integration.test.ts
```

### Load Testing

Test rate limits under load:

```bash
# Install k6
brew install k6

# Run load test
k6 run tests/load/rate-limit.js
```

## Troubleshooting

### Redis Connection Issues

If Redis is unavailable, the system falls back to in-memory rate limiting:

```
WARN: Redis not connected, falling back to memory store
```

### Rate Limit Not Applied

1. Check middleware order in `app.ts`
2. Verify Redis connection
3. Check user authentication
4. Review logs for errors

### False Positives

If legitimate users are being rate limited:

1. Check their subscription tier
2. Review endpoint-specific limits
3. Consider increasing limits for that tier
4. Use admin endpoint to clear limits

## Best Practices

1. **Layer Defense**: Use multiple rate limiting strategies
2. **Monitor Metrics**: Set up alerts for unusual patterns
3. **Graceful Degradation**: Fall back to memory store if Redis fails
4. **Clear Communication**: Provide helpful error messages
5. **Premium Incentives**: Use rate limits to encourage upgrades

## Security Considerations

1. **DDoS Protection**: IP-based limiting prevents basic attacks
2. **Account Enumeration**: Rate limit auth endpoints
3. **Resource Exhaustion**: Endpoint limits prevent abuse
4. **Distributed Attacks**: Redis store works across instances

## Future Enhancements

- [ ] Dynamic rate limits based on system load
- [ ] Machine learning for anomaly detection
- [ ] Geographic rate limiting
- [ ] Custom rate limits per user
- [ ] Rate limit exemption API
