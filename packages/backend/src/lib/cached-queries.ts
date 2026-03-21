import prisma from '../config/database.js';
import { CacheService, CacheKeys } from './cache.js';
import { userSelectProfile, serverSelectMinimal, channelSelectMinimal } from './query-optimizer.js';

/**
 * Cached database queries with Redis
 */

/**
 * Get user by ID with caching
 */
export async function getCachedUser(userId: string) {
  return CacheService.wrap(
    CacheKeys.user(userId),
    async () => {
      return prisma.user.findUnique({
        where: { id: userId },
        select: userSelectProfile,
      });
    },
    { ttl: 300, prefix: 'user' }
  );
}

/**
 * Get server by ID with caching
 */
export async function getCachedServer(serverId: string) {
  return CacheService.wrap(
    CacheKeys.server(serverId),
    async () => {
      return prisma.server.findUnique({
        where: { id: serverId },
        select: {
          ...serverSelectMinimal,
          createdAt: true,
          updatedAt: true,
        },
      });
    },
    { ttl: 300, prefix: 'server' }
  );
}

/**
 * Get server channels with caching
 */
export async function getCachedServerChannels(serverId: string) {
  return CacheService.wrap(
    CacheKeys.serverChannels(serverId),
    async () => {
      return prisma.channel.findMany({
        where: { serverId },
        select: channelSelectMinimal,
        orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
      });
    },
    { ttl: 300, prefix: 'server' }
  );
}

/**
 * Get server members with caching
 */
export async function getCachedServerMembers(serverId: string) {
  return CacheService.wrap(
    CacheKeys.serverMembers(serverId),
    async () => {
      return prisma.serverMember.findMany({
        where: { serverId },
        select: {
          id: true,
          userId: true,
          role: true,
          joinedAt: true,
          user: {
            select: {
              id: true,
              username: true,
              avatar: true,
              status: true,
            },
          },
        },
      });
    },
    { ttl: 300, prefix: 'server' }
  );
}

/**
 * Get server member with caching
 */
export async function getCachedServerMember(serverId: string, userId: string) {
  return CacheService.wrap(
    CacheKeys.serverMember(serverId, userId),
    async () => {
      return prisma.serverMember.findFirst({
        where: { serverId, userId },
        select: {
          id: true,
          userId: true,
          serverId: true,
          role: true,
          joinedAt: true,
        },
      });
    },
    { ttl: 300, prefix: 'server' }
  );
}

/**
 * Get channel by ID with caching
 */
export async function getCachedChannel(channelId: string) {
  return CacheService.wrap(
    CacheKeys.channel(channelId),
    async () => {
      return prisma.channel.findUnique({
        where: { id: channelId },
        select: {
          ...channelSelectMinimal,
          createdAt: true,
          updatedAt: true,
        },
      });
    },
    { ttl: 300, prefix: 'channel' }
  );
}

/**
 * Invalidate user cache
 */
export async function invalidateUserCache(userId: string) {
  await CacheService.del(CacheKeys.user(userId), 'user');
  await CacheService.del(CacheKeys.userProfile(userId), 'user');
}

/**
 * Invalidate server cache
 */
export async function invalidateServerCache(serverId: string) {
  await CacheService.del(CacheKeys.server(serverId), 'server');
  await CacheService.del(CacheKeys.serverChannels(serverId), 'server');
  await CacheService.del(CacheKeys.serverMembers(serverId), 'server');
  await CacheService.delPattern(`server:member:${serverId}:*`);
}

/**
 * Invalidate channel cache
 */
export async function invalidateChannelCache(channelId: string, serverId?: string) {
  await CacheService.del(CacheKeys.channel(channelId), 'channel');

  if (serverId) {
    await CacheService.del(CacheKeys.serverChannels(serverId), 'server');
  }
}
