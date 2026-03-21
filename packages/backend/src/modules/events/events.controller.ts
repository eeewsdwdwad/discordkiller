import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';
import { z } from 'zod';

const createEventSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  coverImage: z.string().optional(),
  startTime: z.string().datetime(),
  endTime: z.string().datetime().optional(),
  channelId: z.string().uuid().optional(),
  location: z.string().optional(),
  type: z.enum(['VOICE', 'STAGE', 'EXTERNAL']),
  recurring: z.boolean().default(false),
  recurrence: z.object({
    frequency: z.enum(['DAILY', 'WEEKLY', 'MONTHLY']),
    interval: z.number().min(1).max(365),
    endDate: z.string().datetime().optional(),
  }).optional(),
});

const updateEventSchema = createEventSchema.partial();

const rsvpSchema = z.object({
  status: z.enum(['INTERESTED', 'GOING', 'NOT_GOING']),
});

/**
 * Create a new event in a server
 */
export const createEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { id: serverId } = req.params;
    const data = createEventSchema.parse(req.body);

    // Check if user is a member of the server
    const member = await prisma.serverMember.findUnique({
      where: {
        serverId_userId: {
          serverId,
          userId: req.user!.userId,
        },
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Not a member of this server' });
    }

    // If channelId provided, verify it belongs to the server
    if (data.channelId) {
      const channel = await prisma.channel.findFirst({
        where: {
          id: data.channelId,
          serverId,
        },
      });

      if (!channel) {
        return res.status(404).json({ error: 'Channel not found' });
      }
    }

    const event = await prisma.event.create({
      data: {
        name: data.name,
        description: data.description,
        coverImage: data.coverImage,
        startTime: new Date(data.startTime),
        endTime: data.endTime ? new Date(data.endTime) : null,
        channelId: data.channelId,
        location: data.location,
        type: data.type,
        recurring: data.recurring,
        recurrence: data.recurrence || null,
        serverId,
        creatorId: req.user!.userId,
      },
      include: {
        creator: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        channel: true,
        rsvps: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    // Emit socket event
    const io = req.app.get('io');
    io.to(`server:${serverId}`).emit('event:created', event);

    logger.info(`Event created: ${event.id} in server ${serverId}`);
    res.status(201).json(event);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    logger.error('Error creating event:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
};

/**
 * Get all events for a server
 */
export const getServerEvents = async (req: AuthRequest, res: Response) => {
  try {
    const { id: serverId } = req.params;
    const { upcoming, past } = req.query;

    // Check if user is a member
    const member = await prisma.serverMember.findUnique({
      where: {
        serverId_userId: {
          serverId,
          userId: req.user!.userId,
        },
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Not a member of this server' });
    }

    const now = new Date();
    let whereClause: any = { serverId };

    if (upcoming === 'true') {
      whereClause.startTime = { gte: now };
    } else if (past === 'true') {
      whereClause.startTime = { lt: now };
    }

    const events = await prisma.event.findMany({
      where: whereClause,
      include: {
        creator: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        channel: true,
        rsvps: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
          },
        },
        _count: {
          select: {
            rsvps: true,
          },
        },
      },
      orderBy: {
        startTime: 'asc',
      },
    });

    res.json(events);
  } catch (error) {
    logger.error('Error fetching server events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
};

/**
 * Get a specific event by ID
 */
export const getEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const event = await prisma.event.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        channel: true,
        server: {
          select: {
            id: true,
            name: true,
            icon: true,
          },
        },
        rsvps: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if user is a member of the server
    const member = await prisma.serverMember.findUnique({
      where: {
        serverId_userId: {
          serverId: event.serverId,
          userId: req.user!.userId,
        },
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Not a member of this server' });
    }

    res.json(event);
  } catch (error) {
    logger.error('Error fetching event:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
};

/**
 * Update an event
 */
export const updateEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = updateEventSchema.parse(req.body);

    const event = await prisma.event.findUnique({
      where: { id },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if user is the creator or server admin
    const member = await prisma.serverMember.findUnique({
      where: {
        serverId_userId: {
          serverId: event.serverId,
          userId: req.user!.userId,
        },
      },
    });

    if (!member || (event.creatorId !== req.user!.userId && member.role === 'MEMBER')) {
      return res.status(403).json({ error: 'Not authorized to update this event' });
    }

    const updateData: any = {};
    if (data.name) updateData.name = data.name;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.coverImage !== undefined) updateData.coverImage = data.coverImage;
    if (data.startTime) updateData.startTime = new Date(data.startTime);
    if (data.endTime !== undefined) updateData.endTime = data.endTime ? new Date(data.endTime) : null;
    if (data.location !== undefined) updateData.location = data.location;
    if (data.type) updateData.type = data.type;
    if (data.recurring !== undefined) updateData.recurring = data.recurring;
    if (data.recurrence !== undefined) updateData.recurrence = data.recurrence;

    const updatedEvent = await prisma.event.update({
      where: { id },
      data: updateData,
      include: {
        creator: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        channel: true,
        rsvps: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
          },
        },
      },
    });

    // Emit socket event
    const io = req.app.get('io');
    io.to(`server:${event.serverId}`).emit('event:updated', updatedEvent);

    logger.info(`Event updated: ${id}`);
    res.json(updatedEvent);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    logger.error('Error updating event:', error);
    res.status(500).json({ error: 'Failed to update event' });
  }
};

/**
 * Delete an event
 */
export const deleteEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const event = await prisma.event.findUnique({
      where: { id },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if user is the creator or server admin
    const member = await prisma.serverMember.findUnique({
      where: {
        serverId_userId: {
          serverId: event.serverId,
          userId: req.user!.userId,
        },
      },
    });

    if (!member || (event.creatorId !== req.user!.userId && member.role === 'MEMBER')) {
      return res.status(403).json({ error: 'Not authorized to delete this event' });
    }

    await prisma.event.delete({
      where: { id },
    });

    // Emit socket event
    const io = req.app.get('io');
    io.to(`server:${event.serverId}`).emit('event:deleted', { id });

    logger.info(`Event deleted: ${id}`);
    res.status(204).send();
  } catch (error) {
    logger.error('Error deleting event:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
};

/**
 * RSVP to an event
 */
export const rsvpToEvent = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = rsvpSchema.parse(req.body);

    const event = await prisma.event.findUnique({
      where: { id },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if user is a member of the server
    const member = await prisma.serverMember.findUnique({
      where: {
        serverId_userId: {
          serverId: event.serverId,
          userId: req.user!.userId,
        },
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Not a member of this server' });
    }

    // Upsert RSVP
    const rsvp = await prisma.eventRSVP.upsert({
      where: {
        eventId_userId: {
          eventId: id,
          userId: req.user!.userId,
        },
      },
      update: {
        status: data.status,
      },
      create: {
        eventId: id,
        userId: req.user!.userId,
        status: data.status,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
    });

    // Emit socket event
    const io = req.app.get('io');
    io.to(`server:${event.serverId}`).emit('event:rsvp', {
      eventId: id,
      rsvp,
    });

    logger.info(`RSVP created for event ${id} by user ${req.user!.userId}`);
    res.json(rsvp);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.errors });
    }
    logger.error('Error creating RSVP:', error);
    res.status(500).json({ error: 'Failed to create RSVP' });
  }
};

/**
 * Get RSVPs for an event
 */
export const getEventRSVPs = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.query;

    const event = await prisma.event.findUnique({
      where: { id },
    });

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if user is a member of the server
    const member = await prisma.serverMember.findUnique({
      where: {
        serverId_userId: {
          serverId: event.serverId,
          userId: req.user!.userId,
        },
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Not a member of this server' });
    }

    const whereClause: any = { eventId: id };
    if (status && ['INTERESTED', 'GOING', 'NOT_GOING'].includes(status as string)) {
      whereClause.status = status;
    }

    const rsvps = await prisma.eventRSVP.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(rsvps);
  } catch (error) {
    logger.error('Error fetching event RSVPs:', error);
    res.status(500).json({ error: 'Failed to fetch RSVPs' });
  }
};
