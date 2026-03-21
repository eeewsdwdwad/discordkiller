import { Response } from 'express';
import { jest } from '@jest/globals';
import {
  getCurrentUser,
  updateCurrentUser,
  getUserById,
} from '../../modules/users/users.controller.js';
import { prismaMock } from '../mocks/prisma.js';
import { mockUser, mockUser2 } from '../fixtures/users.js';
import { AuthRequest } from '../../middleware/auth.js';

jest.mock('../../config/database.js', () => ({
  default: prismaMock,
}));

describe('Users Controller', () => {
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

  describe('getCurrentUser', () => {
    it('should return current user profile', async () => {
      prismaMock.user.findUnique.mockResolvedValue(mockUser as any);

      await getCurrentUser(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { id: mockUser.id },
        select: expect.any(Object),
      });

      expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
        id: mockUser.id,
        email: mockUser.email,
        username: mockUser.username,
      }));
    });

    it('should return 404 if user not found', async () => {
      prismaMock.user.findUnique.mockResolvedValue(null);

      await getCurrentUser(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'User not found',
      });
    });
  });

  describe('updateCurrentUser', () => {
    it('should update user profile', async () => {
      const updateData = {
        username: 'newusername',
        bio: 'New bio',
        status: 'DND' as const,
      };

      mockReq.body = updateData;

      prismaMock.user.findFirst.mockResolvedValue(null); // Username not taken
      prismaMock.user.update.mockResolvedValue({
        ...mockUser,
        ...updateData,
      } as any);

      await updateCurrentUser(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.user.findFirst).toHaveBeenCalledWith({
        where: {
          username: updateData.username,
          NOT: { id: mockUser.id },
        },
      });

      expect(prismaMock.user.update).toHaveBeenCalledWith({
        where: { id: mockUser.id },
        data: {
          username: updateData.username,
          bio: updateData.bio,
          status: updateData.status,
        },
        select: expect.any(Object),
      });

      expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining(updateData));
    });

    it('should return 400 if username is already taken', async () => {
      mockReq.body = {
        username: 'existinguser',
      };

      prismaMock.user.findFirst.mockResolvedValue(mockUser2 as any);

      await updateCurrentUser(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Username already taken',
      });
    });

    it('should allow updating without changing username', async () => {
      const updateData = {
        bio: 'Updated bio',
        customStatus: 'Working',
      };

      mockReq.body = updateData;

      prismaMock.user.update.mockResolvedValue({
        ...mockUser,
        ...updateData,
      } as any);

      await updateCurrentUser(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.user.findFirst).not.toHaveBeenCalled();
      expect(prismaMock.user.update).toHaveBeenCalled();
    });

    it('should allow clearing optional fields', async () => {
      mockReq.body = {
        bio: null,
        customStatus: null,
        avatar: null,
      };

      prismaMock.user.update.mockResolvedValue({
        ...mockUser,
        bio: null,
        customStatus: null,
        avatar: null,
      } as any);

      await updateCurrentUser(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.user.update).toHaveBeenCalledWith({
        where: { id: mockUser.id },
        data: {
          bio: null,
          customStatus: null,
          avatar: null,
        },
        select: expect.any(Object),
      });
    });
  });

  describe('getUserById', () => {
    it('should return user profile by ID', async () => {
      mockReq.params = { id: mockUser2.id };

      prismaMock.user.findUnique.mockResolvedValue(mockUser2 as any);

      await getUserById(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { id: mockUser2.id },
        select: expect.any(Object),
      });

      expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
        id: mockUser2.id,
        username: mockUser2.username,
      }));
    });

    it('should return 404 if user not found', async () => {
      mockReq.params = { id: 'nonexistent-id' };

      prismaMock.user.findUnique.mockResolvedValue(null);

      await getUserById(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'User not found',
      });
    });

    it('should not return email or password hash', async () => {
      mockReq.params = { id: mockUser2.id };

      prismaMock.user.findUnique.mockResolvedValue(mockUser2 as any);

      await getUserById(mockReq as AuthRequest, mockRes as Response);

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { id: mockUser2.id },
        select: expect.not.objectContaining({
          email: true,
          passwordHash: true,
        }),
      });
    });
  });
});
