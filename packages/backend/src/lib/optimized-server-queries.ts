import prisma from '../config/database.js';
import {
  serverSelectMinimal,
  channelSelectMinimal,
  userSelectMinimal,
} from './query-optimizer.js';

/**
 * Optimized server queries to avoid N+1 problems
 */

/**
 * Get user's servers with member count
 * Optimized to fetch all data in minimal queries
 */
export async function getUserServersOptimized(userId: string) {
  const serverMembers = await prisma.serverMember.findMany({
    where: { userId },
    select: {
      server: {
        select: {
          ...serverSelectMinimal,
          createdAt: true,
          _count: {
            select: {
              members: true,
              channels: true,
            },
          },
        },
      },
      role: true,
      joinedAt: true,
    },
    orderBy: {
      joinedAt: 'desc',
    },
  });

  return serverMembers.map((sm) => ({
    ...sm.server,
    memberCount: sm.server._count.members,
    channelCount: sm.server._count.channels,
    userRole: sm.role,
    joinedAt: sm.joinedAt,
  }));
}

/**
 * Get server with full details (channels, members, roles)
 * Optimized single query with all relations
 */
export async function getServerFullOptimized(serverId: string, userId: string) {
  // First check if user is a member
  const member = await prisma.serverMember.findFirst({
    where: { serverId, userId },
    select: { role: true },
  });

  if (!member) {
    return null;
  }

  const server = await prisma.server.findUnique({
    where: { id: serverId },
    select: {
      ...serverSelectMinimal,
      createdAt: true,
      updatedAt: true,
      channels: {
        select: channelSelectMinimal,
        orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
      },
      members: {
        select: {
          id: true,
          userId: true,
          role: true,
          joinedAt: true,
          user: {
            select: userSelectMinimal,
          },
        },
        take: 100, // Limit members to avoid huge payloads
      },
      roles: {
        select: {
          id: true,
          name: true,
          color: true,
          permissions: true,
          position: true,
        },
        orderBy: { position: 'desc' },
      },
      _count: {
        select: {
          members: true,
          channels: true,
        },
      },
    },
  });

  if (!server) {
    return null;
  }

  return {
    ...server,
    userRole: member.role,
    memberCount: server._count.members,
    channelCount: server._count.channels,
  };
}

/**
 * Get server members with pagination
 */
export async function getServerMembersOptimized(
  serverId: string,
  options: { skip?: number; take?: number } = {}
) {
  const { skip = 0, take = 50 } = options;

  const [members, total] = await Promise.all([
    prisma.serverMember.findMany({
      where: { serverId },
      select: {
        id: true,
        userId: true,
        role: true,
        joinedAt: true,
        user: {
          select: {
            ...userSelectMinimal,
            createdAt: true,
          },
        },
      },
      orderBy: { joinedAt: 'desc' },
      skip,
      take,
    }),
    prisma.serverMember.count({
      where: { serverId },
    }),
  ]);

  return {
    members,
    total,
    hasMore: skip + take < total,
  };
}

/**
 * Check if user is server member (optimized)
 */
export async function isServerMember(
  serverId: string,
  userId: string
): Promise<boolean> {
  const count = await prisma.serverMember.count({
    where: { serverId, userId },
  });

  return count > 0;
}

/**
 * Check if user is server admin or owner (optimized)
 */
export async function isServerAdmin(
  serverId: string,
  userId: string
): Promise<boolean> {
  const member = await prisma.serverMember.findFirst({
    where: {
      serverId,
      userId,
      role: {
        in: ['OWNER', 'ADMIN'],
      },
    },
    select: { id: true },
  });

  return !!member;
}

/**
 * Batch check server membership for multiple servers
 */
export async function batchCheckServerMembership(
  serverIds: string[],
  userId: string
): Promise<Map<string, boolean>> {
  const memberships = await prisma.serverMember.findMany({
    where: {
      serverId: { in: serverIds },
      userId,
    },
    select: { serverId: true },
  });

  const membershipMap = new Map<string, boolean>();
  serverIds.forEach((id) => membershipMap.set(id, false));
  memberships.forEach((m) => membershipMap.set(m.serverId, true));

  return membershipMap;
}
