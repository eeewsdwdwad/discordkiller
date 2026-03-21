import request from 'supertest';
import app from '../../../app.js';
import prisma from '../../../config/database.js';
import { generateAccessToken } from '../../../utils/jwt.js';

describe('Bots API', () => {
  let authToken: string;
  let userId: string;
  let botId: string;
  let botToken: string;

  beforeAll(async () => {
    // Create test user
    const user = await prisma.user.create({
      data: {
        email: 'botowner@test.com',
        username: 'botowner',
        passwordHash: 'hash',
      },
    });
    userId = user.id;
    authToken = generateAccessToken({ userId: user.id, email: user.email });
  });

  afterAll(async () => {
    // Cleanup
    await prisma.bot.deleteMany({ where: { ownerId: userId } });
    await prisma.user.delete({ where: { id: userId } });
    await prisma.$disconnect();
  });

  describe('POST /api/bots', () => {
    it('should create a new bot', async () => {
      const response = await request(app)
        .post('/api/bots')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Bot',
          description: 'A test bot',
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('token');
      expect(response.body.name).toBe('Test Bot');
      expect(response.body.description).toBe('A test bot');

      botId = response.body.id;
      botToken = response.body.token;
    });

    it('should reject bot creation without auth', async () => {
      await request(app)
        .post('/api/bots')
        .send({
          name: 'Test Bot',
        })
        .expect(401);
    });

    it('should reject bot with invalid name', async () => {
      await request(app)
        .post('/api/bots')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'A',
        })
        .expect(400);
    });
  });

  describe('GET /api/bots', () => {
    it('should list user bots', async () => {
      const response = await request(app)
        .get('/api/bots')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      expect(response.body[0]).toHaveProperty('_count');
    });
  });

  describe('GET /api/bots/:id', () => {
    it('should get bot details', async () => {
      const response = await request(app)
        .get(`/api/bots/${botId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.id).toBe(botId);
      expect(response.body.name).toBe('Test Bot');
      expect(response.body).not.toHaveProperty('token');
    });
  });

  describe('POST /api/bots/:id/commands', () => {
    it('should register slash commands', async () => {
      const response = await request(app)
        .post(`/api/bots/${botId}/commands`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          commands: [
            {
              name: 'ping',
              description: 'Replies with pong',
            },
            {
              name: 'hello',
              description: 'Says hello',
            },
          ],
        })
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(2);
    });
  });

  describe('GET /api/bots/:id/commands', () => {
    it('should list bot commands', async () => {
      const response = await request(app)
        .get(`/api/bots/${botId}/commands`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(2);
    });
  });

  describe('POST /api/bots/:id/regenerate-token', () => {
    it('should regenerate bot token', async () => {
      const response = await request(app)
        .post(`/api/bots/${botId}/regenerate-token`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('token');
      expect(response.body.token).not.toBe(botToken);
    });
  });

  describe('DELETE /api/bots/:id', () => {
    it('should delete bot', async () => {
      await request(app)
        .delete(`/api/bots/${botId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      // Verify bot is deleted
      const bot = await prisma.bot.findUnique({ where: { id: botId } });
      expect(bot).toBeNull();
    });
  });
});
