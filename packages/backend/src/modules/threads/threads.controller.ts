import { Response } from 'express';
import { createThreadSchema, updateThreadSchema, createThreadMessageSchema } from '@nexus/shared';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

/**
 * Create a new thread from a message.
 * Threads can be created from any message, including messages in other threads.
 *
 * @route POST /api/channels/:channelId/messages/:messageId/threads
 * @param req - Authenticated request with channelId and messageId params
 * @param res - Express response object
 * @returns Created thread object
 * @requires Authentication and channel access
 */
export const createThread = async (req: AuthRequest, res: Response) => {
  try {
    const { channelId, messageId } = req.params;
    const data = createThreadSchema.parse(req.body);
    const io = req.app.get('io');

    // Verify user has access to channel
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      include: {
        server: {
          include: {
            members: {
              where: { userId: req.user!.userId },
            },
          },
        },
      },
    });

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    if (channel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Verify message exists in channel
    const message = await prisma.message.findFirst({
      where: {
        id: messageId,
        channelId,
      },
    });

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    // Check if thread already exists for this message
    const existingThread = await prisma.thread.findFirst({
      where: {
        parentMessageId: messageId,
      },
    });

    if (existingThread) {
      return res.status(400).json({ error: 'Thread already exists for this message' });
    }

    // Create thread
    const thread = await prisma.thread.create({
      data: {
        channelId,
        parentMessageId: messageId,
        name: data.name || null,
      },
    });

    // Emit thread creation event
    io.to(`channel:${channelId}`).emit('thread:created', thread);

    res.status(201).json(thread);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to create thread', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      channelId: req.params.channelId,
      messageId: req.params.messageId,
    });
    res.status(500).json({ error: 'Failed to create thread' });
  }
};

/**
 * Get all threads in a channel.
 * Returns active threads ordered by most recent activity.
 *
 * @route GET /api/channels/:channelId/threads
 * @param req - Authenticated request with channelId param
 * @param res - Express response object
 * @returns Array of thread objects with message counts
 * @requires Authentication and channel access
 */
export const getChannelThreads = async (req: AuthRequest, res: Response) => {
  try {
    const { channelId } = req.params;
    const includeArchived = req.query.archived === 'true';

    // Verify user has access to channel
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      include: {
        server: {
          include: {
            members: {
              where: { userId: req.user!.userId },
            },
          },
        },
      },
    });

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    if (channel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Fetch threads with message counts
    const threads = await prisma.thread.findMany({
      where: {
        channelId,
        ...(includeArchived ? {} : { archived: false }),
      },
      include: {
        _count: {
          select: { messages: true },
        },
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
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
      orderBy: {
        updatedAt: 'desc',
      },
    });

    res.json(threads);
  } catch (error) {
    logger.error('Failed to get channel threads', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      channelId: req.params.channelId,
    });
    res.status(500).json({ error: 'Failed to get threads' });
  }
};

/**
 * Get thread details by ID.
 *
 * @route GET /api/threads/:threadId
 * @param req - Authenticated request with threadId param
 * @param res - Express response object
 * @returns Thread object with message count
 * @requires Authentication and channel access
 */
export const getThread = async (req: AuthRequest, res: Response) => {
  try {
    const { threadId } = req.params;

    const thread = await prisma.thread.findUnique({
      where: { id: threadId },
      include: {
        channel: {
          include: {
            server: {
              include: {
                members: {
                  where: { userId: req.user!.userId },
                },
              },
            },
          },
        },
        _count: {
          select: { messages: true },
        },
      },
    });

    if (!thread) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    if (thread.channel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(thread);
  } catch (error) {
    logger.error('Failed to get thread', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      threadId: req.params.threadId,
    });
    res.status(500).json({ error: 'Failed to get thread' });
  }
};

/**
 * Get messages in a thread with pagination.
 *
 * @route GET /api/threads/:threadId/messages
 * @param req - Authenticated request with threadId param
 * @param res - Express response object
 * @returns Array of messages in the thread
 * @requires Authentication and channel access
 */
export const getThreadMessages = async (req: AuthRequest, res: Response) => {
  try {
    const { threadId } = req.params;
    const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 50, 1), 100);
    const before = req.query.before as string;

    // Verify thread exists and user has access
    const thread = await prisma.thread.findUnique({
      where: { id: threadId },
      include: {
        channel: {
          include: {
            server: {
              include: {
                members: {
                  where: { userId: req.user!.userId },
                },
              },
            },
          },
        },
      },
    });

    if (!thread) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    if (thread.channel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Fetch messages
    const messages = await prisma.message.findMany({
      where: {
        threadId,
        ...(before && {
          createdAt: {
            lt: new Date(before),
          },
        }),
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            status: true,
          },
        },
        files: true,
        reactions: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });

    res.json(messages.reverse());
  } catch (error) {
    logger.error('Failed to get thread messages', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      threadId: req.params.threadId,
    });
    res.status(500).json({ error: 'Failed to get thread messages' });
  }
};

/**
 * Update thread details (name, archive status).
 *
 * @route PATCH /api/threads/:threadId
 * @param req - Authenticated request with threadId param and update data
 * @param res - Express response object
 * @returns Updated thread object
 * @requires Authentication and channel access
 */
export const updateThread = async (req: AuthRequest, res: Response) => {
  try {
    const { threadId } = req.params;
    const data = updateThreadSchema.parse(req.body);
    const io = req.app.get('io');

    // Verify thread exists and user has access
    const thread = await prisma.thread.findUnique({
      where: { id: threadId },
      include: {
        channel: {
          include: {
            server: {
              include: {
                members: {
                  where: { userId: req.user!.userId },
                },
              },
            },
          },
        },
      },
    });

    if (!thread) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    if (thread.channel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Update thread
    const updatedThread = await prisma.thread.update({
      where: { id: threadId },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.archived !== undefined && { archived: data.archived }),
      },
    });

    // Emit update event
    io.to(`channel:${thread.channelId}`).emit('thread:updated', updatedThread);

    res.json(updatedThread);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to update thread', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      threadId: req.params.threadId,
    });
    res.status(500).json({ error: 'Failed to update thread' });
  }
};

/**
 * Delete a thread.
 *
 * @route DELETE /api/threads/:threadId
 * @param req - Authenticated request with threadId param
 * @param res - Express response object
 * @returns Success message
 * @requires Authentication and ADMIN/OWNER role
 */
export const deleteThread = async (req: AuthRequest, res: Response) => {
  try {
    const { threadId } = req.params;
    const io = req.app.get('io');

    // Verify thread exists and user has admin access
    const thread = await prisma.thread.findUnique({
      where: { id: threadId },
      include: {
        channel: {
          include: {
            server: {
              include: {
                members: {
                  where: { userId: req.user!.userId },
                },
              },
            },
          },
        },
      },
    });

    if (!thread) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    const member = thread.channel.server.members[0];
    if (!member || !['OWNER', 'ADMIN'].includes(member.role)) {
      return res.status(403).json({ error: 'Only admins and owners can delete threads' });
    }

    // Delete thread (messages will cascade delete)
    await prisma.thread.delete({
      where: { id: threadId },
    });

    // Emit delete event
    io.to(`channel:${thread.channelId}`).emit('thread:deleted', { id: threadId });

    res.json({ message: 'Thread deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete thread', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      threadId: req.params.threadId,
    });
    res.status(500).json({ error: 'Failed to delete thread' });
  }
};

/**
 * Create a message in a thread.
 *
 * @route POST /api/threads/:threadId/messages
 * @param req - Authenticated request with threadId param and message data
 * @param res - Express response object
 * @returns Created message object
 * @requires Authentication and channel access
 */
export const createThreadMessage = async (req: AuthRequest, res: Response) => {
  try {
    const { threadId } = req.params;
    const data = createThreadMessageSchema.parse(req.body);
    const io = req.app.get('io');

    // Verify thread exists and user has access
    const thread = await prisma.thread.findUnique({
      where: { id: threadId },
      include: {
        channel: {
          include: {
            server: {
              include: {
                members: {
                  where: { userId: req.user!.userId },
                },
              },
            },
          },
        },
      },
    });

    if (!thread) {
      return res.status(404).json({ error: 'Thread not found' });
    }

    if (thread.channel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (thread.archived) {
      return res.status(400).json({ error: 'Cannot post to archived thread' });
    }

    // Create message in thread
    const message = await prisma.message.create({
      data: {
        content: data.content,
        channelId: thread.channelId,
        userId: req.user!.userId,
        threadId,
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            status: true,
          },
        },
      },
    });

    // Update thread's updatedAt timestamp
    await prisma.thread.update({
      where: { id: threadId },
      data: { updatedAt: new Date() },
    });

    // Emit message to thread room
    io.to(`thread:${threadId}`).emit('thread:message', message);

    res.status(201).json(message);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to create thread message', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      threadId: req.params.threadId,
    });
    res.status(500).json({ error: 'Failed to create message' });
  }
};
