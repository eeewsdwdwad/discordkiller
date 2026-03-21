import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

// Send a direct message
export const sendDM = async (req: AuthRequest, res: Response) => {
  try {
    const { receiverId, content } = req.body;
    const senderId = req.user!.userId;

    if (!receiverId || !content) {
      return res.status(400).json({ error: 'Receiver ID and content are required' });
    }

    if (senderId === receiverId) {
      return res.status(400).json({ error: 'Cannot send DM to yourself' });
    }

    // Check if users are blocked
    const isBlocked = await prisma.block.findFirst({
      where: {
        OR: [
          { userId: receiverId, blockedId: senderId },
          { userId: senderId, blockedId: receiverId },
        ],
      },
    });

    if (isBlocked) {
      return res.status(403).json({ error: 'Cannot send message to this user' });
    }

    // For now, store DMs as messages with a special channelId pattern
    // In a production system, you'd want a proper DM channel or separate table
    const dmChannelId = [senderId, receiverId].sort().join('-');

    const message = await prisma.message.create({
      data: {
        content,
        channelId: dmChannelId,
        userId: senderId,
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

    // Emit to both users via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.to(`user:${receiverId}`).emit('dm:new', message);
      io.to(`user:${senderId}`).emit('dm:new', message);
    }

    res.status(201).json(message);
  } catch (error) {
    logger.error('Failed to send DM', { error });
    res.status(500).json({ error: 'Failed to send message' });
  }
};

// Get DM conversations list
export const getConversations = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    // Get all messages where user is sender or receiver
    const messages = await prisma.message.findMany({
      where: {
        channelId: {
          contains: userId,
        },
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
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Group by conversation partner
    const conversationsMap = new Map();

    for (const message of messages) {
      const [user1, user2] = message.channelId.split('-');
      const partnerId = user1 === userId ? user2 : user1;

      if (!conversationsMap.has(partnerId)) {
        conversationsMap.set(partnerId, {
          partnerId,
          lastMessage: message,
          unreadCount: 0,
        });
      }
    }

    const conversations = Array.from(conversationsMap.values());
    res.json(conversations);
  } catch (error) {
    logger.error('Failed to get conversations', { error });
    res.status(500).json({ error: 'Failed to get conversations' });
  }
};

// Get DM history with a specific user
export const getDMHistory = async (req: AuthRequest, res: Response) => {
  try {
    const { userId: partnerId } = req.params;
    const userId = req.user!.userId;
    const limit = parseInt(req.query.limit as string) || 50;
    const before = req.query.before as string;

    const dmChannelId = [userId, partnerId].sort().join('-');

    const messages = await prisma.message.findMany({
      where: {
        channelId: dmChannelId,
        ...(before && { createdAt: { lt: new Date(before) } }),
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
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });

    res.json(messages.reverse());
  } catch (error) {
    logger.error('Failed to get DM history', { error });
    res.status(500).json({ error: 'Failed to get messages' });
  }
};

// Edit a DM
export const editDM = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const userId = req.user!.userId;

    const message = await prisma.message.findUnique({
      where: { id },
    });

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    if (message.userId !== userId) {
      return res.status(403).json({ error: 'Cannot edit this message' });
    }

    const updatedMessage = await prisma.message.update({
      where: { id },
      data: {
        content,
        editedAt: new Date(),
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

    // Emit update via Socket.IO
    const io = req.app.get('io');
    if (io) {
      const [user1, user2] = message.channelId.split('-');
      io.to(`user:${user1}`).emit('dm:updated', updatedMessage);
      io.to(`user:${user2}`).emit('dm:updated', updatedMessage);
    }

    res.json(updatedMessage);
  } catch (error) {
    logger.error('Failed to edit DM', { error });
    res.status(500).json({ error: 'Failed to edit message' });
  }
};

// Delete a DM
export const deleteDM = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const message = await prisma.message.findUnique({
      where: { id },
    });

    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }

    if (message.userId !== userId) {
      return res.status(403).json({ error: 'Cannot delete this message' });
    }

    await prisma.message.delete({
      where: { id },
    });

    // Emit deletion via Socket.IO
    const io = req.app.get('io');
    if (io) {
      const [user1, user2] = message.channelId.split('-');
      io.to(`user:${user1}`).emit('dm:deleted', { id });
      io.to(`user:${user2}`).emit('dm:deleted', { id });
    }

    res.status(204).send();
  } catch (error) {
    logger.error('Failed to delete DM', { error });
    res.status(500).json({ error: 'Failed to delete message' });
  }
};

// Mark a DM as read
export const markAsRead = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    // In a production system, you'd track read status per user
    // For now, just return success
    res.status(200).json({ success: true });
  } catch (error) {
    logger.error('Failed to mark DM as read', { error });
    res.status(500).json({ error: 'Failed to mark as read' });
  }
};

// Mark all DMs with a user as read
export const markAllAsRead = async (req: AuthRequest, res: Response) => {
  try {
    const { userId: partnerId } = req.params;
    // In a production system, you'd update read status for all messages
    // For now, just return success
    res.status(200).json({ success: true });
  } catch (error) {
    logger.error('Failed to mark all DMs as read', { error });
    res.status(500).json({ error: 'Failed to mark as read' });
  }
};
