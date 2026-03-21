import { PrismaClient } from '@prisma/client';
import { startOfDay, subDays } from 'date-fns';
import { logger } from '../../utils/logger.js';

const prisma = new PrismaClient();

export class MetricsService {
  // Collect daily metrics for all servers
  async collectDailyMetrics() {
    try {
      const yesterday = startOfDay(subDays(new Date(), 1));
      const today = startOfDay(new Date());

      logger.info('Collecting daily metrics', { date: yesterday.toISOString() });

      const servers = await prisma.server.findMany({
        select: { id: true },
      });

      for (const server of servers) {
        await this.collectServerMetrics(server.id, yesterday, today);
      }

      logger.info('Metrics collection completed', { serverCount: servers.length });
    } catch (error) {
      logger.error('Failed to collect daily metrics', { error });
      throw error;
    }
  }

  // Collect metrics for a specific server
  async collectServerMetrics(serverId: string, startDate: Date, endDate: Date) {
    try {
      // Count total members
      const memberCount = await prisma.serverMember.count({
        where: { serverId },
      });

      // Count new members
      const newMembers = await prisma.serverMember.count({
        where: {
          serverId,
          joinedAt: { gte: startDate, lt: endDate },
        },
      });

      // Count active members (sent at least one message)
      const activeMembers = await prisma.message.groupBy({
        by: ['userId'],
        where: {
          channel: { serverId },
          createdAt: { gte: startDate, lt: endDate },
        },
      });

      // Count messages
      const messageCount = await prisma.message.count({
        where: {
          channel: { serverId },
          createdAt: { gte: startDate, lt: endDate },
        },
      });

      // Calculate voice minutes
      const voiceSessions = await prisma.voiceSession.findMany({
        where: {
          channel: { serverId },
          joinedAt: { lt: endDate },
          OR: [
            { leftAt: { gte: startDate } },
            { leftAt: null },
          ],
        },
        select: {
          joinedAt: true,
          leftAt: true,
        },
      });

      let voiceMinutes = 0;
      for (const session of voiceSessions) {
        const sessionStart = session.joinedAt > startDate ? session.joinedAt : startDate;
        const sessionEnd = session.leftAt && session.leftAt < endDate ? session.leftAt : endDate;
        const minutes = Math.floor((sessionEnd.getTime() - sessionStart.getTime()) / 60000);
        voiceMinutes += minutes;
      }

      // Calculate members who left (approximate based on member count change)
      const previousMetric = await prisma.serverMetric.findFirst({
        where: {
          serverId,
          date: { lt: startDate },
        },
        orderBy: { date: 'desc' },
      });

      const leftMembers = previousMetric
        ? Math.max(0, previousMetric.memberCount + newMembers - memberCount)
        : 0;

      // Upsert metric
      await prisma.serverMetric.upsert({
        where: {
          serverId_date: {
            serverId,
            date: startDate,
          },
        },
        create: {
          serverId,
          date: startDate,
          memberCount,
          activeMembers: activeMembers.length,
          messageCount,
          voiceMinutes,
          newMembers,
          leftMembers,
        },
        update: {
          memberCount,
          activeMembers: activeMembers.length,
          messageCount,
          voiceMinutes,
          newMembers,
          leftMembers,
        },
      });

      logger.debug('Metrics collected for server', { serverId });
    } catch (error) {
      logger.error('Failed to collect metrics for server', { error, serverId });
      throw error;
    }
  }
}
