import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth.js';
import { autoModService } from './automod.service.js';
import { logger } from '../../utils/logger.js';

/**
 * Middleware to check messages against AutoMod rules
 * Should be applied before message creation
 */
export const autoModMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { channelId, content } = req.body;

    if (!content || !channelId) {
      return next();
    }

    // Get channel and server info
    const prisma = (await import('../../config/database.js')).default;
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      select: { serverId: true },
    });

    if (!channel) {
      return next();
    }

    // Extract mentions and links
    const mentions = autoModService.extractMentions(content);
    const links = autoModService.extractLinks(content);

    // Check message against automod rules
    const result = await autoModService.checkMessage({
      content,
      userId: req.user!.userId,
      channelId,
      serverId: channel.serverId,
      mentions,
      links,
    });

    if (result.shouldBlock) {
      // Execute actions for all triggered rules
      const io = req.app.get('io');

      for (const rule of result.triggeredRules) {
        await autoModService.executeActions(
          channel.serverId,
          req.user!.userId,
          channelId,
          null, // No message ID yet since it's not created
          rule.actions,
          `AutoMod: ${rule.ruleName}`,
          io
        );
      }

      // Return error to prevent message creation
      return res.status(403).json({
        error: 'Message blocked by AutoMod',
        rules: result.triggeredRules.map((r) => r.ruleName),
      });
    }

    next();
  } catch (error) {
    logger.error('AutoMod middleware error', {
      error,
      correlationId: req.correlationId,
    });
    // Don't block message on automod errors
    next();
  }
};
