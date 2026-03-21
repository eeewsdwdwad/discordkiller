import { Response } from 'express';
import {
  createServer,
  getUserServers,
  getServerById,
  updateServer,
  deleteServer,
} from '../../modules/servers/servers.controller.js';
import { prismaMock } from '../mocks/prisma.js';
import { mockUser } from '../fixtures/users.js';
import { mockServer, mockServerWithDetails, mockChannel } from '../fixtures/servers.js';
import { AuthRequest } from '../../middleware/auth.js';

jest.mock('../../config/database.js', () => ({
  default: prismaMock,
}));

describe('Servers Controller', () => {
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

  describe('createServer', () => {
    it('should create a new server with default channel', async () => {
      const serverData = {
        name: 'Test Server',
        icon: null,
      };

      mockReq.body = serverData;
      prismaMock.server.create.mockResolvedValue(mockServerWithDetails as any);

      await createServer(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.server.create).toHaveBeenCalledWith({
        data: {
          name: serverData.name,
          icon: serverData.icon,
          ownerId: mockUser.id,
          members: {
            create: {
              userId: mockUser.id,
              role: 'OWNER',
            },
          },
          channels: {
            create: {
              name: 'general',
              type: 'TEXT',
              position: 0,
            },
          },
        },
        include: expect.any(Object),
      });
      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith(mockServerWithDetails);
    });

    it('should return 400 for invalid input', async () => {
      mockReq.body = {
        name: '', // empty name
      };

      await createServer(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        error: expect.any(String),
      });
    });
  });

  describe('getUserServers', () => {
    it('should return all servers user is a member of', async () => {
      prismaMock.server.findMany.mockResolvedValue([mockServerWithDetails] as any);

      await getUserServers(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.server.findMany).toHaveBeenCalledWith({
        where: {
          members: {
            some: {
              userId: mockUser.id,
            },
          },
        },
        include: expect.any(Object),
        orderBy: {
          createdAt: 'asc',
        },
      });
      expect(jsonMock).toHaveBeenCalledWith([mockServerWithDetails]);
    });

    it('should return empty array if user has no servers', async () => {
      prismaMock.server.findMany.mockResolvedValue([]);

      await getUserServers(mockReq as AuthRequest, mockRes as Response);

      expect(jsonMock).toHaveBeenCalledWith([]);
    });
  });

  describe('getServerById', () => {
    it('should return server details if user is a member', async () => {
      mockReq.params = { id: mockServer.id };
      prismaMock.server.findUnique.mockResolvedValue(mockServerWithDetails as any);

      await getServerById(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.server.findUnique).toHaveBeenCalledWith({
        where: { id: mockServer.id },
        include: expect.any(Object),
      });
      expect(jsonMock).toHaveBeenCalledWith(mockServerWithDetails);
    });

    it('should return 404 if server not found', async () => {
      mockReq.params = { id: 'nonexistent-id' };
      prismaMock.server.findUnique.mockResolvedValue(null);

      await getServerById(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Server not found',
      });
    });

    it('should return 403 if user is not a member', async () => {
      mockReq.params = { id: mockServer.id };
      mockReq.user = {
        userId: 'different-user-id',
        email: 'other@example.com',
      };

      prismaMock.server.findUnique.mockResolvedValue({
        ...mockServerWithDetails,
        members: [], // User not in members list
      } as any);

      await getServerById(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Access denied',
      });
    });
  });

  describe('updateServer', () => {
    it('should update server if user is owner', async () => {
      const updateData = {
        name: 'Updated Server Name',
      };

      mockReq.params = { id: mockServer.id };
      mockReq.body = updateData;

      prismaMock.serverMember.findFirst.mockResolvedValue({
        id: 'member-123',
        userId: mockUser.id,
        serverId: mockServer.id,
        role: 'OWNER',
        joinedAt: new Date(),
      } as any);

      prismaMock.server.update.mockResolvedValue({
        ...mockServerWithDetails,
        name: updateData.name,
      } as any);

      await updateServer(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.serverMember.findFirst).toHaveBeenCalledWith({
        where: {
          serverId: mockServer.id,
          userId: mockUser.id,
          role: {
            in: ['OWNER', 'ADMIN'],
          },
        },
      });
      expect(prismaMock.server.update).toHaveBeenCalled();
      expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
        name: updateData.name,
      }));
    });

    it('should return 403 if user is not owner or admin', async () => {
      mockReq.params = { id: mockServer.id };
      mockReq.body = { name: 'New Name' };

      prismaMock.serverMember.findFirst.mockResolvedValue(null);

      await updateServer(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Only server owner or admin can update server',
      });
    });
  });

  describe('deleteServer', () => {
    it('should delete server if user is owner', async () => {
      mockReq.params = { id: mockServer.id };

      prismaMock.server.findUnique.mockResolvedValue({
        ownerId: mockUser.id,
      } as any);

      prismaMock.server.delete.mockResolvedValue(mockServer as any);

      await deleteServer(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.server.delete).toHaveBeenCalledWith({
        where: { id: mockServer.id },
      });
      expect(jsonMock).toHaveBeenCalledWith({
        message: 'Server deleted successfully',
      });
    });

    it('should return 403 if user is not owner', async () => {
      mockReq.params = { id: mockServer.id };

      prismaMock.server.findUnique.mockResolvedValue({
        ownerId: 'different-user-id',
      } as any);

      await deleteServer(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Only server owner can delete server',
      });
    });

    it('should return 404 if server not found', async () => {
      mockReq.params = { id: 'nonexistent-id' };
      prismaMock.server.findUnique.mockResolvedValue(null);

      await deleteServer(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Server not found',
      });
    });
  });
});
