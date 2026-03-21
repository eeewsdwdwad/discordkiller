import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';
import crypto from 'crypto';

/**
 * Generate a secure bot token
 */
const generateBotToken = (): string => {
  return `Bot.${crypto.randomBytes(32).toString('base64url')}`;
};

/**
 * Generate a public key for bot verification
 */
const generatePublicKey = (): string => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Create a new bot
 * @route POST /api/bots
 */
export const createBot = async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, avatar } = req.body;

    if (!name || name.length < 2 || name.length > 32) {
      return res.status(400).json({ error: 'Bot name must be between 2 and 32 characters' });
    }

    const token = generateBotToken();
    const publicKey = generatePublicKey();

    const bot = await prisma.bot.create({
      data: {
        name,
        description,
        avatar,
        ownerId: req.user!.userId,
        token,
        publicKey,
      },
      select: {
        id: true,
        name: true,
        description: true,
        avatar: true,
        verified: true,
        publicKey: true,
        createdAt: true,
        updatedAt: true,
        token: true, // Only returned on creation
      },
    });

    logger.info('Bot created', {
      botId: bot.id,
      ownerId: req.user!.userId,
      correlationId: req.correlationId,
    });

    res.status(201).json(bot);
  } catch (error) {
    logger.error('Failed to create bot', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to create bot' });
  }
};

/**
 * Get bot details
 * @route GET /api/bots/:id
 */
export const getBot = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const bot = await prisma.bot.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        description: true,
        avatar: true,
        verified: true,
        publicKey: true,
        createdAt: true,
        updatedAt: true,
        ownerId: true,
      },
    });

    if (!bot) {
      return res.status(404).json({ error: 'Bot not found' });
    }

    res.json(bot);
  } catch (error) {
    logger.error('Failed to get bot', {
      error,
      correlationId: req.correlationId,
      botId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to get bot' });
  }
};

/**
 * Update bot details
 * @route PATCH /api/bots/:id
 */
export const updateBot = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, avatar } = req.body;

    const bot = await prisma.bot.findUnique({
      where: { id },
      select: { ownerId: true },
    });

    if (!bot) {
      return res.status(404).json({ error: 'Bot not found' });
    }

    if (bot.ownerId !== req.user!.userId) {
      return res.status(403).json({ error: 'You do not own this bot' });
    }

    const updatedBot = await prisma.bot.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(avatar !== undefined && { avatar }),
      },
      select: {
        id: true,
        name: true,
        description: true,
        avatar: true,
        verified: true,
        publicKey: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    logger.info('Bot updated', {
      botId: id,
      ownerId: req.user!.userId,
      correlationId: req.correlationId,
    });

    res.json(updatedBot);
  } catch (error) {
    logger.error('Failed to update bot', {
      error,
      correlationId: req.correlationId,
      botId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to update bot' });
  }
};

/**
 * Delete a bot
 * @route DELETE /api/bots/:id
 */
export const deleteBot = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const bot = await prisma.bot.findUnique({
      where: { id },
      select: { ownerId: true },
    });

    if (!bot) {
      return res.status(404).json({ error: 'Bot not found' });
    }

    if (bot.ownerId !== req.user!.userId) {
      return res.status(403).json({ error: 'You do not own this bot' });
    }

    await prisma.bot.delete({
      where: { id },
    });

    logger.info('Bot deleted', {
      botId: id,
      ownerId: req.user!.userId,
      correlationId: req.correlationId,
    });

    res.json({ message: 'Bot deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete bot', {
      error,
      correlationId: req.correlationId,
      botId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to delete bot' });
  }
};

/**
 * Regenerate bot token
 * @route POST /api/bots/:id/regenerate-token
 */
export const regenerateToken = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const bot = await prisma.bot.findUnique({
      where: { id },
      select: { ownerId: true },
    });

    if (!bot) {
      return res.status(404).json({ error: 'Bot not found' });
    }

    if (bot.ownerId !== req.user!.userId) {
      return res.status(403).json({ error: 'You do not own this bot' });
    }

    const newToken = generateBotToken();

    const updatedBot = await prisma.bot.update({
      where: { id },
      data: { token: newToken },
      select: {
        id: true,
        token: true,
      },
    });

    logger.warn('Bot token regenerated', {
      botId: id,
      ownerId: req.user!.userId,
      correlationId: req.correlationId,
    });

    res.json(updatedBot);
  } catch (error) {
    logger.error('Failed to regenerate bot token', {
      error,
      correlationId: req.correlationId,
      botId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to regenerate token' });
  }
};

/**
 * Register slash commands for a bot
 * @route POST /api/bots/:id/commands
 */
export const registerCommands = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { commands } = req.body;

    if (!Array.isArray(commands)) {
      return res.status(400).json({ error: 'Commands must be an array' });
    }

    const bot = await prisma.bot.findUnique({
      where: { id },
      select: { ownerId: true },
    });

    if (!bot) {
      return res.status(404).json({ error: 'Bot not found' });
    }

    if (bot.ownerId !== req.user!.userId) {
      return res.status(403).json({ error: 'You do not own this bot' });
    }

    // Delete existing commands
    await prisma.botCommand.deleteMany({
      where: { botId: id },
    });

    // Create new commands
    const createdCommands = await prisma.botCommand.createMany({
      data: commands.map((cmd: any) => ({
        botId: id,
        name: cmd.name,
        description: cmd.description,
        options: cmd.options || null,
      })),
    });

    const allCommands = await prisma.botCommand.findMany({
      where: { botId: id },
    });

    logger.info('Bot commands registered', {
      botId: id,
      commandCount: allCommands.length,
      correlationId: req.correlationId,
    });

    res.json(allCommands);
  } catch (error) {
    logger.error('Failed to register commands', {
      error,
      correlationId: req.correlationId,
      botId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to register commands' });
  }
};

/**
 * Get bot commands
 * @route GET /api/bots/:id/commands
 */
export const getCommands = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const bot = await prisma.bot.findUnique({
      where: { id },
    });

    if (!bot) {
      return res.status(404).json({ error: 'Bot not found' });
    }

    const commands = await prisma.botCommand.findMany({
      where: { botId: id },
    });

    res.json(commands);
  } catch (error) {
    logger.error('Failed to get commands', {
      error,
      correlationId: req.correlationId,
      botId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to get commands' });
  }
};

/**
 * Get all bots owned by the current user
 * @route GET /api/bots
 */
export const getUserBots = async (req: AuthRequest, res: Response) => {
  try {
    const bots = await prisma.bot.findMany({
      where: { ownerId: req.user!.userId },
      select: {
        id: true,
        name: true,
        description: true,
        avatar: true,
        verified: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            installations: true,
            commands: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(bots);
  } catch (error) {
    logger.error('Failed to get user bots', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to get bots' });
  }
};
