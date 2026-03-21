import prisma from '../../config/database.js';
import { Server as SocketIOServer } from 'socket.io';

export interface CreateNotificationData {
  userId: string;
  type: string;
  title: string;
  body: string;
  data?: any;
}

export class NotificationService {
  private io: SocketIOServer;

  constructor(io: SocketIOServer) {
    this.io = io;
  }

  /**
   * Create a notification and emit it via Socket.IO
   */
  async createNotification(data: CreateNotificationData) {
    const notification = await prisma.notification.create({
      data: {
        userId: data.userId,
        type: data.type,
        title: data.title,
        body: data.body,
        data: data.data || {},
      },
    });

    // Emit notification to user
    this.io.to(`user:${data.userId}`).emit('notification:new', notification);

    return notification;
  }

  /**
   * Check if user should receive notification based on settings
   */
  async shouldNotify(
    userId: string,
    serverId?: string,
    channelId?: string
  ): Promise<boolean> {
    // Check if user is muted
    const settings = await this.getEffectiveSettings(userId, serverId, channelId);

    if (settings.muteUntil && settings.muteUntil > new Date()) {
      return false;
    }

    if (settings.level === 'NONE') {
      return false;
    }

    return settings.desktopEnabled;
  }

  /**
   * Get effective notification settings (channel > server > global)
   */
  async getEffectiveSettings(
    userId: string,
    serverId?: string,
    channelId?: string
  ) {
    // Try channel-specific settings first
    if (channelId) {
      const channelSettings = await prisma.notificationSettings.findUnique({
        where: {
          userId_serverId_channelId: {
            userId,
            serverId: serverId || null,
            channelId,
          },
        },
      });
      if (channelSettings) return channelSettings;
    }

    // Try server-specific settings
    if (serverId) {
      const serverSettings = await prisma.notificationSettings.findUnique({
        where: {
          userId_serverId_channelId: {
            userId,
            serverId,
            channelId: null,
          },
        },
      });
      if (serverSettings) return serverSettings;
    }

    // Fall back to global settings
    const globalSettings = await prisma.notificationSettings.findUnique({
      where: {
        userId_serverId_channelId: {
          userId,
          serverId: null,
          channelId: null,
        },
      },
    });

    if (globalSettings) return globalSettings;

    // Default settings
    return {
      level: 'ALL' as const,
      keywords: [],
      muteUntil: null,
      soundEnabled: true,
      desktopEnabled: true,
    };
  }

  /**
   * Check if message contains user mention
   */
  containsMention(content: string, username: string, userId: string): boolean {
    return (
      content.includes(`@${username}`) ||
      content.includes(`@${userId}`) ||
      content.includes('@everyone') ||
      content.includes('@here')
    );
  }

  /**
   * Check if message contains any keywords
   */
  containsKeyword(content: string, keywords: string[]): boolean {
    const lowerContent = content.toLowerCase();
    return keywords.some((keyword) =>
      lowerContent.includes(keyword.toLowerCase())
    );
  }

  /**
   * Process message for notifications
   */
  async processMessageNotification(
    message: any,
    channel: any,
    serverId: string
  ) {
    // Get all server members except the message author
    const members = await prisma.serverMember.findMany({
      where: {
        serverId,
        userId: { not: message.userId },
      },
      include: {
        user: true,
      },
    });

    for (const member of members) {
      const settings = await this.getEffectiveSettings(
        member.userId,
        serverId,
        channel.id
      );

      // Check if muted
      if (settings.muteUntil && settings.muteUntil > new Date()) {
        continue;
      }

      if (settings.level === 'NONE') {
        continue;
      }

      let shouldNotify = false;
      let notificationType = 'message';

      // Check for mentions
      const hasMention = this.containsMention(
        message.content,
        member.user.username,
        member.userId
      );

      if (hasMention) {
        shouldNotify = true;
        notificationType = 'mention';
      } else if (settings.level === 'ALL') {
        shouldNotify = true;
      }

      // Check for keywords
      if (
        settings.keywords.length > 0 &&
        this.containsKeyword(message.content, settings.keywords)
      ) {
        shouldNotify = true;
        notificationType = 'keyword';
      }

      if (shouldNotify && settings.desktopEnabled) {
        await this.createNotification({
          userId: member.userId,
          type: notificationType,
          title: `#${channel.name}`,
          body: `${message.user.username}: ${message.content.substring(0, 100)}`,
          data: {
            serverId,
            channelId: channel.id,
            messageId: message.id,
          },
        });
      }
    }
  }
}
