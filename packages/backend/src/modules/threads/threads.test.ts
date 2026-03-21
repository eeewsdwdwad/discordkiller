import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import app from '../../app.js';
import prisma from '../../config/database.js';

describe('Threads API', () => {
  let authToken: string;
  let userId: string;
  let serverId: string;
  let channelId: string;
  let messageId: string;

  beforeEach(async () => {
    // Create test user
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'thread-test@example.com',
        username: 'threadtester',
        password: 'Password123!',
      });

    authToken = registerRes.body.token;
    userId = registerRes.body.user.id;

    // Create test server
    const serverRes = await request(app)
      .post('/api/servers')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'Test Server' });

    serverId = serverRes.body.id;

    // Get default channel
    const channelsRes = await request(app)
      .get(`/api/servers/${serverId}/channels`)
      .set('Authorization', `Bearer ${authToken}`);

    channelId = channelsRes.body[0].id;

    // Create test message
    const messageRes = await request(app)
      .post(`/api/channels/${channelId}/messages`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ channelId, content: 'Test message for thread' });

    messageId = messageRes.body.id;
  });

  afterEach(async () => {
    await prisma.thread.deleteMany({});
    await prisma.message.deleteMany({});
    await prisma.channel.deleteMany({});
    await prisma.serverMember.deleteMany({});
    await prisma.server.deleteMany({});
    await prisma.user.deleteMany({});
  });

  describe('POST /api/channels/:channelId/messages/:messageId/threads', () => {
    it('should create a thread from a message', async () => {
      const res = await request(app)
        .post(`/api/channels/${channelId}/messages/${messageId}/threads`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Test Thread' });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.channelId).toBe(channelId);
      expect(res.body.parentMessageId).toBe(messageId);
      expect(res.body.name).toBe('Test Thread');
      expect(res.body.archived).toBe(false);
    });

    it('should create a thread without a name', async () => {
      const res = await request(app)
        .post(`/api/channels/${channelId}/messages/${messageId}/threads`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({});

      expect(res.status).toBe(201);
      expect(res.body.name).toBeNull();
    });

    it('should not create duplicate thread for same message', async () => {
      await request(app)
        .post(`/api/channels/${channelId}/messages/${messageId}/threads`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'First Thread' });

      const res = await request(app)
        .post(`/api/channels/${channelId}/messages/${messageId}/threads`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Second Thread' });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('already exists');
    });

    it('should require authentication', async () => {
      const res = await request(app)
        .post(`/api/channels/${channelId}/messages/${messageId}/threads`)
        .send({ name: 'Test Thread' });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/channels/:channelId/threads', () => {
    it('should get all threads in a channel', async () => {
      // Create multiple threads
      const msg1 = await request(app)
        .post(`/api/channels/${channelId}/messages`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ channelId, content: 'Message 1' });

      const msg2 = await request(app)
        .post(`/api/channels/${channelId}/messages`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ channelId, content: 'Message 2' });

      await request(app)
        .post(`/api/channels/${channelId}/messages/${msg1.body.id}/threads`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Thread 1' });

      await request(app)
        .post(`/api/channels/${channelId}/messages/${msg2.body.id}/threads`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Thread 2' });

      const res = await request(app)
        .get(`/api/channels/${channelId}/threads`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0]).toHaveProperty('_count');
    });

    it('should filter archived threads by default', async () => {
      const threadRes = await request(app)
        .post(`/api/channels/${channelId}/messages/${messageId}/threads`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Test Thread' });

      await request(app)
        .patch(`/api/threads/${threadRes.body.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ archived: true });

      const res = await request(app)
        .get(`/api/channels/${channelId}/threads`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(0);
    });
  });
});
