import { Prisma } from '@prisma/client';

/**
 * Query optimization utilities for Prisma
 */

/**
 * Standard user select fields (minimal)
 */
export const userSelectMinimal = {
  id: true,
  username: true,
  avatar: true,
  status: true,
} as const;

/**
 * Standard user select fields (with profile)
 */
export const userSelectProfile = {
  id: true,
  username: true,
  email: true,
  avatar: true,
  bio: true,
  status: true,
  customStatus: true,
  createdAt: true,
} as const;

/**
 * Standard server select fields
 */
export const serverSelectMinimal = {
  id: true,
  name: true,
  icon: true,
  ownerId: true,
} as const;

/**
 * Standard channel select fields
 */
export const channelSelectMinimal = {
  id: true,
  serverId: true,
  name: true,
  type: true,
  position: true,
} as const;

/**
 * Standard message select fields
 */
export const messageSelectMinimal = {
  id: true,
  channelId: true,
  userId: true,
  content: true,
  createdAt: true,
  editedAt: true,
} as const;

/**
 * Pagination helper for cursor-based pagination
 */
export interface CursorPaginationOptions {
  cursor?: string;
  limit?: number;
  orderBy?: any;
}

export interface CursorPaginationResult<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

/**
 * Build cursor pagination query
 */
export function buildCursorPagination<T extends { id: string }>(
  options: CursorPaginationOptions
): {
  take: number;
  skip: number;
  cursor?: { id: string };
  orderBy: any;
} {
  const { cursor, limit = 50, orderBy = { createdAt: 'desc' } } = options;
  const take = Math.min(limit, 100); // Max 100 items

  return {
    take: take + 1, // Fetch one extra to check if there are more
    skip: cursor ? 1 : 0,
    ...(cursor && { cursor: { id: cursor } }),
    orderBy,
  };
}

/**
 * Process cursor pagination result
 */
export function processCursorPagination<T extends { id: string }>(
  items: T[],
  limit: number
): CursorPaginationResult<T> {
  const hasMore = items.length > limit;
  const resultItems = hasMore ? items.slice(0, -1) : items;
  const nextCursor = hasMore ? resultItems[resultItems.length - 1]?.id : null;

  return {
    items: resultItems,
    nextCursor,
    hasMore,
  };
}

/**
 * Offset pagination helper
 */
export interface OffsetPaginationOptions {
  page?: number;
  limit?: number;
}

export interface OffsetPaginationResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/**
 * Build offset pagination query
 */
export function buildOffsetPagination(options: OffsetPaginationOptions): {
  take: number;
  skip: number;
} {
  const { page = 1, limit = 50 } = options;
  const take = Math.min(limit, 100); // Max 100 items
  const skip = (page - 1) * take;

  return { take, skip };
}

/**
 * Batch query helper to avoid N+1 queries
 */
export async function batchQuery<T, K extends keyof T>(
  items: T[],
  key: K,
  queryFn: (ids: T[K][]) => Promise<any[]>
): Promise<Map<T[K], any>> {
  const ids = items.map((item) => item[key]);
  const uniqueIds = [...new Set(ids)];

  const results = await queryFn(uniqueIds);

  const resultMap = new Map();
  results.forEach((result) => {
    resultMap.set(result.id, result);
  });

  return resultMap;
}

/**
 * Query performance hints
 */
export const QueryHints = {
  /**
   * Use for queries that should return quickly
   */
  FAST: {
    // Limit results
    take: 50,
  },

  /**
   * Use for queries that might be slow
   */
  SLOW: {
    // Add timeout hint (implementation depends on database)
    // This is a placeholder for future implementation
  },
};
