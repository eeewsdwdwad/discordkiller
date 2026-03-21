import { Request, Response } from 'express';
import { getNotifications, markAsRead, markAllAsRead } from '../notifications.controller';
import prisma from '../../../config/database';
import { jest } from '@jest/globals';

jest.mock('../../../config/database', () => ({
  __esModule: true,
  default: {
    notification: {
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
  },
}));

describe('Notifications Controller', () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jsonMock = jest.fn();
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });

    mockReq = {
      user: { userId: 'user-123', email: 'test@example.com' },
      query: {},
    };

    mockRes = {
      json: jsonMock,
      status: statusMock,
    };

    jest.clearAllMocks();
  });

  describe('getNotifications', () => {
    it('should return paginated notifications', async () => {
      const mockNotifications = [
        { id: '1', title: 'Test 1', read: false },
        { id: '2', title: 'Test 2', read: true },
      ];

      (prisma.notification.findMany as jest.Mock).mockResolvedValue(mockNotifications);
      (prisma.notification.count as jest.Mock)
        .mockResolvedValueOnce(2) // total
        .mockResolvedValueOnce(1); // unread

      await getNotifications(mockReq as any, mockRes as Response);

      expect(jsonMock).toHaveBeenCalledWith({
        notifications: mockNotifications,
        total: 2,
        unreadCount: 1,
        hasMore: false,
      });
    });

    it('should handle errors', async () => {
      (prisma.notification.findMany as jest.Mock).mockRejectedValue(
        new Error('Database error')
      );

      await getNotifications(mockReq as any, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(500);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Failed to get notifications',
      });
    });
  });

  describe('markAsRead', () => {
    it('should mark notification as read', async () => {
      mockReq.params = { id: 'notif-123' };

      const mockNotification = {
        id: 'notif-123',
        userId: 'user-123',
        read: false,
      };

      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(mockNotification);
      (prisma.notification.update as jest.Mock).mockResolvedValue({
        ...mockNotification,
        read: true,
      });

      await markAsRead(mockReq as any, mockRes as Response);

      expect(prisma.notification.update).toHaveBeenCalledWith({
        where: { id: 'notif-123' },
        data: { read: true },
      });
      expect(jsonMock).toHaveBeenCalled();
    });

    it('should return 404 for non-existent notification', async () => {
      mockReq.params = { id: 'notif-123' };
      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(null);

      await markAsRead(mockReq as any, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'Notification not found' });
    });

    it('should return 403 for unauthorized access', async () => {
      mockReq.params = { id: 'notif-123' };

      const mockNotification = {
        id: 'notif-123',
        userId: 'other-user',
        read: false,
      };

      (prisma.notification.findUnique as jest.Mock).mockResolvedValue(mockNotification);

      await markAsRead(mockReq as any, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'Access denied' });
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all notifications as read', async () => {
      (prisma.notification.updateMany as jest.Mock).mockResolvedValue({ count: 5 });

      await markAllAsRead(mockReq as any, mockRes as Response);

      expect(prisma.notification.updateMany).toHaveBeenCalledWith({
        where: {
          userId: 'user-123',
          read: false,
        },
        data: { read: true },
      });
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'All notifications marked as read',
      });
    });
  });
});
