import prisma from '../../config/database.js';
import { logger } from '../../utils/logger.js';

interface MessageContext {
  content: string;
  userId: string;
  channelId: string;
  serverId: string;
  mentions: string[];
  links: string[];
}

interface AutoModResult {
  shouldBlock: boolean;
  triggeredRules: Array<{
    ruleId: string;
    ruleName: string;
    type: string;
    actions: any;
  }>;
}

// Track user activity for spam detection
const userMessageTimestamps = new Map<string, number[]>();
const userJoinTimestamps = new Map<string, number[]>();

/**
 * AutoMod Service
 * Handles automated moderation including spam detection, keyword filtering,
 * mention spam, link blacklisting, and raid protection.
 */
export class AutoModService {
  /**
   * Check a message against all active automod rules
   */
  async checkMessage(context: MessageContext): Promise<AutoModResult> {
    const result: AutoModResult = {
      shouldBlock: false,
      triggeredRules: [],
    };

    try {
      // Get all active automod rules for the server
      const rules = await prisma.autoModRule.findMany({
        where: {
          serverId: context.serverId,
          enabled: true,
        },
      });

      // Check if user is exempt from any rules
      const member = await prisma.serverMember.findUnique({
        where: {
          serverId_userId: {
            serverId: context.serverId,
            userId: context.userId,
          },
        },
      });

      // Get user's roles (for now, just check if they're admin/owner)
      const isExempt = member?.role === 'ADMIN' || member?.role === 'OWNER';

      for (const rule of rules) {
        // Skip if user has exempt role
        if (isExempt && rule.exemptRoles.length > 0) {
          continue;
        }

        let triggered = false;

        switch (rule.type) {
          case 'KEYWORD':
            triggered = this.checkKeywordFilter(context.content, rule.config);
            break;
          case 'SPAM':
            triggered = this.checkSpam(context.userId, rule.config);
            break;
          case 'MENTION_SPAM':
            triggered = this.checkMentionSpam(context.mentions, rule.config);
            break;
          case 'LINK':
            triggered = this.checkLinks(context.links, rule.config);
            break;
          case 'CAPS':
            triggered = this.checkCaps(context.content, rule.config);
            break;
          case 'EMOJI_SPAM':
            triggered = this.checkEmojiSpam(context.content, rule.config);
            break;
        }

        if (triggered) {
          result.shouldBlock = true;
          result.triggeredRules.push({
            ruleId: rule.id,
            ruleName: rule.name,
            type: rule.type,
            actions: rule.actions,
          });
        }
      }
    } catch (error) {
      logger.error('AutoMod check failed', { error, context });
    }

    return result;
  }

  /**
   * Check for keyword violations using regex patterns
   */
  private checkKeywordFilter(content: string, config: any): boolean {
    const { keywords = [], useRegex = false } = config;
    const lowerContent = content.toLowerCase();

    for (const keyword of keywords) {
      if (useRegex) {
        try {
          const regex = new RegExp(keyword, 'i');
          if (regex.test(content)) {
            return true;
          }
        } catch (error) {
          logger.error('Invalid regex pattern', { keyword, error });
        }
      } else {
        if (lowerContent.includes(keyword.toLowerCase())) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Check for spam (rapid message posting)
   */
  private checkSpam(userId: string, config: any): boolean {
    const { maxMessages = 5, timeWindow = 5000 } = config; // 5 messages in 5 seconds
    const now = Date.now();
    const key = userId;

    // Get or initialize user's message timestamps
    if (!userMessageTimestamps.has(key)) {
      userMessageTimestamps.set(key, []);
    }

    const timestamps = userMessageTimestamps.get(key)!;

    // Remove old timestamps outside the time window
    const recentTimestamps = timestamps.filter((ts) => now - ts < timeWindow);
    recentTimestamps.push(now);

    // Update the map
    userMessageTimestamps.set(key, recentTimestamps);

    // Clean up old entries periodically
    if (Math.random() < 0.01) {
      this.cleanupTimestamps();
    }

    return recentTimestamps.length > maxMessages;
  }

  /**
   * Check for mention spam
   */
  private checkMentionSpam(mentions: string[], config: any): boolean {
    const { maxMentions = 10 } = config;
    return mentions.length > maxMentions;
  }

  /**
   * Check for blacklisted links
   */
  private checkLinks(links: string[], config: any): boolean {
    const { blacklist = [], blockAll = false } = config;

    if (blockAll && links.length > 0) {
      return true;
    }

    for (const link of links) {
      for (const blacklisted of blacklist) {
        if (link.includes(blacklisted)) {
          return true;
        }
      }
    }

    return false;
  }

  /**
   * Check for excessive caps
   */
  private checkCaps(content: string, config: any): boolean {
    const { minLength = 10, maxCapsPercentage = 70 } = config;

    if (content.length < minLength) {
      return false;
    }

    const letters = content.replace(/[^a-zA-Z]/g, '');
    if (letters.length === 0) {
      return false;
    }

    const caps = content.replace(/[^A-Z]/g, '');
    const capsPercentage = (caps.length / letters.length) * 100;

    return capsPercentage > maxCapsPercentage;
  }

  /**
   * Check for emoji spam
   */
  private checkEmojiSpam(content: string, config: any): boolean {
    const { maxEmojis = 10 } = config;

    // Count Unicode emojis and custom emoji syntax
    const emojiRegex = /(\p{Emoji_Presentation}|\p{Emoji}\uFE0F|<:[a-zA-Z0-9_]+:\d+>)/gu;
    const matches = content.match(emojiRegex);

    return matches ? matches.length > maxEmojis : false;
  }

  /**
   * Check for raid (rapid user joins)
   */
  async checkRaid(serverId: string, config: any): Promise<boolean> {
    const { maxJoins = 20, timeWindow = 60000 } = config; // 20 joins in 1 minute
    const now = Date.now();

    if (!userJoinTimestamps.has(serverId)) {
      userJoinTimestamps.set(serverId, []);
    }

    const timestamps = userJoinTimestamps.get(serverId)!;
    const recentJoins = timestamps.filter((ts) => now - ts < timeWindow);

    return recentJoins.length > maxJoins;
  }

  /**
   * Record a user join for raid detection
   */
  recordUserJoin(serverId: string): void {
    const now = Date.now();

    if (!userJoinTimestamps.has(serverId)) {
      userJoinTimestamps.set(serverId, []);
    }

    const timestamps = userJoinTimestamps.get(serverId)!;
    timestamps.push(now);
    userJoinTimestamps.set(serverId, timestamps);
  }

  /**
   * Execute moderation actions
   */
  async executeActions(
    serverId: string,
    userId: string,
    channelId: string,
    messageId: string | null,
    actions: any,
    reason: string,
    io: any
  ): Promise<void> {
    try {
      const actionList = Array.isArray(actions) ? actions : [actions];

      for (const action of actionList) {
        switch (action.type) {
          case 'DELETE':
            if (messageId) {
              await prisma.message.delete({
                where: { id: messageId },
              });
              io.to(`channel:${channelId}`).emit('message:delete', { id: messageId });
            }
            break;

          case 'WARN':
            await this.warnUser(serverId, userId, reason);
            break;

          case 'TIMEOUT':
            await this.timeoutUser(serverId, userId, action.duration || 300, reason);
            break;

          case 'KICK':
            await this.kickUser(serverId, userId, reason);
            break;

          case 'BAN':
            await this.banUser(serverId, userId, reason);
            break;
        }
      }
    } catch (error) {
      logger.error('Failed to execute automod actions', { error, serverId, userId });
    }
  }

  /**
   * Warn a user
   */
  private async warnUser(serverId: string, userId: string, reason: string): Promise<void> {
    await prisma.modAction.create({
      data: {
        serverId,
        userId,
        moderatorId: null, // AutoMod
        type: 'warn',
        reason,
      },
    });

    // TODO: Send DM to user
    logger.info('User warned by AutoMod', { serverId, userId, reason });
  }

  /**
   * Timeout a user (temporary ban)
   */
  private async timeoutUser(
    serverId: string,
    userId: string,
    duration: number,
    reason: string
  ): Promise<void> {
    await prisma.modAction.create({
      data: {
        serverId,
        userId,
        moderatorId: null,
        type: 'timeout',
        reason,
        duration,
      },
    });

    // TODO: Implement actual timeout mechanism
    logger.info('User timed out by AutoMod', { serverId, userId, duration, reason });
  }

  /**
   * Kick a user from the server
   */
  private async kickUser(serverId: string, userId: string, reason: string): Promise<void> {
    await prisma.serverMember.delete({
      where: {
        serverId_userId: {
          serverId,
          userId,
        },
      },
    });

    await prisma.modAction.create({
      data: {
        serverId,
        userId,
        moderatorId: null,
        type: 'kick',
        reason,
      },
    });

    logger.info('User kicked by AutoMod', { serverId, userId, reason });
  }

  /**
   * Ban a user from the server
   */
  private async banUser(serverId: string, userId: string, reason: string): Promise<void> {
    await prisma.serverMember.delete({
      where: {
        serverId_userId: {
          serverId,
          userId,
        },
      },
    });

    await prisma.modAction.create({
      data: {
        serverId,
        userId,
        moderatorId: null,
        type: 'ban',
        reason,
      },
    });

    // TODO: Add to ban list to prevent rejoining
    logger.info('User banned by AutoMod', { serverId, userId, reason });
  }

  /**
   * Clean up old timestamps to prevent memory leaks
   */
  private cleanupTimestamps(): void {
    const now = Date.now();
    const maxAge = 60000; // 1 minute

    for (const [key, timestamps] of userMessageTimestamps.entries()) {
      const recent = timestamps.filter((ts) => now - ts < maxAge);
      if (recent.length === 0) {
        userMessageTimestamps.delete(key);
      } else {
        userMessageTimestamps.set(key, recent);
      }
    }

    for (const [key, timestamps] of userJoinTimestamps.entries()) {
      const recent = timestamps.filter((ts) => now - ts < maxAge);
      if (recent.length === 0) {
        userJoinTimestamps.delete(key);
      } else {
        userJoinTimestamps.set(key, recent);
      }
    }
  }

  /**
   * Extract mentions from message content
   */
  extractMentions(content: string): string[] {
    const mentionRegex = /@(\w+)/g;
    const matches = content.match(mentionRegex);
    return matches || [];
  }

  /**
   * Extract links from message content
   */
  extractLinks(content: string): string[] {
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const matches = content.match(urlRegex);
    return matches || [];
  }
}

export const autoModService = new AutoModService();
