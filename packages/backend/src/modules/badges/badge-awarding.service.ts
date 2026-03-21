import prisma from '../../config/database.js';
import { logger } from '../../utils/logger.js';

export class BadgeAwardingService {
  // Award a badge to a user if they don't already have it
  static async awardBadge(userId: string, badgeId: string): Promise<boolean> {
    try {
      // Check if user already has this badge
      const existingBadge = await prisma.userBadge.findUnique({
        where: {
          userId_badgeId: {
            userId,
            badgeId,
          },
        },
      });

      if (existingBadge) {
        return false; // Already has badge
      }

      await prisma.userBadge.create({
        data: {
          userId,
          badgeId,
        },
      });

      logger.info('Badge awarded', { userId, badgeId });
      return true;
    } catch (error) {
      logger.error('Failed to award badge', { error, userId, badgeId });
      return false;
    }
  }

  // Check and award achievement badges based on user activity
  static async checkAchievements(userId: string): Promise<void> {
    try {
      // Get user stats
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
          messages: { select: { id: true } },
          ownedServers: { select: { id: true } },
          serverMembers: { select: { id: true } },
          friendships: {
            where: { status: 'ACCEPTED' },
            select: { id: true }
          },
        },
      });

      if (!user) return;

      // Get all achievement badges
      const achievementBadges = await prisma.badge.findMany({
        where: { type: 'ACHIEVEMENT' },
      });

      // Check for "First Message" achievement
      const firstMessageBadge = achievementBadges.find(b => b.name === 'First Message');
      if (firstMessageBadge && user.messages.length >= 1) {
        await this.awardBadge(userId, firstMessageBadge.id);
      }

      // Check for "Chatty" achievement (100 messages)
      const chattyBadge = achievementBadges.find(b => b.name === 'Chatty');
      if (chattyBadge && user.messages.length >= 100) {
        await this.awardBadge(userId, chattyBadge.id);
      }

      // Check for "Server Creator" achievement
      const serverCreatorBadge = achievementBadges.find(b => b.name === 'Server Creator');
      if (serverCreatorBadge && user.ownedServers.length >= 1) {
        await this.awardBadge(userId, serverCreatorBadge.id);
      }

      // Check for "Social Butterfly" achievement (10 friends)
      const socialButterflyBadge = achievementBadges.find(b => b.name === 'Social Butterfly');
      if (socialButterflyBadge && user.friendships.length >= 10) {
        await this.awardBadge(userId, socialButterflyBadge.id);
      }

      // Check for "Early Adopter" achievement (account older than 30 days)
      const earlyAdopterBadge = achievementBadges.find(b => b.name === 'Early Adopter');
      if (earlyAdopterBadge) {
        const accountAge = Date.now() - user.createdAt.getTime();
        const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;
        if (accountAge >= thirtyDaysInMs) {
          await this.awardBadge(userId, earlyAdopterBadge.id);
        }
      }
    } catch (error) {
      logger.error('Failed to check achievements', { error, userId });
    }
  }

  // Award platform badges (staff, verified, partner)
  static async awardPlatformBadge(userId: string, badgeName: string): Promise<boolean> {
    try {
      const badge = await prisma.badge.findFirst({
        where: {
          name: badgeName,
          type: 'PLATFORM',
        },
      });

      if (!badge) {
        logger.warn('Platform badge not found', { badgeName });
        return false;
      }

      return await this.awardBadge(userId, badge.id);
    } catch (error) {
      logger.error('Failed to award platform badge', { error, userId, badgeName });
      return false;
    }
  }

  // Award server-specific badge
  static async awardServerBadge(userId: string, serverId: string, badgeName: string): Promise<boolean> {
    try {
      // Check if user is member of the server
      const membership = await prisma.serverMember.findUnique({
        where: {
          serverId_userId: {
            serverId,
            userId,
          },
        },
      });

      if (!membership) {
        return false;
      }

      // Find or create server badge
      let badge = await prisma.badge.findFirst({
        where: {
          name: `${badgeName} (Server: ${serverId})`,
          type: 'SERVER',
        },
      });

      if (!badge) {
        // Create server badge if it doesn't exist
        badge = await prisma.badge.create({
          data: {
            name: `${badgeName} (Server: ${serverId})`,
            description: `Server-specific badge: ${badgeName}`,
            icon: '🏆',
            type: 'SERVER',
          },
        });
      }

      return await this.awardBadge(userId, badge.id);
    } catch (error) {
      logger.error('Failed to award server badge', { error, userId, serverId, badgeName });
      return false;
    }
  }
}
