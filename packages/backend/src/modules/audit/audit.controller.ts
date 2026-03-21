import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';
import { AuditService } from './audit.service.js';
import prisma from '../../config/database.js';

/**
 * Get audit log for a server with filters
 * @route GET /api/servers/:id/audit-log
 */
export const getAuditLog = async (req: AuthRequest, res: Response) => {
  try {
    const { id: serverId } = req.params;
    const {
      action,
      userId,
      targetType,
      startDate,
      endDate,
      limit,
      offset,
    } = req.query;

    // Check if user is admin or owner
    const member = await prisma.serverMember.findFirst({
      where: {
        serverId,
        userId: req.user!.userId,
        role: {
          in: ['OWNER', 'ADMIN'],
        },
      },
    });

    if (!member) {
      return res.status(403).json({
        error: 'Only server owners and admins can view audit logs',
      });
    }

    const filters = {
      serverId,
      action: action as string | undefined,
      userId: userId as string | undefined,
      targetType: targetType as string | undefined,
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
      limit: limit ? parseInt(limit as string) : 50,
      offset: offset ? parseInt(offset as string) : 0,
    };

    const result = await AuditService.getAuditLog(filters);

    res.json(result);
  } catch (error) {
    logger.error('Failed to get audit log', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      serverId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to get audit log' });
  }
};

/**
 * Export audit log as CSV or JSON
 * @route GET /api/servers/:id/audit-log/export
 */
export const exportAuditLog = async (req: AuthRequest, res: Response) => {
  try {
    const { id: serverId } = req.params;
    const {
      action,
      userId,
      targetType,
      startDate,
      endDate,
      format = 'csv',
    } = req.query;

    // Check if user is admin or owner
    const member = await prisma.serverMember.findFirst({
      where: {
        serverId,
        userId: req.user!.userId,
        role: {
          in: ['OWNER', 'ADMIN'],
        },
      },
    });

    if (!member) {
      return res.status(403).json({
        error: 'Only server owners and admins can export audit logs',
      });
    }

    const filters = {
      serverId,
      action: action as string | undefined,
      userId: userId as string | undefined,
      targetType: targetType as string | undefined,
      startDate: startDate ? new Date(startDate as string) : undefined,
      endDate: endDate ? new Date(endDate as string) : undefined,
    };

    const exportFormat = format === 'json' ? 'json' : 'csv';
    const content = await AuditService.exportAuditLog(filters, exportFormat);

    const filename = `audit-log-${serverId}-${Date.now()}.${exportFormat}`;
    const contentType =
      exportFormat === 'json' ? 'application/json' : 'text/csv';

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(content);
  } catch (error) {
    logger.error('Failed to export audit log', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      serverId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to export audit log' });
  }
};

/**
 * Get available filter options
 * @route GET /api/servers/:id/audit-log/filters
 */
export const getAuditLogFilters = async (req: AuthRequest, res: Response) => {
  try {
    const { id: serverId } = req.params;

    // Check if user is admin or owner
    const member = await prisma.serverMember.findFirst({
      where: {
        serverId,
        userId: req.user!.userId,
        role: {
          in: ['OWNER', 'ADMIN'],
        },
      },
    });

    if (!member) {
      return res.status(403).json({
        error: 'Only server owners and admins can view audit logs',
      });
    }

    const [actionTypes, targetTypes] = await Promise.all([
      AuditService.getActionTypes(serverId),
      AuditService.getTargetTypes(serverId),
    ]);

    res.json({
      actionTypes,
      targetTypes,
    });
  } catch (error) {
    logger.error('Failed to get audit log filters', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      serverId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to get audit log filters' });
  }
};
