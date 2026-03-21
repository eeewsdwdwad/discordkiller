import request from 'supertest';
import app from '../../app.js';
import prisma from '../../config/database.js';

describe('Server Integration Tests', () => {
  let accessToken: string;
  let userId: string;
  let serverId: string;
  let channelId: string;

  const testUser = {
    email: 'server-test@example.com',
    username: 'servertest',
    password: 'TestPassword123!',
  };

  beforeAll(async () => {
    // Clean up and create test user
    await prisma.user.deleteMany({
      where: { email: testUser.email },
    });

    const registerResponse = await request(app)
      .post('/api/auth/register')
      .send(testUser);

    accessToken = registerResponse.body.accessToken;
    userId = registerResponse.body.user.id;
  });

  afterAll(async () => {
    // Clean up
    if (serverId) {
      await prisma.server.deleteMany({
        where: { id: serverId },
      });
    }
    await prisma.user.deleteMany({
      where: { id: userId },
    });
    await prisma.$disconnect();
  });

  describe('POST /api/servers', () => {
    it('should create a new server with default channel', async () => {
      const response = await request(app)
        .post('/api/servers')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'Test Server',
          icon: null,
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe('Test Server');
      expect(response.body.ownerId).toBe(userId);
      expect(response.body.channels).toHaveLength(1);
      expect(response.body.channels[0].name).toBe('general');
      expect(response.body.members).toHaveLength(1);
      expect(response.body.members[0].role).toBe('OWNER');

      serverId = response.body.id;
      channelId = response.body.channels[0].id;
    });

    it('should return 401 without authentication', async () => {
      await request(app)
        .post('/api/servers')
        .send({
          name: 'Unauthorized Server',
        })
        .expect(401);
    });
  });

  describe('GET /api/servers', () => {
    it('should return all user servers', async () => {
      const response = await request(app)
        .get('/api/servers')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('id');
      expect(response.body[0]).toHaveProperty('name');
      expect(response.body[0]).toHaveProperty('channels');
      expect(response.body[0]).toHaveProperty('members');
    });
  });

  describe('GET /api/servers/:id', () => {
    it('should return server details', async () => {
      const response = await request(app)
        .get(`/api/servers/${serverId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.id).toBe(serverId);
      expect(response.body.name).toBe('Test Server');
      expect(response.body.channels).toBeDefined();
      expect(response.body.members).toBeDefined();
    });

    it('should return 404 for non-existent server', async () => {
      await request(app)
        .get('/api/servers/nonexistent-id')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);
    });
  });

  describe('PATCH /api/servers/:id', () => {
    it('should update server name', async () => {
      const response = await request(app)
        .patch(`/api/servers/${serverId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'Updated Server Name',
        })
        .expect(200);

      expect(response.body.name).toBe('Updated Server Name');
    });

    it('should return 403 for non-owner/admin', async () => {
      // Create another user
      const otherUser = {
        email: 'other@example.com',
        username: 'otheruser',
        password: 'Password123!',
      };

      await prisma.user.deleteMany({ where: { email: otherUser.email } });

      const registerResponse = await request(app)
        .post('/api/auth/register')
        .send(otherUser);

      const otherToken = registerResponse.body.accessToken;

      await request(app)
        .patch(`/api/servers/${serverId}`)
        .set('Authorization', `Bearer ${otherToken}`)
        .send({
          name: 'Hacked Server',
        })
        .expect(403);

      // Clean up
      await prisma.user.deleteMany({
        where: { email: otherUser.email },
      });
    });
  });

  describe('POST /api/servers/:serverId/channels', () => {
    it('should create a new channel', async () => {
      const response = await request(app)
        .post(`/api/servers/${serverId}/channels`)
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: 'announcements',
          type: 'TEXT',
        })
        .expect(201);

      expect(response.body.name).toBe('announcements');
      expect(response.body.serverId).toBe(serverId);
      expect(response.body.type).toBe('TEXT');
    });
  });

  describe('GET /api/servers/:serverId/channels', () => {
    it('should return all server channels', async () => {
      const response = await request(app)
        .get(`/api/servers/${serverId}/channels`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThanOrEqual(2); // general + announcements
    });
  });

  describe('POST /api/messages', () => {
    it('should create a message in channel', async () => {
      const response = await request(app)
        .post('/api/messages')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          content: 'Hello, world!',
          channelId: channelId,
        })
        .expect(201);

      expect(response.body.content).toBe('Hello, world!');
      expect(response.body.channelId).toBe(channelId);
      expect(response.body.userId).toBe(userId);
      expect(response.body.user).toBeDefined();
    });
  });

  describe('GET /api/channels/:channelId/messages', () => {
    it('should return channel messages', async () => {
      const response = await request(app)
        .get(`/api/channels/${channelId}/messages`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('content');
      expect(response.body[0]).toHaveProperty('user');
    });

    it('should support pagination with limit', async () => {
      const response = await request(app)
        .get(`/api/channels/${channelId}/messages?limit=1`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(response.body.length).toBeLessThanOrEqual(1);
    });
  });

  describe('DELETE /api/servers/:id', () => {
    it('should delete server', async () => {
      await request(app)
        .delete(`/api/servers/${serverId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      // Verify server is deleted
      await request(app)
        .get(`/api/servers/${serverId}`)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(404);

      serverId = ''; // Mark as deleted
    });
  });
});
