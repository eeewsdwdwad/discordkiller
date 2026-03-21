/**
 * Database Optimization - Quick Start Examples
 *
 * This file demonstrates how to use the new database optimization features.
 */

// ============================================================================
// 1. USING CACHED QUERIES
// ============================================================================

import {
  getCachedUser,
  getCachedServer,
  getCachedServerChannels,
  invalidateUserCache,
  invalidateServerCache
} from '../lib/cached-queries.js';

// Example: Get user with caching (5 min TTL)
async function getUserExample(userId: string) {
  const user = await getCachedUser(userId);
  return user;
}

// Example: Get server with caching
async function getServerExample(serverId: string) {
  const server = await getCachedServer(serverId);
  return server;
}

// Example: Invalidate cache after update
async function updateUserExample(userId: string, data: any) {
  // Update user in database
  await prisma.user.update({ where: { id: userId }, data });

  // Invalidate cache
  await invalidateUserCache(userId);
}

// ============================================================================
// 2. USING OPTIMIZED QUERIES
// ============================================================================

import {
  getUserServersOptimized,
  getServerFullOptimized,
  isServerMember,
  isServerAdmin
} from '../lib/optimized-server-queries.js';

import {
  getChannelMessagesOptimized,
  getUserMessagesOptimized
} from '../lib/optimized-message-queries.js';

// Example: Get user's servers with counts (no N+1 queries)
async function getUserServersExample(userId: string) {
  const servers = await getUserServersOptimized(userId);
  // Returns servers with memberCount, channelCount, userRole
  return servers;
}

// Example: Get server with all data in one query
async function getServerFullExample(serverId: string, userId: string) {
  const server = await getServerFullOptimized(serverId, userId);
  // Returns server with channels, members, roles, counts
  return server;
}

// Example: Get messages with cursor pagination
async function getMessagesExample(channelId: string, cursor?: string) {
  const result = await getChannelMessagesOptimized({
    channelId,
    cursor,
    limit: 50
  });

  // result.items - array of messages
  // result.nextCursor - cursor for next page
  // result.hasMore - boolean

  return result;
}

// Example: Fast membership check
async function checkMembershipExample(serverId: string, userId: string) {
  const isMember = await isServerMember(serverId, userId);
  const isAdmin = await isServerAdmin(serverId, userId);

  return { isMember, isAdmin };
}

// ============================================================================
// 3. USING FIELD SELECTORS
// ============================================================================

import {
  userSelectMinimal,
  userSelectProfile,
  serverSelectMinimal,
  channelSelectMinimal,
  messageSelectMinimal
} from '../lib/query-optimizer.js';
import prisma from '../config/database.js';

// Example: Query with minimal fields
async function getUserMinimalExample(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: userSelectMinimal // Only id, username, avatar, status
  });
  return user;
}

// Example: Query with profile fields
async function getUserProfileExample(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: userSelectProfile // Includes email, bio, customStatus, etc.
  });
  return user;
}

// ============================================================================
// 4. USING PAGINATION HELPERS
// ============================================================================

import {
  buildCursorPagination,
  processCursorPagination,
  buildOffsetPagination
} from '../lib/query-optimizer.js';

// Example: Cursor-based pagination
async function getMessagesPaginatedExample(channelId: string, cursor?: string) {
  const paginationQuery = buildCursorPagination({
    cursor,
    limit: 50,
    orderBy: { createdAt: 'desc' }
  });

  const messages = await prisma.message.findMany({
    where: { channelId },
    select: {
      ...messageSelectMinimal,
      user: { select: userSelectMinimal }
    },
    ...paginationQuery
  });

  return processCursorPagination(messages, 50);
}

// Example: Offset-based pagination
async function getUsersPaginatedExample(page: number = 1) {
  const paginationQuery = buildOffsetPagination({
    page,
    limit: 50
  });

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      select: userSelectMinimal,
      ...paginationQuery
    }),
    prisma.user.count()
  ]);

  return {
    users,
    total,
    page,
    totalPages: Math.ceil(total / 50)
  };
}

// ============================================================================
// 5. USING CACHE SERVICE DIRECTLY
// ============================================================================

import { CacheService, CacheKeys } from '../lib/cache.js';

// Example: Wrap any function with caching
async function getExpensiveDataExample(id: string) {
  return CacheService.wrap(
    `expensive:${id}`,
    async () => {
      // Expensive operation
      const data = await prisma.someModel.findUnique({
        where: { id },
        include: { /* lots of relations */ }
      });
      return data;
    },
    { ttl: 600, prefix: 'data' } // 10 minutes
  );
}

// Example: Manual cache operations
async function manualCacheExample() {
  // Set
  await CacheService.set('my:key', { data: 'value' }, { ttl: 300 });

  // Get
  const value = await CacheService.get('my:key');

  // Delete
  await CacheService.del('my:key');

  // Delete by pattern
  await CacheService.delPattern('my:*');
}

// ============================================================================
// 6. BATCH QUERIES TO AVOID N+1
// ============================================================================

// ❌ BAD: N+1 query problem
async function badExample(channelIds: string[]) {
  const results = [];
  for (const channelId of channelIds) {
    const messages = await prisma.message.findMany({
      where: { channelId },
      take: 10
    });
    results.push(messages);
  }
  return results;
}

// ✅ GOOD: Single query with include
async function goodExample(channelIds: string[]) {
  const messages = await prisma.message.findMany({
    where: { channelId: { in: channelIds } },
    select: {
      ...messageSelectMinimal,
      user: { select: userSelectMinimal },
      channel: { select: channelSelectMinimal }
    },
    take: 10 * channelIds.length
  });

  // Group by channel
  const grouped = new Map();
  messages.forEach(msg => {
    const arr = grouped.get(msg.channelId) || [];
    arr.push(msg);
    grouped.set(msg.channelId, arr);
  });

  return grouped;
}

// ============================================================================
// 7. MONITORING QUERIES
// ============================================================================

// Slow queries are automatically logged when they exceed 100ms
// Check logs: tail -f logs/app.log | grep "Slow query"

// View metrics via API:
// GET /api/metrics/queries

// Example response:
// {
//   "metrics": {
//     "User.findUnique": {
//       "count": 150,
//       "avgDuration": 12,
//       "maxDuration": 45
//     }
//   }
// }

// ============================================================================
// 8. BEST PRACTICES
// ============================================================================

// 1. Always use field selection
const user = await prisma.user.findUnique({
  where: { id: userId },
  select: userSelectMinimal // ✅ Good
});

// 2. Use caching for frequently accessed data
const cachedUser = await getCachedUser(userId); // ✅ Good

// 3. Use optimized queries for complex operations
const servers = await getUserServersOptimized(userId); // ✅ Good

// 4. Invalidate cache when data changes
await prisma.user.update({ where: { id: userId }, data });
await invalidateUserCache(userId); // ✅ Good

// 5. Use pagination for large datasets
const result = await getChannelMessagesOptimized({
  channelId,
  cursor,
  limit: 50
}); // ✅ Good

// 6. Batch related queries
const [user, server, channels] = await Promise.all([
  getCachedUser(userId),
  getCachedServer(serverId),
  getCachedServerChannels(serverId)
]); // ✅ Good

export {
  getUserExample,
  getServerExample,
  updateUserExample,
  getUserServersExample,
  getServerFullExample,
  getMessagesExample,
  checkMembershipExample,
  getUserMinimalExample,
  getUserProfileExample,
  getMessagesPaginatedExample,
  getUsersPaginatedExample,
  getExpensiveDataExample,
  manualCacheExample,
  goodExample
};
