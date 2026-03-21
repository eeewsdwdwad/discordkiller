import { Request, Response, NextFunction } from 'express';
import prisma from '../config/database.js';
import { logger } from '../utils/logger.js';

/**
 * Extended Express Request interface with bot authentication information.
 */
export interface BotRequest extends Request {
  bot?: {
    id: string;
    name: string;
    ownerId: string;
  };
}

/**
 * Bot authentication middleware that verifies bot tokens.
 * Extracts the token from the Authorization header and validates it.
 *
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 *
 * @example
 * // Protect a Bot API route
 * router.post('/channels/:id/messages', authenticateBot, (req: BotRequest, res) => {
 *   const botId = req.bot!.id;
 *   // Handle bot request
 * });
 *
 * @example
 * // Bot request with token
 * fetch('/api/v1/channels/123/messages', {
 *   headers: {
 *     'Authorization': 'Bot.abc123...'
 *   }
 * });
 */
export const authenticateBot = async (
  req: BotRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bot.')) {
      return res.status(401).json({ error: 'Invalid bot token format' });
    }

    const token = authHeader;

    // Find bot by token
    const bot = await prisma.bot.findUnique({
      where: { token },
      select: {
        id: true,
        name: true,
        ownerId: true,
      },
    });

    if (!bot) {
      return res.status(401).json({ error: 'Invalid bot token' });
    }

    req.bot = bot;
    next();
  } catch (error) {
    logger.error('Bot authentication error', { error });
    return res.status(401).json({ error: 'Bot authentication failed' });
  }
};
