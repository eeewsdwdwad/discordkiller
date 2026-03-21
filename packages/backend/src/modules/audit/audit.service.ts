import prisma from '../../config/database.js';
import { logger } from '../../utils/logger.js';

export interface AuditLogEntry {
  serverId: string;
  userId?: string;
  action: string;
  targetType?: string;
  targetId?: string;
  changes?: any;
  reason?: string;
  metadata?: any;
}

export interface AuditLogFilters {
  serverId: string;
  action?: string;
  userId?: string;
  targetType?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}

export class AuditService {
  /**
   * Log an action to the audit log
   */
  static async logAction(entry: AuditLogEntry): Promise<void> {
    try {
      await prisma.auditLog.create({
        data: {
          serverId: entry.serverId,
          userId: entry.userId,
          action: entry.action,
          targetType: entry.targetType,
          targetId: entry.targetId,
          changes: entry.changes,
          reason: entry.reason,
          metadata: entry.metadata,
        },
      });
    } catch (error) {
      logger.error('Failed to create audit log entry', { error, entry });
      // Don't throw - audit logging should not break the main operation
    }
  }

  /**
   * Get audit logs with filters
   */
  static async getAuditLog(filters: AuditLogFilters) {
    const where: any = {
      serverId: filters.serverId,
    };

    if (filters.action) {
      where.action = filters.action;
    }

    if (filters.userId) {
      where.userId = filters.userId;
    }

    if (filters.targetType) {
      where.targetType = filters.targetType;
    }

    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = filters.startDate;
      }
      if (filters.endDate) {
        where.createdAt.lte = filters.endDate;
      }
    }

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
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
        take: filters.limit || 50,
        skip: filters.offset || 0,
      }),
      prisma.auditLog.count({ where }),
    ]);

    return {
      logs,
      total,
      limit: filters.limit || 50,
      offset: filters.offset || 0,
    };
  }

  /**
   * Export audit logs as CSV or JSON
   */
  static async exportAuditLog(
    filters: AuditLogFilters,
    format: 'csv' | 'json'
  ): Promise<string> {
    const where: any = {
      serverId: filters.serverId,
    };

    if (filters.action) {
      where.action = filters.action;
    }

    if (filters.userId) {
      where.userId = filters.userId;
    }

    if (filters.targetType) {
      where.targetType = filters.targetType;
    }

    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = filters.startDate;
      }
      if (filters.endDate) {
        where.createdAt.lte = filters.endDate;
      }
    }

    const logs = await prisma.auditLog.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10000, // Max export limit
    });

    if (format === 'json') {
      return JSON.stringify(logs, null, 2);
    }

    // CSV format
    const headers = [
      'ID',
      'Timestamp',
      'User',
      'Action',
      'Target Type',
      'Target ID',
      'Reason',
    ];

    const rows = logs.map((log) => [
      log.id,
      log.createdAt.toISOString(),
      log.user?.username || 'System',
      log.action,
      log.targetType || '',
      log.targetId || '',
      log.reason || '',
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) =>
        row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')
      ),
    ].join('\n');

    return csvContent;
  }

  /**
   * Clean up old audit logs (retention policy: 90 days)
   */
  static async cleanupOldLogs(): Promise<number> {
    const retentionDays = 90;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - retentionDays);

    try {
      const result = await prisma.auditLog.deleteMany({
        where: {
          createdAt: {
            lt: cutoffDate,
          },
        },
      });

      logger.info('Cleaned up old audit logs', {
        deletedCount: result.count,
        cutoffDate,
      });

      return result.count;
    } catch (error) {
      logger.error('Failed to cleanup old audit logs', { error });
      throw error;
    }
  }

  /**
   * Get available action types for filtering
   */
  static async getActionTypes(serverId: string): Promise<string[]> {
    const actions = await prisma.auditLog.findMany({
      where: { serverId },
      select: { action: true },
      distinct: ['action'],
    });

    return actions.map((a) => a.action);
  }

  /**
   * Get available target types for filtering
   */
  static async getTargetTypes(serverId: string): Promise<string[]> {
    const types = await prisma.auditLog.findMany({
      where: { serverId, targetType: { not: null } },
      select: { targetType: true },
      distinct: ['targetType'],
    });

    return types.map((t) => t.targetType!).filter(Boolean);
  }
}
