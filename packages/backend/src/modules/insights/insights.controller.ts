import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { startOfDay, subDays, endOfDay } from 'date-fns';
import { logger } from '../../utils/logger.js';

const prisma = new PrismaClient();

export class InsightsController {
  // Get overall server insights
  async getServerInsights(req: Request, res: Response) {
    try {
      const { id: serverId } = req.params;
      const userId = (req as any).user.id;
      const days = parseInt(req.query.days as string) || 30;

      // Verify user has access to server
      const member = await prisma.serverMember.findUnique({
        where: { serverId_userId: { serverId, userId } },
      });

      if (!member) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const startDate = startOfDay(subDays(new Date(), days));
      const endDate = endOfDay(new Date());

      // Get metrics for the period
      const metrics = await prisma.serverMetric.findMany({
        where: {
          serverId,
          date: { gte: startDate, lte: endDate },
        },
        orderBy: { date: 'asc' },
      });

      // Get current stats
      const currentMembers = await prisma.serverMember.count({
        where: { serverId },
      });

      const todayMessages = await prisma.message.count({
        where: {
          channel: { serverId },
          createdAt: { gte: startOfDay(new Date()) },
        },
      });

      // Calculate active members (sent message in last 7 days)
      const activeMembers7d = await prisma.message.groupBy({
        by: ['userId'],
        where: {
          channel: { serverId },
          createdAt: { gte: subDays(new Date(), 7) },
        },
      });

      const activeMembers30d = await prisma.message.groupBy({
        by: ['userId'],
        where: {
          channel: { serverId },
          createdAt: { gte: subDays(new Date(), 30) },
        },
      });

      // Calculate growth rate
      const oldestMetric = metrics[0];
      const latestMetric = metrics[metrics.length - 1];
      const growthRate = oldestMetric
        ? ((latestMetric?.memberCount || currentMembers) - oldestMetric.memberCount) / oldestMetric.memberCount * 100
        : 0;

      res.json({
        currentStats: {
          totalMembers: currentMembers,
          activeMembers7d: activeMembers7d.length,
          activeMembers30d: activeMembers30d.length,
          todayMessages,
        },
        growthRate: growthRate.toFixed(2),
        metrics,
      });
    } catch (error) {
      logger.error('Failed to fetch server insights', { error, serverId: req.params.id });
      res.status(500).json({ error: 'Failed to fetch insights' });
    }
  }

  // Get member growth data
  async getMemberGrowth(req: Request, res: Response) {
    try {
      const { id: serverId } = req.params;
      const userId = (req as any).user.id;
      const days = parseInt(req.query.days as string) || 30;

      const member = await prisma.serverMember.findUnique({
        where: { serverId_userId: { serverId, userId } },
      });

      if (!member) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const startDate = startOfDay(subDays(new Date(), days));

      const metrics = await prisma.serverMetric.findMany({
        where: {
          serverId,
          date: { gte: startDate },
        },
        orderBy: { date: 'asc' },
        select: {
          date: true,
          memberCount: true,
          newMembers: true,
          leftMembers: true,
        },
      });

      res.json({ growth: metrics });
    } catch (error) {
      logger.error('Failed to fetch member growth', { error, serverId: req.params.id });
      res.status(500).json({ error: 'Failed to fetch member growth' });
    }
  }

  // Get activity metrics
  async getActivityMetrics(req: Request, res: Response) {
    try {
      const { id: serverId } = req.params;
      const userId = (req as any).user.id;
      const days = parseInt(req.query.days as string) || 30;

      const member = await prisma.serverMember.findUnique({
        where: { serverId_userId: { serverId, userId } },
      });

      if (!member) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const startDate = startOfDay(subDays(new Date(), days));

      // Get message activity by day
      const metrics = await prisma.serverMetric.findMany({
        where: {
          serverId,
          date: { gte: startDate },
        },
        orderBy: { date: 'asc' },
        select: {
          date: true,
          messageCount: true,
          voiceMinutes: true,
          activeMembers: true,
        },
      });

      // Get most active channels
      const activeChannels = await prisma.message.groupBy({
        by: ['channelId'],
        where: {
          channel: { serverId },
          createdAt: { gte: startDate },
        },
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      });

      const channelDetails = await prisma.channel.findMany({
        where: {
          id: { in: activeChannels.map(c => c.channelId) },
        },
        select: { id: true, name: true, type: true },
      });

      const channelsWithCounts = activeChannels.map(ac => ({
        ...channelDetails.find(cd => cd.id === ac.channelId),
        messageCount: ac._count.id,
      }));

      // Get peak activity hours
      const messages = await prisma.$queryRaw<Array<{ hour: number; count: bigint }>>`
        SELECT EXTRACT(HOUR FROM created_at) as hour, COUNT(*) as count
        FROM messages m
        JOIN channels c ON m.channel_id = c.id
        WHERE c.server_id = ${serverId}
        AND m.created_at >= ${startDate}
        GROUP BY hour
        ORDER BY hour
      `;

      const peakHours = messages.map(m => ({
        hour: Number(m.hour),
        count: Number(m.count),
      }));

      res.json({
        metrics,
        activeChannels: channelsWithCounts,
        peakHours,
      });
    } catch (error) {
      logger.error('Failed to fetch activity metrics', { error, serverId: req.params.id });
      res.status(500).json({ error: 'Failed to fetch activity metrics' });
    }
  }

  // Get engagement metrics
  async getEngagementMetrics(req: Request, res: Response) {
    try {
      const { id: serverId } = req.params;
      const userId = (req as any).user.id;
      const days = parseInt(req.query.days as string) || 30;

      const member = await prisma.serverMember.findUnique({
        where: { serverId_userId: { serverId, userId } },
      });

      if (!member) {
        return res.status(403).json({ error: 'Access denied' });
      }

      const startDate = subDays(new Date(), days);

      // Get most active members
      const activeMembers = await prisma.message.groupBy({
        by: ['userId'],
        where: {
          channel: { serverId },
          createdAt: { gte: startDate },
        },
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      });

      const memberDetails = await prisma.user.findMany({
        where: {
          id: { in: activeMembers.map(m => m.userId) },
        },
        select: { id: true, username: true, avatar: true },
      });

      const membersWithCounts = activeMembers.map(am => ({
        ...memberDetails.find(md => md.id === am.userId),
        messageCount: am._count.id,
      }));

      // Calculate engagement score
      const totalMembers = await prisma.serverMember.count({
        where: { serverId },
      });

      const activeCount = await prisma.message.groupBy({
        by: ['userId'],
        where: {
          channel: { serverId },
          createdAt: { gte: startDate },
        },
      });

      const engagementRate = (activeCount.length / totalMembers) * 100;

      // Get reaction stats
      const reactionCount = await prisma.reaction.count({
        where: {
          message: {
            channel: { serverId },
          },
          createdAt: { gte: startDate },
        },
      });

      const messageCount = await prisma.message.count({
        where: {
          channel: { serverId },
          createdAt: { gte: startDate },
        },
      });

      const reactionsPerMessage = messageCount > 0 ? reactionCount / messageCount : 0;

      res.json({
        activeMembers: membersWithCounts,
        engagementRate: engagementRate.toFixed(2),
        reactionsPerMessage: reactionsPerMessage.toFixed(2),
        totalMessages: messageCount,
        totalReactions: reactionCount,
      });
    } catch (error) {
      logger.error('Failed to fetch engagement metrics', { error, serverId: req.params.id });
      res.status(500).json({ error: 'Failed to fetch engagement metrics' });
    }
  }

  // Get retention analysis
  async getRetentionAnalysis(req: Request, res: Response) {
    try {
      const { id: serverId } = req.params;
      const userId = (req as any).user.id;

      const member = await prisma.serverMember.findUnique({
        where: { serverId_userId: { serverId, userId } },
      });

      if (!member) {
        return res.status(403).json({ error: 'Access denied' });
      }

      // 7-day retention
      const sevenDaysAgo = subDays(new Date(), 7);
      const fourteenDaysAgo = subDays(new Date(), 14);

      const membersSevenDaysAgo = await prisma.serverMember.findMany({
        where: {
          serverId,
          joinedAt: { lte: sevenDaysAgo, gte: fourteenDaysAgo },
        },
        select: { userId: true },
      });

      const activeInLast7Days = await prisma.message.groupBy({
        by: ['userId'],
        where: {
          channel: { serverId },
          userId: { in: membersSevenDaysAgo.map(m => m.userId) },
          createdAt: { gte: sevenDaysAgo },
        },
      });

      const retention7d = membersSevenDaysAgo.length > 0
        ? (activeInLast7Days.length / membersSevenDaysAgo.length) * 100
        : 0;

      // 30-day retention
      const thirtyDaysAgo = subDays(new Date(), 30);
      const sixtyDaysAgo = subDays(new Date(), 60);

      const membersThirtyDaysAgo = await prisma.serverMember.findMany({
        where: {
          serverId,
          joinedAt: { lte: thirtyDaysAgo, gte: sixtyDaysAgo },
        },
        select: { userId: true },
      });

      const activeInLast30Days = await prisma.message.groupBy({
        by: ['userId'],
        where: {
          channel: { serverId },
          userId: { in: membersThirtyDaysAgo.map(m => m.userId) },
          createdAt: { gte: thirtyDaysAgo },
        },
      });

      const retention30d = membersThirtyDaysAgo.length > 0
        ? (activeInLast30Days.length / membersThirtyDaysAgo.length) * 100
        : 0;

      // Churn rate (members who left in last 30 days)
      const currentMembers = await prisma.serverMember.count({
        where: { serverId },
      });

      const metrics = await prisma.serverMetric.findMany({
        where: {
          serverId,
          date: { gte: thirtyDaysAgo },
        },
        orderBy: { date: 'asc' },
      });

      const totalLeft = metrics.reduce((sum, m) => sum + m.leftMembers, 0);
      const churnRate = currentMembers > 0 ? (totalLeft / currentMembers) * 100 : 0;

      res.json({
        retention7d: retention7d.toFixed(2),
        retention30d: retention30d.toFixed(2),
        churnRate: churnRate.toFixed(2),
        cohortData: {
          sevenDays: {
            total: membersSevenDaysAgo.length,
            retained: activeInLast7Days.length,
          },
          thirtyDays: {
            total: membersThirtyDaysAgo.length,
            retained: activeInLast30Days.length,
          },
        },
      });
    } catch (error) {
      logger.error('Failed to fetch retention analysis', { error, serverId: req.params.id });
      res.status(500).json({ error: 'Failed to fetch retention analysis' });
    }
  }
}
