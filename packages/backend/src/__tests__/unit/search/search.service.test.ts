import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { searchMessages, indexMessage, deleteMessage } from '../../../modules/search/search.service.js';
import { meiliClient } from '../../../config/meilisearch.js';
import prisma from '../../../config/database.js';

jest.mock('../../../config/meilisearch.js');
jest.mock('../../../config/database.js');

describe('Search Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('searchMessages', () => {
    it('should search messages with basic query', async () => {
      const mockSearch = jest.fn().mockResolvedValue({
        hits: [
          {
            id: 'msg1',
            content: 'Hello world',
            username: 'user1',
            createdAt: Date.now(),
          },
        ],
        estimatedTotalHits: 1,
        processingTimeMs: 5,
      });

      (meiliClient.index as jest.Mock).mockReturnValue({
        search: mockSearch,
      });

      const result = await searchMessages({
        query: 'hello',
        serverId: 'server1',
      });

      expect(result.hits).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(mockSearch).toHaveBeenCalledWith(
        'hello',
        expect.objectContaining({
          filter: 'serverId = "server1"',
        })
      );
    });

    it('should parse from: filter', async () => {
      const mockSearch = jest.fn().mockResolvedValue({
        hits: [],
        estimatedTotalHits: 0,
        processingTimeMs: 5,
      });

      (meiliClient.index as jest.Mock).mockReturnValue({
        search: mockSearch,
      });

      await searchMessages({
        query: 'from:john hello',
        serverId: 'server1',
      });

      expect(mockSearch).toHaveBeenCalledWith(
        'hello',
        expect.objectContaining({
          filter: expect.stringContaining('username = "john"'),
        })
      );
    });

    it('should parse has:link filter', async () => {
      const mockSearch = jest.fn().mockResolvedValue({
        hits: [],
        estimatedTotalHits: 0,
        processingTimeMs: 5,
      });

      (meiliClient.index as jest.Mock).mockReturnValue({
        search: mockSearch,
      });

      await searchMessages({
        query: 'has:link test',
        serverId: 'server1',
      });

      expect(mockSearch).toHaveBeenCalledWith(
        'test',
        expect.objectContaining({
          filter: expect.stringContaining('hasLink = true'),
        })
      );
    });

    it('should parse date filters', async () => {
      const mockSearch = jest.fn().mockResolvedValue({
        hits: [],
        estimatedTotalHits: 0,
        processingTimeMs: 5,
      });

      (meiliClient.index as jest.Mock).mockReturnValue({
        search: mockSearch,
      });

      await searchMessages({
        query: 'after:2024-01-01 before:2024-12-31 test',
        serverId: 'server1',
      });

      const call = mockSearch.mock.calls[0];
      expect(call[0]).toBe('test');
      expect(call[1].filter).toContain('createdAt >');
      expect(call[1].filter).toContain('createdAt <');
    });
  });

  describe('indexMessage', () => {
    it('should index a message with all fields', async () => {
      const mockMessage = {
        id: 'msg1',
        content: 'Test message with https://example.com',
        channelId: 'ch1',
        userId: 'user1',
        createdAt: new Date(),
        editedAt: null,
        user: {
          username: 'testuser',
          avatar: 'avatar.jpg',
        },
        channel: {
          serverId: 'server1',
        },
        files: [],
      };

      (prisma.message.findUnique as jest.Mock).mockResolvedValue(mockMessage);

      const mockAddDocuments = jest.fn().mockResolvedValue({});
      (meiliClient.index as jest.Mock).mockReturnValue({
        addDocuments: mockAddDocuments,
      });

      await indexMessage('msg1');

      expect(mockAddDocuments).toHaveBeenCalledWith([
        expect.objectContaining({
          id: 'msg1',
          content: mockMessage.content,
          hasLink: true,
          hasFile: false,
        }),
      ]);
    });

    it('should detect files in message', async () => {
      const mockMessage = {
        id: 'msg1',
        content: 'Message with file',
        channelId: 'ch1',
        userId: 'user1',
        createdAt: new Date(),
        editedAt: null,
        user: {
          username: 'testuser',
          avatar: null,
        },
        channel: {
          serverId: 'server1',
        },
        files: [{ id: 'file1' }],
      };

      (prisma.message.findUnique as jest.Mock).mockResolvedValue(mockMessage);

      const mockAddDocuments = jest.fn().mockResolvedValue({});
      (meiliClient.index as jest.Mock).mockReturnValue({
        addDocuments: mockAddDocuments,
      });

      await indexMessage('msg1');

      expect(mockAddDocuments).toHaveBeenCalledWith([
        expect.objectContaining({
          hasFile: true,
        }),
      ]);
    });
  });

  describe('deleteMessage', () => {
    it('should delete message from index', async () => {
      const mockDeleteDocument = jest.fn().mockResolvedValue({});
      (meiliClient.index as jest.Mock).mockReturnValue({
        deleteDocument: mockDeleteDocument,
      });

      await deleteMessage('msg1');

      expect(mockDeleteDocument).toHaveBeenCalledWith('msg1');
    });
  });
});
