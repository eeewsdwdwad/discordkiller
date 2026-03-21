import { Response } from 'express';
import {
  createMessage,
  getChannelMessages,
  updateMessage,
  deleteMessage,
} from '../../modules/messages/messages.controller.js';
import { prismaMock } from '../mocks/prisma.js';
import { mockUser, mockUser2 } from '../fixtures/users.js';
import { mockChannel, mockServerMember } from '../fixtures/servers.js';
import { mockMessage, mockMessageWithUser, mockMessage2WithUser } from '../fixtures/messages.js';
import { AuthRequest } from '../../middleware/auth.js';

jest.mock('../../config/database.js', () => ({
  default: prismaMock,
}));

describe('Messages Controller', () => {
  let mockReq: Partial<AuthRequest>;
  let mockRes: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;
  let mockIo: any;

  beforeEach(() => {
    jsonMock = jest.fn();
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });

    mockIo = {
      to: jest.fn().mockReturnThis(),
      emit: jest.fn(),
    };

    mockReq = {
      user: {
        userId: mockUser.id,
        email: mockUser.email,
      },
      body: {},
      params: {},
      query: {},
      app: {
        get: jest.fn().mockReturnValue(mockIo),
      } as any,
    };

    mockRes = {
      status: statusMock,
      json: jsonMock,
    };

    jest.clearAllMocks();
  });

  describe('createMessage', () => {
    it('should create a message and emit socket event', async () => {
      const messageData = {
        content: 'Hello, world!',
        channelId: mockChannel.id,
      };

      mockReq.body = messageData;

      prismaMock.channel.findUnique.mockResolvedValue({
        ...mockChannel,
        server: {
          members: [mockServerMember],
        },
      } as any);

      prismaMock.message.create.mockResolvedValue(mockMessageWithUser as any);

      await createMessage(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.message.create).toHaveBeenCalledWith({
        data: {
          content: messageData.content,
          channelId: messageData.channelId,
          userId: mockUser.id,
        },
        include: expect.any(Object),
      });

      expect(mockIo.to).toHaveBeenCalledWith(`channel:${mockChannel.id}`);
      expect(mockIo.emit).toHaveBeenCalledWith('message:new', mockMessageWithUser);
      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith(mockMessageWithUser);
    });

    it('should return 404 if channel not found', async () => {
      mockReq.body = {
        content: 'Test message',
        channelId: 'nonexistent-channel',
      };

      prismaMock.channel.findUnique.mockResolvedValue(null);

      await createMessage(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Channel not found',
      });
    });

    it('should return 403 if user is not a member', async () => {
      mockReq.body = {
        content: 'Test message',
        channelId: mockChannel.id,
      };

      prismaMock.channel.findUnique.mockResolvedValue({
        ...mockChannel,
        server: {
          members: [], // User not in members
        },
      } as any);

      await createMessage(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Access denied',
      });
    });
  });

  describe('getChannelMessages', () => {
    it('should return messages for a channel', async () => {
      mockReq.params = { channelId: mockChannel.id };

      prismaMock.channel.findUnique.mockResolvedValue({
        ...mockChannel,
        server: {
          members: [mockServerMember],
        },
      } as any);

      prismaMock.message.findMany.mockResolvedValue([
        mockMessage2WithUser,
        mockMessageWithUser,
      ] as any);

      await getChannelMessages(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.message.findMany).toHaveBeenCalledWith({
        where: {
          channelId: mockChannel.id,
        },
        include: expect.any(Object),
        orderBy: {
          createdAt: 'desc',
        },
        take: 50,
      });

      // Messages should be reversed (oldest first)
      expect(jsonMock).toHaveBeenCalledWith([
        mockMessageWithUser,
        mockMessage2WithUser,
      ]);
    });

    it('should support pagination with before parameter', async () => {
      const beforeDate = new Date('2024-01-01T12:00:00Z');
      mockReq.params = { channelId: mockChannel.id };
      mockReq.query = { before: beforeDate.toISOString() };

      prismaMock.channel.findUnique.mockResolvedValue({
        ...mockChannel,
        server: {
          members: [mockServerMember],
        },
      } as any);

      prismaMock.message.findMany.mockResolvedValue([]);

      await getChannelMessages(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.message.findMany).toHaveBeenCalledWith({
        where: {
          channelId: mockChannel.id,
          createdAt: {
            lt: beforeDate,
          },
        },
        include: expect.any(Object),
        orderBy: {
          createdAt: 'desc',
        },
        take: 50,
      });
    });

    it('should support custom limit', async () => {
      mockReq.params = { channelId: mockChannel.id };
      mockReq.query = { limit: '100' };

      prismaMock.channel.findUnique.mockResolvedValue({
        ...mockChannel,
        server: {
          members: [mockServerMember],
        },
      } as any);

      prismaMock.message.findMany.mockResolvedValue([]);

      await getChannelMessages(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.message.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          take: 100,
        })
      );
    });
  });

  describe('updateMessage', () => {
    it('should update message if user owns it', async () => {
      const updateData = {
        content: 'Updated message content',
      };

      mockReq.params = { id: mockMessage.id };
      mockReq.body = updateData;

      prismaMock.message.findUnique.mockResolvedValue({
        ...mockMessage,
        channel: mockChannel,
      } as any);

      prismaMock.message.update.mockResolvedValue({
        ...mockMessageWithUser,
        content: updateData.content,
        editedAt: new Date(),
      } as any);

      await updateMessage(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.message.update).toHaveBeenCalledWith({
        where: { id: mockMessage.id },
        data: {
          content: updateData.content,
          editedAt: expect.any(Date),
        },
        include: expect.any(Object),
      });

      expect(mockIo.to).toHaveBeenCalledWith(`channel:${mockChannel.id}`);
      expect(mockIo.emit).toHaveBeenCalledWith('message:update', expect.any(Object));
    });

    it('should return 403 if user does not own message', async () => {
      mockReq.params = { id: mockMessage.id };
      mockReq.body = { content: 'Updated content' };
      mockReq.user = {
        userId: 'different-user-id',
        email: 'other@example.com',
      };

      prismaMock.message.findUnique.mockResolvedValue({
        ...mockMessage,
        channel: mockChannel,
      } as any);

      await updateMessage(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'You can only edit your own messages',
      });
    });

    it('should return 400 if content is empty', async () => {
      mockReq.params = { id: mockMessage.id };
      mockReq.body = { content: '   ' };

      await updateMessage(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Message content is required',
      });
    });
  });

  describe('deleteMessage', () => {
    it('should delete message if user owns it', async () => {
      mockReq.params = { id: mockMessage.id };

      prismaMock.message.findUnique.mockResolvedValue({
        ...mockMessage,
        channel: {
          ...mockChannel,
          server: {
            members: [mockServerMember],
          },
        },
      } as any);

      prismaMock.message.delete.mockResolvedValue(mockMessage as any);

      await deleteMessage(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.message.delete).toHaveBeenCalledWith({
        where: { id: mockMessage.id },
      });

      expect(mockIo.to).toHaveBeenCalledWith(`channel:${mockChannel.id}`);
      expect(mockIo.emit).toHaveBeenCalledWith('message:delete', { id: mockMessage.id });
    });

    it('should delete message if user is admin', async () => {
      mockReq.params = { id: mockMessage.id };
      mockReq.user = {
        userId: mockUser2.id,
        email: mockUser2.email,
      };

      prismaMock.message.findUnique.mockResolvedValue({
        ...mockMessage,
        userId: mockUser.id, // Different user owns message
        channel: {
          ...mockChannel,
          server: {
            members: [
              {
                ...mockServerMember,
                userId: mockUser2.id,
                role: 'ADMIN',
              },
            ],
          },
        },
      } as any);

      prismaMock.message.delete.mockResolvedValue(mockMessage as any);

      await deleteMessage(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.message.delete).toHaveBeenCalled();
    });

    it('should return 403 if user does not own message and is not admin', async () => {
      mockReq.params = { id: mockMessage.id };
      mockReq.user = {
        userId: 'different-user-id',
        email: 'other@example.com',
      };

      prismaMock.message.findUnique.mockResolvedValue({
        ...mockMessage,
        channel: {
          ...mockChannel,
          server: {
            members: [
              {
                userId: 'different-user-id',
                role: 'MEMBER',
              },
            ],
          },
        },
      } as any);

      await deleteMessage(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Access denied',
      });
    });
  });
});
