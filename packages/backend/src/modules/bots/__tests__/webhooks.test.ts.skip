import request from 'supertest';
import app from '../../../app.js';
import prisma from '../../../config/database.js';
import { generateAccessToken } from '../../../utils/jwt.js';

describe('Webhooks API', () => {
  let authToken: string;
  let userId: string;
  let serverId: string;
  let channelId: string;
  let webhookId: string;
  let webhookToken: string;

  beforeAll(async () => {
    // Create test user
    const user = await prisma.user.create({
      data: {
        email: 'webhooktest@test.com',
        username: 'webhooktest',
        passwordHash: 'hash',
      },
    });
    userId = user.id;
    authToken = generateAccessToken({ userId: user.id, email: user.email });

    // Create test server
    const server = await prisma.server.create({
      data: {
        name: 'Test Server',
        ownerId: userId,
        members: {
          create: {
            userId,
            role: 'OWNER',
          },
        },
      },
    });
    serverId = server.id;

    // Create test channel
    const channel = await prisma.channel.create({
      data: {
        name: 'test-channel',
        serverId,
      },
    });
    channelId = channel.id;
  });

  afterAll(async () => {
    await prisma.webhook.deleteMany({ where: { serverId } });
    await prisma.serverMember.deleteMany({ where: { serverId } });
    await prisma.channel.delete({ where: { id: channelId } });
    await prisma.server.delete({ where: { id: serverId } });
    await prisma.user.delete({ where: { id: userId } });
    await prisma.$disconnect();
  });

  describe('POST /api/webhooks', () => {
    it('should create a webhook', async () => {
      const response = await request(app)
        .post('/api/webhooks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          serverId,
          channelId,
          name: 'Test Webhook',
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('token');
      expect(response.body.name).toBe('Test Webhook');

      webhookId = response.body.id;
      webhookToken = response.body.token;
    });

    it('should reject without auth', async () => {
      await request(app)
        .post('/api/webhooks')
        .send({
          serverId,
          channelId,
          name: 'Test',
        })
        .expect(401);
    });
  });

  describe('GET /api/webhooks/:id', () => {
    it('should get webhook details', async () => {
      const response = await request(app)
        .get(`/api/webhooks/${webhookId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.id).toBe(webhookId);
      expect(response.body.name).toBe('Test Webhook');
    });
  });

  describe('POST /api/webhooks/:id/:token', () => {
    it('should execute webhook', async () => {
      await request(app)
        .post(`/api/webhooks/${webhookId}/${webhookToken}`)
        .send({
          content: 'Hello from webhook!',
        })
        .expect(204);
    });

    it('should reject with invalid token', async () => {
      await request(app)
        .post(`/api/webhooks/${webhookId}/invalid_token`)
        .send({
          content: 'Hello',
        })
        .expect(404);
    });

    it('should reject without content', async () => {
      await request(app)
        .post(`/api/webhooks/${webhookId}/${webhookToken}`)
        .send({})
        .expect(400);
    });
  });

  describe('PATCH /api/webhooks/:id', () => {
    it('should update webhook', async () => {
      const response = await request(app)
        .patch(`/api/webhooks/${webhookId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Updated Webhook',
        })
        .expect(200);

      expect(response.body.name).toBe('Updated Webhook');
    });
  });

  describe('DELETE /api/webhooks/:id', () => {
    it('should delete webhook', async () => {
      await request(app)
        .delete(`/api/webhooks/${webhookId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const webhook = await prisma.webhook.findUnique({ where: { id: webhookId } });
      expect(webhook).toBeNull();
    });
  });
});
