import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import app from '../../../app.js';
import prisma from '../../../config/database.js';
import { meiliClient, MESSAGES_INDEX } from '../../../config/meilisearch.js';

describe('Search Integration Tests', () => {
  let authToken: string;
  let userId: string;
  let serverId: string;
  let channelId: string;
  let messageIds: string[] = [];

  beforeAll(async () => {
    // Create test user
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'searchtest@example.com',
        username: 'searchtest',
        password: 'Password123!',
      });

    authToken = registerRes.body.accessToken;
    userId = registerRes.body.user.id;

    // Create test server
    const serverRes = await request(app)
      .post('/api/servers')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Search Test Server',
      });

    serverId = serverRes.body.id;

    // Create test channel
    const channelRes = await request(app)
      .post(`/api/servers/${serverId}/channels`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'search-test',
        type: 'TEXT',
      });

    channelId = channelRes.body.id;

    // Create test messages
    const messages = [
      'Hello world',
      'This is a test message',
      'Check out this link: https://example.com',
      'Another message from searchtest',
      'Message with special characters: @#$%',
    ];

    for (const content of messages) {
      const msgRes = await request(app)
        .post(`/api/channels/${channelId}/messages`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ channelId, content });

      messageIds.push(msgRes.body.id);
    }

    // Wait for indexing
    await new Promise((resolve) => setTimeout(resolve, 2000));
  });

  afterAll(async () => {
    // Clean up
    await prisma.message.deleteMany({ where: { channelId } });
    await prisma.channel.deleteMany({ where: { serverId } });
    await prisma.serverMember.deleteMany({ where: { serverId } });
    await prisma.server.deleteMany({ where: { id: serverId } });
    await prisma.user.deleteMany({ where: { id: userId } });

    // Clear search index
    try {
      const index = meiliClient.index(MESSAGES_INDEX);
      await index.deleteAllDocuments();
    } catch (error) {
      console.error('Failed to clear search index:', error);
    }
  });

  describe('GET /api/search/messages', () => {
    it('should search messages with basic query', async () => {
      const res = await request(app)
        .get('/api/search/messages')
        .query({ q: 'hello', serverId })
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.hits).toBeDefined();
      expect(res.body.total).toBeGreaterThan(0);
      expect(res.body.hits[0].content).toContain('Hello');
    });

    it('should filter by username with from: filter', async () => {
      const res = await request(app)
        .get('/api/search/messages')
        .query({ q: 'from:searchtest message', serverId })
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.hits).toBeDefined();
      expect(res.body.hits.every((hit: any) => hit.username === 'searchtest')).toBe(true);
    });

    it('should filter messages with links using has:link', async () => {
      const res = await request(app)
        .get('/api/search/messages')
        .query({ q: 'has:link', serverId })
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.hits).toBeDefined();
      expect(res.body.hits.some((hit: any) => hit.hasLink)).toBe(true);
    });

    it('should require authentication', async () => {
      const res = await request(app)
        .get('/api/search/messages')
        .query({ q: 'test' });

      expect(res.status).toBe(401);
    });

    it('should require query parameter', async () => {
      const res = await request(app)
        .get('/api/search/messages')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(400);
    });

    it('should respect server access control', async () => {
      // Create another user
      const otherUserRes = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'other@example.com',
          username: 'otheruser',
          password: 'Password123!',
        });

      const otherToken = otherUserRes.body.accessToken;

      // Try to search in a server they don't have access to
      const res = await request(app)
        .get('/api/search/messages')
        .query({ q: 'test', serverId })
        .set('Authorization', `Bearer ${otherToken}`);

      expect(res.status).toBe(403);

      // Clean up
      await prisma.user.deleteMany({ where: { id: otherUserRes.body.user.id } });
    });

    it('should support pagination', async () => {
      const res1 = await request(app)
        .get('/api/search/messages')
        .query({ q: 'message', serverId, limit: '2', offset: '0' })
        .set('Authorization', `Bearer ${authToken}`);

      const res2 = await request(app)
        .get('/api/search/messages')
        .query({ q: 'message', serverId, limit: '2', offset: '2' })
        .set('Authorization', `Bearer ${authToken}`);

      expect(res1.status).toBe(200);
      expect(res2.status).toBe(200);
      expect(res1.body.hits.length).toBeLessThanOrEqual(2);
      expect(res2.body.hits.length).toBeLessThanOrEqual(2);
    });
  });

  describe('GET /api/search/history', () => {
    it('should return search history', async () => {
      const res = await request(app)
        .get('/api/search/history')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.history).toBeDefined();
      expect(Array.isArray(res.body.history)).toBe(true);
    });
  });

  describe('POST /api/search/reindex', () => {
    it('should start reindexing for server admin', async () => {
      const res = await request(app)
        .post('/api/search/reindex')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ serverId });

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Reindexing started');
    });

    it('should deny reindexing for non-admin users', async () => {
      // Create another user and add them as a member
      const memberRes = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'member@example.com',
          username: 'member',
          password: 'Password123!',
        });

      const memberToken = memberRes.body.accessToken;

      // Try to reindex
      const res = await request(app)
        .post('/api/search/reindex')
        .set('Authorization', `Bearer ${memberToken}`)
        .send({ serverId });

      expect(res.status).toBe(403);

      // Clean up
      await prisma.user.deleteMany({ where: { id: memberRes.body.user.id } });
    });
  });
});
