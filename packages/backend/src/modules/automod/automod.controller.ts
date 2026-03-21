import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

/**
 * Get all automod rules for a server
 */
export const getAutoModRules = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId } = req.params;

    // Verify user is admin/owner
    const member = await prisma.serverMember.findUnique({
      where: {
        serverId_userId: {
          serverId,
          userId: req.user!.userId,
        },
      },
    });

    if (!member || !['ADMIN', 'OWNER'].includes(member.role)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const rules = await prisma.autoModRule.findMany({
      where: { serverId },
      orderBy: { createdAt: 'desc' },
    });

    res.json(rules);
  } catch (error) {
    logger.error('Failed to get automod rules', {
      error,
      correlationId: req.correlationId,
      serverId: req.params.serverId,
    });
    res.status(500).json({ error: 'Failed to get automod rules' });
  }
};

/**
 * Create a new automod rule
 */
export const createAutoModRule = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId } = req.params;
    const { name, type, config, actions, exemptRoles } = req.body;

    // Verify user is admin/owner
    const member = await prisma.serverMember.findUnique({
      where: {
        serverId_userId: {
          serverId,
          userId: req.user!.userId,
        },
      },
    });

    if (!member || !['ADMIN', 'OWNER'].includes(member.role)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    // Validate required fields
    if (!name || !type || !config || !actions) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Validate type
    const validTypes = ['KEYWORD', 'SPAM', 'MENTION_SPAM', 'LINK', 'CAPS', 'EMOJI_SPAM', 'RAID'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: 'Invalid rule type' });
    }

    const rule = await prisma.autoModRule.create({
      data: {
        serverId,
        name,
        type,
        config,
        actions,
        exemptRoles: exemptRoles || [],
      },
    });

    res.status(201).json(rule);
  } catch (error) {
    logger.error('Failed to create automod rule', {
      error,
      correlationId: req.correlationId,
      serverId: req.params.serverId,
    });
    res.status(500).json({ error: 'Failed to create automod rule' });
  }
};

/**
 * Update an automod rule
 */
export const updateAutoModRule = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId, ruleId } = req.params;
    const { name, enabled, config, actions, exemptRoles } = req.body;

    // Verify user is admin/owner
    const member = await prisma.serverMember.findUnique({
      where: {
        serverId_userId: {
          serverId,
          userId: req.user!.userId,
        },
      },
    });

    if (!member || !['ADMIN', 'OWNER'].includes(member.role)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    // Verify rule exists and belongs to server
    const existingRule = await prisma.autoModRule.findUnique({
      where: { id: ruleId },
    });

    if (!existingRule || existingRule.serverId !== serverId) {
      return res.status(404).json({ error: 'Rule not found' });
    }

    const rule = await prisma.autoModRule.update({
      where: { id: ruleId },
      data: {
        ...(name !== undefined && { name }),
        ...(enabled !== undefined && { enabled }),
        ...(config !== undefined && { config }),
        ...(actions !== undefined && { actions }),
        ...(exemptRoles !== undefined && { exemptRoles }),
      },
    });

    res.json(rule);
  } catch (error) {
    logger.error('Failed to update automod rule', {
      error,
      correlationId: req.correlationId,
      ruleId: req.params.ruleId,
    });
    res.status(500).json({ error: 'Failed to update automod rule' });
  }
};

/**
 * Delete an automod rule
 */
export const deleteAutoModRule = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId, ruleId } = req.params;

    // Verify user is admin/owner
    const member = await prisma.serverMember.findUnique({
      where: {
        serverId_userId: {
          serverId,
          userId: req.user!.userId,
        },
      },
    });

    if (!member || !['ADMIN', 'OWNER'].includes(member.role)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    // Verify rule exists and belongs to server
    const existingRule = await prisma.autoModRule.findUnique({
      where: { id: ruleId },
    });

    if (!existingRule || existingRule.serverId !== serverId) {
      return res.status(404).json({ error: 'Rule not found' });
    }

    await prisma.autoModRule.delete({
      where: { id: ruleId },
    });

    res.json({ message: 'Rule deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete automod rule', {
      error,
      correlationId: req.correlationId,
      ruleId: req.params.ruleId,
    });
    res.status(500).json({ error: 'Failed to delete automod rule' });
  }
};

/**
 * Get mod action log for a server
 */
export const getModActions = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId } = req.params;
    const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 50, 1), 100);
    const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);

    // Verify user is admin/owner
    const member = await prisma.serverMember.findUnique({
      where: {
        serverId_userId: {
          serverId,
          userId: req.user!.userId,
        },
      },
    });

    if (!member || !['ADMIN', 'OWNER'].includes(member.role)) {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const actions = await prisma.modAction.findMany({
      where: { serverId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        moderator: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    });

    const total = await prisma.modAction.count({
      where: { serverId },
    });

    res.json({
      actions,
      total,
      limit,
      offset,
    });
  } catch (error) {
    logger.error('Failed to get mod actions', {
      error,
      correlationId: req.correlationId,
      serverId: req.params.serverId,
    });
    res.status(500).json({ error: 'Failed to get mod actions' });
  }
};
