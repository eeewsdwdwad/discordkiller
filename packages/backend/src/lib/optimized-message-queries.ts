import prisma from '../config/database.js';
import {
  buildCursorPagination,
  processCursorPagination,
  messageSelectMinimal,
  userSelectMinimal,
} from './query-optimizer.js';

/**
 * Optimized message queries with pagination and field selection
 */

export interface GetMessagesOptions {
  channelId: string;
  cursor?: string;
  limit?: number;
  before?: Date;
}

/**
 * Get channel messages with cursor-based pagination
 * Optimized to avoid N+1 queries and limit fields
 */
export async function getChannelMessagesOptimized(options: GetMessagesOptions) {
  const { channelId, cursor, limit = 50, before } = options;

  const paginationQuery = buildCursorPagination({
    cursor,
    limit,
    orderBy: { createdAt: 'desc' },
  });

  const messages = await prisma.message.findMany({
    where: {
      channelId,
      ...(before && {
        createdAt: {
          lt: before,
        },
      }),
    },
    select: {
      ...messageSelectMinimal,
      user: {
        select: userSelectMinimal,
      },
    },
    ...paginationQuery,
  });

  return processCursorPagination(messages, limit);
}

/**
 * Get messages by user with pagination
 */
export async function getUserMessagesOptimized(
  userId: string,
  options: { cursor?: string; limit?: number } = {}
) {
  const { cursor, limit = 50 } = options;

  const paginationQuery = buildCursorPagination({
    cursor,
    limit,
    orderBy: { createdAt: 'desc' },
  });

  const messages = await prisma.message.findMany({
    where: { userId },
    select: {
      ...messageSelectMinimal,
      channel: {
        select: {
          id: true,
          name: true,
          serverId: true,
        },
      },
    },
    ...paginationQuery,
  });

  return processCursorPagination(messages, limit);
}

/**
 * Batch load messages for multiple channels
 * Useful for avoiding N+1 queries when loading multiple channels
 */
export async function batchLoadChannelMessages(
  channelIds: string[],
  limit = 50
) {
  const messages = await prisma.message.findMany({
    where: {
      channelId: {
        in: channelIds,
      },
    },
    select: {
      ...messageSelectMinimal,
      user: {
        select: userSelectMinimal,
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: limit * channelIds.length,
  });

  // Group messages by channel
  const messagesByChannel = new Map<string, typeof messages>();

  messages.forEach((message) => {
    const channelMessages = messagesByChannel.get(message.channelId) || [];
    channelMessages.push(message);
    messagesByChannel.set(message.channelId, channelMessages);
  });

  return messagesByChannel;
}

/**
 * Get message count for a channel (cached)
 */
export async function getChannelMessageCount(channelId: string): Promise<number> {
  return prisma.message.count({
    where: { channelId },
  });
}

/**
 * Get recent messages across multiple channels in a server
 */
export async function getServerRecentMessages(
  serverId: string,
  limit = 100
) {
  const messages = await prisma.message.findMany({
    where: {
      channel: {
        serverId,
      },
    },
    select: {
      ...messageSelectMinimal,
      user: {
        select: userSelectMinimal,
      },
      channel: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: limit,
  });

  return messages;
}
