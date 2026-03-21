import request from 'supertest';
import app from '../../../app.js';
import prisma from '../../../config/database.js';

describe('Bot API', () => {
  let botToken: string;
  let botId: string;
  let serverId: string;
  let channelId: string;
  let userId: string;

  beforeAll(async () => {
    // Create test user
    const user = await prisma.user.create({
      data: {
        email: 'botapitest@test.com',
        username: 'botapitest',
        passwordHash: 'hash',
      },
    });
    userId = user.id;

    // Create test server
    const server = await prisma.server.create({
      data: {
        name: 'Test Server',
        ownerId: userId,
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

    // Create test bot
    const bot = await prisma.bot.create({
      data: {
        name: 'Test Bot',
        ownerId: userId,
        token: 'Bot.test_token_12345',
        publicKey: 'test_public_key',
      },
    });
    botId = bot.id;
    botToken = bot.token;

    // Install bot in server
    await prisma.botInstallation.create({
      data: {
        botId,
        serverId,
      },
    });
  });

  afterAll(async () => {
    await prisma.botInstallation.deleteMany({ where: { botId } });
    await prisma.bot.delete({ where: { id: botId } });
    await prisma.channel.delete({ where: { id: channelId } });
    await prisma.server.delete({ where: { id: serverId } });
    await prisma.user.delete({ where: { id: userId } });
    await prisma.$disconnect();
  });

  describe('POST /api/v1/channels/:id/messages', () => {
    it('should send message as bot', async () => {
      const response = await request(app)
        .post(`/api/v1/channels/${channelId}/messages`)
        .set('Authorization', botToken)
        .send({
          content: 'Hello from bot!',
        })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.content).toBe('Hello from bot!');
    });

    it('should reject without bot token', async () => {
      await request(app)
        .post(`/api/v1/channels/${channelId}/messages`)
        .send({
          content: 'Hello',
        })
        .expect(401);
    });

    it('should reject invalid bot token', async () => {
      await request(app)
        .post(`/api/v1/channels/${channelId}/messages`)
        .set('Authorization', 'Bot.invalid_token')
        .send({
          content: 'Hello',
        })
        .expect(401);
    });
  });

  describe('GET /api/v1/guilds/:id', () => {
    it('should get guild information', async () => {
      const response = await request(app)
        .get(`/api/v1/guilds/${serverId}`)
        .set('Authorization', botToken)
        .expect(200);

      expect(response.body.id).toBe(serverId);
      expect(response.body.name).toBe('Test Server');
      expect(response.body).toHaveProperty('channels');
      expect(response.body).toHaveProperty('roles');
    });

    it('should reject if bot not installed', async () => {
      const otherServer = await prisma.server.create({
        data: {
          name: 'Other Server',
          ownerId: userId,
        },
      });

      await request(app)
        .get(`/api/v1/guilds/${otherServer.id}`)
        .set('Authorization', botToken)
        .expect(403);

      await prisma.server.delete({ where: { id: otherServer.id } });
    });
  });

  describe('GET /api/v1/channels/:id', () => {
    it('should get channel information', async () => {
      const response = await request(app)
        .get(`/api/v1/channels/${channelId}`)
        .set('Authorization', botToken)
        .expect(200);

      expect(response.body.id).toBe(channelId);
      expect(response.body.name).toBe('test-channel');
    });
  });
});
