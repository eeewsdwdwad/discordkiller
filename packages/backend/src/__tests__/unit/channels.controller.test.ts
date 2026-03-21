import { Response } from 'express';
import {
  createChannel,
  getServerChannels,
  updateChannel,
  deleteChannel,
} from '../../modules/channels/channels.controller.js';
import { prismaMock } from '../mocks/prisma.js';
import { mockUser } from '../fixtures/users.js';
import { mockServer, mockChannel, mockChannel2, mockServerMember } from '../fixtures/servers.js';
import { AuthRequest } from '../../middleware/auth.js';

jest.mock('../../config/database.js', () => ({
  default: prismaMock,
}));

describe('Channels Controller', () => {
  let mockReq: Partial<AuthRequest>;
  let mockRes: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jsonMock = jest.fn();
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });

    mockReq = {
      user: {
        userId: mockUser.id,
        email: mockUser.email,
      },
      body: {},
      params: {},
    };

    mockRes = {
      status: statusMock,
      json: jsonMock,
    };

    jest.clearAllMocks();
  });

  describe('createChannel', () => {
    it('should create a new channel if user is admin or owner', async () => {
      const channelData = {
        name: 'new-channel',
        type: 'TEXT' as const,
      };

      mockReq.params = { serverId: mockServer.id };
      mockReq.body = channelData;

      prismaMock.serverMember.findFirst.mockResolvedValue({
        ...mockServerMember,
        role: 'OWNER',
      } as any);

      prismaMock.channel.findFirst.mockResolvedValue({
        position: 1,
      } as any);

      prismaMock.channel.create.mockResolvedValue({
        ...mockChannel,
        name: channelData.name,
        position: 2,
      } as any);

      await createChannel(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.serverMember.findFirst).toHaveBeenCalledWith({
        where: {
          serverId: mockServer.id,
          userId: mockUser.id,
          role: {
            in: ['OWNER', 'ADMIN'],
          },
        },
      });

      expect(prismaMock.channel.create).toHaveBeenCalledWith({
        data: {
          name: channelData.name,
          type: channelData.type,
          serverId: mockServer.id,
          categoryId: undefined,
          position: 2,
        },
      });

      expect(statusMock).toHaveBeenCalledWith(201);
    });

    it('should return 403 if user is not admin or owner', async () => {
      mockReq.params = { serverId: mockServer.id };
      mockReq.body = { name: 'new-channel', type: 'TEXT' };

      prismaMock.serverMember.findFirst.mockResolvedValue(null);

      await createChannel(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Only admins and owners can create channels',
      });
    });

    it('should set position to 0 if no channels exist', async () => {
      mockReq.params = { serverId: mockServer.id };
      mockReq.body = { name: 'first-channel', type: 'TEXT' };

      prismaMock.serverMember.findFirst.mockResolvedValue({
        ...mockServerMember,
        role: 'ADMIN',
      } as any);

      prismaMock.channel.findFirst.mockResolvedValue(null);
      prismaMock.channel.create.mockResolvedValue({
        ...mockChannel,
        position: 0,
      } as any);

      await createChannel(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.channel.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          position: 0,
        }),
      });
    });
  });

  describe('getServerChannels', () => {
    it('should return all channels if user is a member', async () => {
      mockReq.params = { serverId: mockServer.id };

      prismaMock.serverMember.findFirst.mockResolvedValue(mockServerMember as any);
      prismaMock.channel.findMany.mockResolvedValue([mockChannel, mockChannel2] as any);

      await getServerChannels(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.serverMember.findFirst).toHaveBeenCalledWith({
        where: {
          serverId: mockServer.id,
          userId: mockUser.id,
        },
      });

      expect(prismaMock.channel.findMany).toHaveBeenCalledWith({
        where: { serverId: mockServer.id },
        orderBy: [
          { position: 'asc' },
          { createdAt: 'asc' },
        ],
      });

      expect(jsonMock).toHaveBeenCalledWith([mockChannel, mockChannel2]);
    });

    it('should return 403 if user is not a member', async () => {
      mockReq.params = { serverId: mockServer.id };

      prismaMock.serverMember.findFirst.mockResolvedValue(null);

      await getServerChannels(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Access denied',
      });
    });
  });

  describe('updateChannel', () => {
    it('should update channel if user is admin or owner', async () => {
      const updateData = {
        name: 'updated-channel',
        position: 5,
      };

      mockReq.params = { id: mockChannel.id };
      mockReq.body = updateData;

      prismaMock.channel.findUnique.mockResolvedValue(mockChannel as any);
      prismaMock.serverMember.findFirst.mockResolvedValue({
        ...mockServerMember,
        role: 'OWNER',
      } as any);

      prismaMock.channel.update.mockResolvedValue({
        ...mockChannel,
        ...updateData,
      } as any);

      await updateChannel(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.channel.update).toHaveBeenCalledWith({
        where: { id: mockChannel.id },
        data: {
          name: updateData.name,
          position: updateData.position,
        },
      });

      expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining(updateData));
    });

    it('should return 404 if channel not found', async () => {
      mockReq.params = { id: 'nonexistent-id' };
      mockReq.body = { name: 'new-name' };

      prismaMock.channel.findUnique.mockResolvedValue(null);

      await updateChannel(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Channel not found',
      });
    });

    it('should return 403 if user is not admin or owner', async () => {
      mockReq.params = { id: mockChannel.id };
      mockReq.body = { name: 'new-name' };

      prismaMock.channel.findUnique.mockResolvedValue(mockChannel as any);
      prismaMock.serverMember.findFirst.mockResolvedValue(null);

      await updateChannel(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Only admins and owners can update channels',
      });
    });
  });

  describe('deleteChannel', () => {
    it('should delete channel if user is admin or owner', async () => {
      mockReq.params = { id: mockChannel.id };

      prismaMock.channel.findUnique.mockResolvedValue(mockChannel as any);
      prismaMock.serverMember.findFirst.mockResolvedValue({
        ...mockServerMember,
        role: 'OWNER',
      } as any);
      prismaMock.channel.count.mockResolvedValue(2);
      prismaMock.channel.delete.mockResolvedValue(mockChannel as any);

      await deleteChannel(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.channel.delete).toHaveBeenCalledWith({
        where: { id: mockChannel.id },
      });

      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Channel deleted successfully',
      });
    });

    it('should return 400 if trying to delete last channel', async () => {
      mockReq.params = { id: mockChannel.id };

      prismaMock.channel.findUnique.mockResolvedValue(mockChannel as any);
      prismaMock.serverMember.findFirst.mockResolvedValue({
        ...mockServerMember,
        role: 'OWNER',
      } as any);
      prismaMock.channel.count.mockResolvedValue(1);

      await deleteChannel(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Cannot delete the last channel in a server',
      });
    });

    it('should return 403 if user is not admin or owner', async () => {
      mockReq.params = { id: mockChannel.id };

      prismaMock.channel.findUnique.mockResolvedValue(mockChannel as any);
      prismaMock.serverMember.findFirst.mockResolvedValue(null);

      await deleteChannel(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
    });
  });
});
