import { Response } from 'express';
import { uploadFile, downloadFile, deleteFile, getChannelFiles } from '../../modules/files/files.controller';
import { prismaMock } from '../mocks/prisma';
import { AuthRequest } from '../../middleware/auth';
import fs from 'fs/promises';

jest.mock('../../config/database.js', () => ({
  default: prismaMock,
}));

jest.mock('fs/promises');

describe('Files Controller', () => {
  let mockReq: Partial<AuthRequest>;
  let mockRes: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jsonMock = jest.fn();
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });
    mockRes = {
      json: jsonMock,
      status: statusMock,
      setHeader: jest.fn(),
      send: jest.fn(),
    };
    mockReq = {
      user: { userId: 'user-123', email: 'test@example.com' },
      params: {},
      body: {},
      query: {},
    };
    jest.clearAllMocks();
  });

  describe('uploadFile', () => {
    it('should return 400 if no file provided', async () => {
      mockReq.file = undefined;

      await uploadFile(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'No file provided' });
    });

    it('should upload file successfully', async () => {
      const mockFile = {
        filename: 'test-123.jpg',
        originalname: 'test.jpg',
        mimetype: 'image/jpeg',
        size: 1024,
        path: 'uploads/test-123.jpg',
      } as Express.Multer.File;

      mockReq.file = mockFile;
      mockReq.body = { channelId: 'channel-123' };

      const mockChannel = {
        id: 'channel-123',
        server: {
          members: [{ userId: 'user-123' }],
        },
      };

      const mockCreatedFile = {
        id: 'file-123',
        filename: mockFile.filename,
        originalName: mockFile.originalname,
        mimetype: mockFile.mimetype,
        size: mockFile.size,
        path: mockFile.path,
        uploaderId: 'user-123',
        channelId: 'channel-123',
        messageId: null,
        createdAt: new Date(),
        uploader: {
          id: 'user-123',
          username: 'testuser',
          avatar: null,
        },
      };

      prismaMock.channel.findUnique.mockResolvedValue(mockChannel as any);
      prismaMock.file.create.mockResolvedValue(mockCreatedFile as any);

      await uploadFile(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith(mockCreatedFile);
    });
  });

  describe('downloadFile', () => {
    it('should return 404 if file not found', async () => {
      mockReq.params = { id: 'file-123' };

      prismaMock.file.findUnique.mockResolvedValue(null);

      await downloadFile(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'File not found' });
    });

    it('should download file successfully', async () => {
      mockReq.params = { id: 'file-123' };

      const mockFile = {
        id: 'file-123',
        filename: 'test-123.jpg',
        originalName: 'test.jpg',
        mimetype: 'image/jpeg',
        size: 1024,
        path: 'uploads/test-123.jpg',
        channel: {
          server: {
            members: [{ userId: 'user-123' }],
          },
        },
      };

      prismaMock.file.findUnique.mockResolvedValue(mockFile as any);
      (fs.access as jest.Mock).mockResolvedValue(undefined);
      (fs.readFile as jest.Mock).mockResolvedValue(Buffer.from('file content'));

      await downloadFile(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.setHeader).toHaveBeenCalledWith('Content-Type', 'image/jpeg');
      expect(mockRes.send).toHaveBeenCalled();
    });
  });

  describe('deleteFile', () => {
    it('should return 404 if file not found', async () => {
      mockReq.params = { id: 'file-123' };

      prismaMock.file.findUnique.mockResolvedValue(null);

      await deleteFile(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'File not found' });
    });

    it('should delete file successfully', async () => {
      mockReq.params = { id: 'file-123' };

      const mockFile = {
        id: 'file-123',
        uploaderId: 'user-123',
        path: 'uploads/test.jpg',
        channel: {
          server: {
            members: [{ userId: 'user-123', role: 'MEMBER' }],
          },
        },
      };

      prismaMock.file.findUnique.mockResolvedValue(mockFile as any);
      (fs.unlink as jest.Mock).mockResolvedValue(undefined);
      prismaMock.file.delete.mockResolvedValue(mockFile as any);

      await deleteFile(mockReq as AuthRequest, mockRes as Response);

      expect(jsonMock).toHaveBeenCalledWith({ message: 'File deleted successfully' });
    });
  });

  describe('getChannelFiles', () => {
    it('should return 404 if channel not found', async () => {
      mockReq.params = { channelId: 'channel-123' };

      prismaMock.channel.findUnique.mockResolvedValue(null);

      await getChannelFiles(mockReq as AuthRequest, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({ error: 'Channel not found' });
    });

    it('should get channel files successfully', async () => {
      mockReq.params = { channelId: 'channel-123' };
      mockReq.query = { limit: '10', offset: '0' };

      const mockChannel = {
        id: 'channel-123',
        server: {
          members: [{ userId: 'user-123' }],
        },
      };

      const mockFiles = [
        {
          id: 'file-1',
          filename: 'test1.jpg',
          originalName: 'test1.jpg',
          uploader: { id: 'user-123', username: 'testuser' },
        },
      ];

      prismaMock.channel.findUnique.mockResolvedValue(mockChannel as any);
      prismaMock.file.findMany.mockResolvedValue(mockFiles as any);
      prismaMock.file.count.mockResolvedValue(1);

      await getChannelFiles(mockReq as AuthRequest, mockRes as Response);

      expect(jsonMock).toHaveBeenCalledWith({
        files: mockFiles,
        total: 1,
        limit: 10,
        offset: 0,
        hasMore: false,
      });
    });
  });
});
