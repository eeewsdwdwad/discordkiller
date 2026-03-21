import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { getChannelVoiceSessions, joinVoiceChannel, leaveVoiceChannel } from '../../modules/voice/voice.controller';
import type { Response } from 'express';
import type { AuthRequest } from '../../middleware/auth';

// Mock prisma
const mockPrisma = {
  channel: {
    findUnique: jest.fn(),
  },
  voiceSession: {
    findMany: jest.fn(),
    findFirst: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
  },
};

jest.mock('../../config/database.js', () => ({
  __esModule: true,
  default: mockPrisma,
}));

jest.mock('../../utils/logger.js', () => ({
  logger: {
    error: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
  },
}));

describe('Voice Controller', () => {
  let mockRequest: Partial<AuthRequest>;
  let mockResponse: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jsonMock = jest.fn();
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });

    mockRequest = {
      params: {},
      body: {},
      user: { userId: 'user-123', email: 'test@example.com' },
    };

    mockResponse = {
      json: jsonMock,
      status: statusMock,
    };

    jest.clearAllMocks();
  });

  describe('getChannelVoiceSessions', () => {
    it('should return active voice sessions for a channel', async () => {
      const mockChannel = {
        id: 'channel-123',
        type: 'VOICE',
        server: {
          members: [{ userId: 'user-123' }],
        },
      };

      const mockSessions = [
        {
          id: 'session-1',
          channelId: 'channel-123',
          userId: 'user-456',
          joinedAt: new Date(),
          leftAt: null,
          user: {
            id: 'user-456',
            username: 'testuser',
            avatar: null,
            status: 'ONLINE',
          },
        },
      ];

      mockPrisma.channel.findUnique.mockResolvedValue(mockChannel);
      mockPrisma.voiceSession.findMany.mockResolvedValue(mockSessions);

      mockRequest.params = { channelId: 'channel-123' };

      await getChannelVoiceSessions(mockRequest as AuthRequest, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith(mockSessions);
    });

    it('should return 404 if channel not found', async () => {
      mockPrisma.channel.findUnique.mockResolvedValue(null);

      mockRequest.params = { channelId: 'invalid-channel' };

      await getChannelVoiceSessions(mockRequest as AuthRequest, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'Channel not found' });
    });

    it('should return 400 if channel is not a voice channel', async () => {
      const mockChannel = {
        id: 'channel-123',
        type: 'TEXT',
        server: {
          members: [{ userId: 'user-123' }],
        },
      };

      mockPrisma.channel.findUnique.mockResolvedValue(mockChannel);

      mockRequest.params = { channelId: 'channel-123' };

      await getChannelVoiceSessions(mockRequest as AuthRequest, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'Channel is not a voice channel' });
    });

    it('should return 403 if user is not a member', async () => {
      const mockChannel = {
        id: 'channel-123',
        type: 'VOICE',
        server: {
          members: [],
        },
      };

      mockPrisma.channel.findUnique.mockResolvedValue(mockChannel);

      mockRequest.params = { channelId: 'channel-123' };

      await getChannelVoiceSessions(mockRequest as AuthRequest, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(403);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'Access denied' });
    });
  });

  describe('joinVoiceChannel', () => {
    it('should create a new voice session', async () => {
      const mockChannel = {
        id: 'channel-123',
        type: 'VOICE',
        server: {
          members: [{ userId: 'user-123' }],
        },
      };

      const mockSession = {
        id: 'session-1',
        channelId: 'channel-123',
        userId: 'user-123',
        joinedAt: new Date(),
        user: {
          id: 'user-123',
          username: 'testuser',
          avatar: null,
          status: 'ONLINE',
        },
      };

      mockPrisma.channel.findUnique.mockResolvedValue(mockChannel);
      mockPrisma.voiceSession.findFirst.mockResolvedValue(null);
      mockPrisma.voiceSession.updateMany.mockResolvedValue({ count: 0 });
      mockPrisma.voiceSession.create.mockResolvedValue(mockSession);

      mockRequest.params = { channelId: 'channel-123' };

      await joinVoiceChannel(mockRequest as AuthRequest, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith(mockSession);
    });

    it('should return existing session if already in channel', async () => {
      const mockChannel = {
        id: 'channel-123',
        type: 'VOICE',
        server: {
          members: [{ userId: 'user-123' }],
        },
      };

      const existingSession = {
        id: 'session-1',
        channelId: 'channel-123',
        userId: 'user-123',
        joinedAt: new Date(),
        leftAt: null,
      };

      mockPrisma.channel.findUnique.mockResolvedValue(mockChannel);
      mockPrisma.voiceSession.findFirst.mockResolvedValue(existingSession);

      mockRequest.params = { channelId: 'channel-123' };

      await joinVoiceChannel(mockRequest as AuthRequest, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith(existingSession);
    });

    it('should return 404 if channel not found', async () => {
      mockPrisma.channel.findUnique.mockResolvedValue(null);

      mockRequest.params = { channelId: 'invalid-channel' };

      await joinVoiceChannel(mockRequest as AuthRequest, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'Channel not found' });
    });
  });

  describe('leaveVoiceChannel', () => {
    it('should close active voice session', async () => {
      const mockSession = {
        id: 'session-1',
        channelId: 'channel-123',
        userId: 'user-123',
        joinedAt: new Date(),
        leftAt: null,
      };

      mockPrisma.voiceSession.findFirst.mockResolvedValue(mockSession);
      mockPrisma.voiceSession.update.mockResolvedValue({
        ...mockSession,
        leftAt: new Date(),
      });

      mockRequest.params = { channelId: 'channel-123' };

      await leaveVoiceChannel(mockRequest as AuthRequest, mockResponse as Response);

      expect(jsonMock).toHaveBeenCalledWith({ message: 'Left voice channel successfully' });
    });

    it('should return 404 if no active session found', async () => {
      mockPrisma.voiceSession.findFirst.mockResolvedValue(null);

      mockRequest.params = { channelId: 'channel-123' };

      await leaveVoiceChannel(mockRequest as AuthRequest, mockResponse as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'No active voice session found' });
    });
  });
});
