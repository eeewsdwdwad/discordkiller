import prisma from '../../config/database.js';
import { logger } from '../../utils/logger.js';
import { Server as SocketServer } from 'socket.io';

/**
 * Event reminder service
 * Checks for upcoming events and sends reminders
 */
export class EventReminderService {
  private io: SocketServer;
  private checkInterval: NodeJS.Timeout | null = null;

  constructor(io: SocketServer) {
    this.io = io;
  }

  /**
   * Start the reminder service
   */
  start() {
    // Check every minute
    this.checkInterval = setInterval(() => {
      this.checkUpcomingEvents();
    }, 60000);

    logger.info('Event reminder service started');
  }

  /**
   * Stop the reminder service
   */
  stop() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    logger.info('Event reminder service stopped');
  }

  /**
   * Check for upcoming events and send reminders
   */
  private async checkUpcomingEvents() {
    try {
      const now = new Date();
      const fifteenMinutes = new Date(now.getTime() + 15 * 60000);
      const oneHour = new Date(now.getTime() + 60 * 60000);
      const oneDay = new Date(now.getTime() + 24 * 60 * 60000);
      const fiveMinutes = new Date(now.getTime() + 5 * 60000);

      // Find events starting soon
      const upcomingEvents = await prisma.event.findMany({
        where: {
          startTime: {
            gte: now,
            lte: oneDay,
          },
        },
        include: {
          server: true,
          channel: true,
          rsvps: {
            where: {
              status: {
                in: ['INTERESTED', 'GOING'],
              },
            },
            include: {
              user: true,
            },
          },
        },
      });

      for (const event of upcomingEvents) {
        const timeUntilStart = event.startTime.getTime() - now.getTime();
        const minutesUntilStart = Math.floor(timeUntilStart / 60000);

        // Send reminders at specific intervals
        if (this.shouldSendReminder(minutesUntilStart, 5)) {
          await this.sendEventStarting(event);
        } else if (this.shouldSendReminder(minutesUntilStart, 15)) {
          await this.sendReminder(event, '15 minutes');
        } else if (this.shouldSendReminder(minutesUntilStart, 60)) {
          await this.sendReminder(event, '1 hour');
        } else if (this.shouldSendReminder(minutesUntilStart, 1440)) {
          await this.sendReminder(event, '1 day');
        }
      }
    } catch (error) {
      logger.error('Error checking upcoming events:', error);
    }
  }

  /**
   * Check if we should send a reminder for this time interval
   */
  private shouldSendReminder(minutesUntilStart: number, targetMinutes: number): boolean {
    // Send reminder if we're within 1 minute of the target
    return minutesUntilStart >= targetMinutes && minutesUntilStart < targetMinutes + 1;
  }

  /**
   * Send event starting notification (5 minutes before)
   */
  private async sendEventStarting(event: any) {
    try {
      // Emit socket event to server room
      this.io.to(`server:${event.serverId}`).emit('event:starting', {
        id: event.id,
        name: event.name,
        startTime: event.startTime,
        channelId: event.channelId,
      });

      // Create notifications for users who RSVP'd
      for (const rsvp of event.rsvps) {
        await prisma.notification.create({
          data: {
            userId: rsvp.userId,
            type: 'EVENT_STARTING',
            title: 'Event Starting Soon',
            body: `"${event.name}" is starting in 5 minutes!`,
            data: {
              eventId: event.id,
              serverId: event.serverId,
              channelId: event.channelId,
            },
          },
        });

        // Emit notification to user
        this.io.to(`user:${rsvp.userId}`).emit('notification', {
          type: 'EVENT_STARTING',
          title: 'Event Starting Soon',
          body: `"${event.name}" is starting in 5 minutes!`,
          data: {
            eventId: event.id,
            serverId: event.serverId,
          },
        });
      }

      logger.info(`Sent starting notification for event: ${event.id}`);
    } catch (error) {
      logger.error('Error sending event starting notification:', error);
    }
  }

  /**
   * Send event reminder notification
   */
  private async sendReminder(event: any, timeframe: string) {
    try {
      // Create notifications for users who RSVP'd
      for (const rsvp of event.rsvps) {
        await prisma.notification.create({
          data: {
            userId: rsvp.userId,
            type: 'EVENT_REMINDER',
            title: 'Event Reminder',
            body: `"${event.name}" is starting in ${timeframe}`,
            data: {
              eventId: event.id,
              serverId: event.serverId,
              channelId: event.channelId,
            },
          },
        });

        // Emit notification to user
        this.io.to(`user:${rsvp.userId}`).emit('notification', {
          type: 'EVENT_REMINDER',
          title: 'Event Reminder',
          body: `"${event.name}" is starting in ${timeframe}`,
          data: {
            eventId: event.id,
            serverId: event.serverId,
          },
        });
      }

      logger.info(`Sent ${timeframe} reminder for event: ${event.id}`);
    } catch (error) {
      logger.error('Error sending event reminder:', error);
    }
  }
}
