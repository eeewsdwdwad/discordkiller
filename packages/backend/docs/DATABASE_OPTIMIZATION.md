# Database Optimization Guide

This document describes the database optimizations implemented in NEXUS to improve query performance and reduce latency.

## Overview

The optimization strategy includes:
1. **Database Indexes** - Strategic indexes on frequently queried columns
2. **Query Optimization** - Optimized Prisma queries with field selection
3. **Redis Caching** - Caching frequently accessed data
4. **Connection Pooling** - Efficient database connection management
5. **Query Monitoring** - Slow query logging and metrics

## 1. Database Indexes

### Added Indexes

```sql
-- User indexes
CREATE INDEX "users_status_idx" ON "users"("status");
CREATE INDEX "users_email_idx" ON "users"("email");

-- Server indexes
CREATE INDEX "servers_owner_id_idx" ON "servers"("owner_id");

-- ServerMember indexes (composite for common queries)
CREATE INDEX "server_members_server_id_user_id_idx" ON "server_members"("server_id", "user_id");
CREATE INDEX "server_members_user_id_idx" ON "server_members"("user_id");

-- Channel indexes
CREATE INDEX "channels_server_id_idx" ON "channels"("server_id");
CREATE INDEX "channels_server_id_type_idx" ON "channels"("server_id", "type");

-- Message indexes (composite for pagination)
CREATE INDEX "messages_channel_id_created_at_idx" ON "messages"("channel_id", "created_at");
CREATE INDEX "messages_user_id_created_at_idx" ON "messages"("user_id", "created_at");

-- VoiceSession indexes
CREATE INDEX "voice_sessions_channel_id_left_at_idx" ON "voice_sessions"("channel_id", "left_at");
CREATE INDEX "voice_sessions_user_id_idx" ON "voice_sessions"("user_id");

-- Invite indexes
CREATE INDEX "invites_server_id_idx" ON "invites"("server_id");
CREATE INDEX "invites_expires_at_idx" ON "invites"("expires_at");

-- Role indexes
CREATE INDEX "roles_server_id_idx" ON "roles"("server_id");
```

### Index Strategy

- **Composite indexes** for queries with multiple WHERE conditions
- **Covering indexes** for frequently accessed columns
- **Partial indexes** for filtered queries (e.g., active users)

## 2. Query Optimization

### Field Selection

Always use `select` to limit returned fields:

```typescript
// ❌ Bad - Returns all fields
const user = await prisma.user.findUnique({
  where: { id: userId }
});

// ✅ Good - Returns only needed fields
const user = await prisma.user.findUnique({
  where: { id: userId },
  select: userSelectMinimal
});
```

### Pagination

Use cursor-based pagination for better performance:

```typescript
import { getChannelMessagesOptimized } from '../lib/optimized-message-queries.js';

const result = await getChannelMessagesOptimized({
  channelId,
  cursor: lastMessageId,
  limit: 50
});
```

### Avoiding N+1 Queries

Use `include` or batch queries:

```typescript
// ❌ Bad - N+1 query
const messages = await prisma.message.findMany({ where: { channelId } });
for (const message of messages) {
  const user = await prisma.user.findUnique({ where: { id: message.userId } });
}

// ✅ Good - Single query with include
const messages = await prisma.message.findMany({
  where: { channelId },
  include: {
    user: {
      select: userSelectMinimal
    }
  }
});
```

## 3. Redis Caching

### Cache Service

Use the `CacheService` for caching:

```typescript
import { CacheService, CacheKeys } from '../lib/cache.js';

// Get with caching
const user = await CacheService.wrap(
  CacheKeys.user(userId),
  async () => {
    return prisma.user.findUnique({
      where: { id: userId },
      select: userSelectProfile
    });
  },
  { ttl: 300, prefix: 'user' }
);
```

### Cached Queries

Use pre-built cached query functions:

```typescript
import { getCachedUser, getCachedServer } from '../lib/cached-queries.js';

const user = await getCachedUser(userId);
const server = await getCachedServer(serverId);
```

### Cache Invalidation

Invalidate cache when data changes:

```typescript
import { invalidateUserCache, invalidateServerCache } from '../lib/cached-queries.js';

// After updating user
await prisma.user.update({ where: { id: userId }, data: { ... } });
await invalidateUserCache(userId);

// After updating server
await prisma.server.update({ where: { id: serverId }, data: { ... } });
await invalidateServerCache(serverId);
```

### Cache TTL

Default TTL is 5 minutes (300 seconds). Adjust based on data volatility:

- **User profiles**: 5 minutes
- **Server data**: 5 minutes
- **Channel lists**: 5 minutes
- **Static data**: 1 hour

## 4. Connection Pooling

PostgreSQL connection pooling is configured in the environment:

```env
# Connection pool size (default: 10)
DATABASE_URL="postgresql://user:pass@host:5432/db?connection_limit=20&pool_timeout=20"
```

### Recommended Settings

- **Development**: `connection_limit=10`
- **Production**: `connection_limit=20-50` (based on load)
- **Pool timeout**: `pool_timeout=20` (seconds)

## 5. Query Monitoring

### Slow Query Logging

Queries slower than 100ms are automatically logged:

```typescript
// Configured in src/config/database.ts
prisma.$use(slowQueryLogger);
```

View logs:
```bash
tail -f logs/app.log | grep "Slow query"
```

### Query Metrics

View query metrics via API:

```bash
GET /api/metrics/queries
```

Response:
```json
{
  "metrics": {
    "User.findUnique": {
      "count": 150,
      "avgDuration": 12,
      "maxDuration": 45
    },
    "Message.findMany": {
      "count": 500,
      "avgDuration": 85,
      "maxDuration": 250
    }
  }
}
```

## Best Practices

### 1. Always Use Field Selection

```typescript
// Use predefined selects
import { userSelectMinimal, serverSelectMinimal } from '../lib/query-optimizer.js';
```

### 2. Implement Pagination

```typescript
// Use cursor-based pagination for infinite scroll
import { buildCursorPagination, processCursorPagination } from '../lib/query-optimizer.js';
```

### 3. Cache Frequently Accessed Data

```typescript
// Cache user profiles, server data, channel lists
import { getCachedUser, getCachedServer } from '../lib/cached-queries.js';
```

### 4. Batch Related Queries

```typescript
// Use Promise.all for independent queries
const [user, server, channels] = await Promise.all([
  getCachedUser(userId),
  getCachedServer(serverId),
  getCachedServerChannels(serverId)
]);
```

### 5. Monitor Query Performance

```typescript
// Check slow query logs regularly
// Review query metrics dashboard
// Optimize queries that exceed 100ms
```

## Performance Targets

- **Simple queries**: < 10ms
- **Complex queries**: < 50ms
- **Paginated queries**: < 100ms
- **Cache hit rate**: > 80%

## Troubleshooting

### Slow Queries

1. Check slow query logs
2. Verify indexes are being used
3. Review query execution plan
4. Consider adding more specific indexes

### Cache Issues

1. Verify Redis is running
2. Check cache hit/miss rates
3. Ensure cache invalidation is working
4. Review TTL settings

### Connection Pool Exhaustion

1. Increase `connection_limit`
2. Check for connection leaks
3. Ensure proper connection cleanup
4. Monitor active connections

## Migration

To apply the database indexes:

```bash
cd packages/backend
npx prisma migrate dev --name add_database_indexes
```

## Monitoring

Monitor database performance:

```bash
# Query metrics
curl http://localhost:3001/api/metrics/queries

# Redis stats
redis-cli INFO stats

# PostgreSQL stats
psql -c "SELECT * FROM pg_stat_statements ORDER BY total_time DESC LIMIT 10;"
```
