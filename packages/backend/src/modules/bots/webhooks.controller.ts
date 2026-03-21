import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';
import { randomBytes } from 'crypto';

/**
 * Generate a secure webhook token
 */
const generateWebhookToken = (): string => {
  return randomBytes(32).toString('base64url');
};

/**
 * Log webhook execution
 */
const logWebhookExecution = async (
  webhookId: string,
  statusCode: number,
  content?: string,
  error?: string,
  retries: number = 0
) => {
  try {
    await prisma.webhookLog.create({
      data: {
        webhookId,
        statusCode,
        content: content?.substring(0, 1000), // Limit content length
        error: error?.substring(0, 1000),
        retries,
      },
    });
  } catch (err) {
    logger.error('Failed to log webhook execution', { error: err, webhookId });
  }
};

/**
 * Create a webhook
 * @route POST /api/webhooks
 */
export const createWebhook = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId, channelId, name, avatar } = req.body;

    if (!serverId || !channelId || !name) {
      return res.status(400).json({ error: 'serverId, channelId, and name are required' });
    }

    // Verify user has access to the server
    const server = await prisma.server.findUnique({
      where: { id: serverId },
      include: {
        members: {
          where: { userId: req.user!.userId },
        },
      },
    });

    if (!server || server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Verify channel exists in server
    const channel = await prisma.channel.findFirst({
      where: {
        id: channelId,
        serverId,
      },
    });

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    const token = generateWebhookToken();

    const webhook = await prisma.webhook.create({
      data: {
        serverId,
        channelId,
        name,
        avatar,
        token,
      },
    });

    logger.info('Webhook created', {
      webhookId: webhook.id,
      serverId,
      channelId,
      userId: req.user!.userId,
    });

    res.status(201).json(webhook);
  } catch (error) {
    logger.error('Failed to create webhook', {
      error,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to create webhook' });
  }
};

/**
 * Get webhooks for a server
 * @route GET /api/servers/:serverId/webhooks
 */
export const getServerWebhooks = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId } = req.params;

    // Verify user has access to the server
    const server = await prisma.server.findUnique({
      where: { id: serverId },
      include: {
        members: {
          where: { userId: req.user!.userId },
        },
      },
    });

    if (!server || server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const webhooks = await prisma.webhook.findMany({
      where: { serverId },
      include: {
        channel: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedWebhooks = webhooks.map((webhook) => ({
      id: webhook.id,
      name: webhook.name,
      avatar: webhook.avatar,
      channelId: webhook.channelId,
      channelName: webhook.channel.name,
      token: webhook.token,
      createdAt: webhook.createdAt,
    }));

    res.json(formattedWebhooks);
  } catch (error) {
    logger.error('Failed to get server webhooks', {
      error,
      serverId: req.params.serverId,
    });
    res.status(500).json({ error: 'Failed to get server webhooks' });
  }
};

/**
 * Get webhook details
 * @route GET /api/webhooks/:id
 */
export const getWebhook = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const webhook = await prisma.webhook.findUnique({
      where: { id },
      include: {
        server: {
          include: {
            members: {
              where: { userId: req.user!.userId },
            },
          },
        },
        channel: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!webhook) {
      return res.status(404).json({ error: 'Webhook not found' });
    }

    if (webhook.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json({
      id: webhook.id,
      name: webhook.name,
      avatar: webhook.avatar,
      channelId: webhook.channelId,
      channelName: webhook.channel.name,
      serverId: webhook.serverId,
      token: webhook.token,
      createdAt: webhook.createdAt,
    });
  } catch (error) {
    logger.error('Failed to get webhook', {
      error,
      webhookId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to get webhook' });
  }
};

/**
 * Get webhook execution logs
 * @route GET /api/webhooks/:id/logs
 */
export const getWebhookLogs = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;

    // Verify user has access to the webhook
    const webhook = await prisma.webhook.findUnique({
      where: { id },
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

    if (!webhook) {
      return res.status(404).json({ error: 'Webhook not found' });
    }

    if (webhook.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const logs = await prisma.webhookLog.findMany({
      where: { webhookId: id },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await prisma.webhookLog.count({
      where: { webhookId: id },
    });

    res.json({
      logs,
      total,
      limit,
      offset,
    });
  } catch (error) {
    logger.error('Failed to get webhook logs', {
      error,
      webhookId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to get webhook logs' });
  }
};

/**
 * Update webhook
 * @route PATCH /api/webhooks/:id
 */
export const updateWebhook = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, avatar, channelId } = req.body;

    const webhook = await prisma.webhook.findUnique({
      where: { id },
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

    if (!webhook) {
      return res.status(404).json({ error: 'Webhook not found' });
    }

    if (webhook.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // If changing channel, verify it exists in the same server
    if (channelId && channelId !== webhook.channelId) {
      const channel = await prisma.channel.findFirst({
        where: {
          id: channelId,
          serverId: webhook.serverId,
        },
      });

      if (!channel) {
        return res.status(404).json({ error: 'Channel not found' });
      }
    }

    const updatedWebhook = await prisma.webhook.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(avatar !== undefined && { avatar }),
        ...(channelId && { channelId }),
      },
    });

    logger.info('Webhook updated', {
      webhookId: id,
      userId: req.user!.userId,
    });

    res.json(updatedWebhook);
  } catch (error) {
    logger.error('Failed to update webhook', {
      error,
      webhookId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to update webhook' });
  }
};

/**
 * Delete webhook
 * @route DELETE /api/webhooks/:id
 */
export const deleteWebhook = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const webhook = await prisma.webhook.findUnique({
      where: { id },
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

    if (!webhook) {
      return res.status(404).json({ error: 'Webhook not found' });
    }

    if (webhook.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await prisma.webhook.delete({
      where: { id },
    });

    logger.info('Webhook deleted', {
      webhookId: id,
      userId: req.user!.userId,
    });

    res.json({ message: 'Webhook deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete webhook', {
      error,
      webhookId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to delete webhook' });
  }
};

/**
 * Execute webhook (send message via webhook)
 * @route POST /api/webhooks/:id/:token
 */
export const executeWebhook = async (req: any, res: Response) => {
  const { id, token } = req.params;
  const { content, embeds, username, avatar_url } = req.body;
  let retries = 0;
  const maxRetries = 3;

  try {
    if (!content && !embeds) {
      await logWebhookExecution(id, 400, undefined, 'Message must have content or embeds');
      return res.status(400).json({ error: 'Message must have content or embeds' });
    }

    // Find webhook by ID and token
    const webhook = await prisma.webhook.findFirst({
      where: {
        id,
        token,
      },
      include: {
        server: true,
      },
    });

    if (!webhook) {
      await logWebhookExecution(id, 404, undefined, 'Webhook not found');
      return res.status(404).json({ error: 'Webhook not found' });
    }

    // Retry logic for message creation
    let message;
    while (retries <= maxRetries) {
      try {
        message = await prisma.message.create({
          data: {
            content: content || '',
            embeds: embeds || null,
            channelId: webhook.channelId,
            userId: webhook.server.ownerId,
          },
        });
        break;
      } catch (err) {
        retries++;
        if (retries > maxRetries) {
          throw err;
        }
        // Wait before retry (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, retries) * 100));
      }
    }

    if (!message) {
      throw new Error('Failed to create message after retries');
    }

    // Emit message via WebSocket
    const io = req.app.get('io');
    if (io) {
      io.to(`channel:${webhook.channelId}`).emit('message:new', {
        ...message,
        author: {
          id: webhook.id,
          username: username || webhook.name,
          avatar: avatar_url || webhook.avatar,
          webhook: true,
        },
      });
    }

    // Log successful execution
    await logWebhookExecution(
      webhook.id,
      204,
      content?.substring(0, 100),
      undefined,
      retries
    );

    logger.info('Webhook executed', {
      webhookId: webhook.id,
      channelId: webhook.channelId,
      messageId: message.id,
      retries,
    });

    res.status(204).send();
  } catch (error: any) {
    // Log failed execution
    await logWebhookExecution(
      id,
      500,
      content?.substring(0, 100),
      error.message,
      retries
    );

    logger.error('Failed to execute webhook', {
      error,
      webhookId: id,
      retries,
    });
    res.status(500).json({ error: 'Failed to execute webhook' });
  }
};
