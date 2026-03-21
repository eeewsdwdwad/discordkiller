import request from 'supertest';
import app from '../../../app.js';
import prisma from '../../../config/database.js';
import { generateToken } from '../../../utils/jwt.js';

describe('Reactions API', () => {
  let authToken: string;
  let userId: string;
  let serverId: string;
  let channelId: string;
  let messageId: string;

  beforeEach(async () => {
    // Create test user
    const user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        username: 'testuser',
        passwordHash: 'hashedpassword',
      },
    });
    userId = user.id;
    authToken = generateToken({ userId: user.id });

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
        type: 'TEXT',
      },
    });
    channelId = channel.id;

    // Create test message
    const message = await prisma.message.create({
      data: {
        content: 'Test message',
        channelId,
        userId,
      },
    });
    messageId = message.id;
  });

  describe('POST /api/messages/:messageId/reactions', () => {
    it('should add a reaction to a message', async () => {
      const response = await request(app)
        .post(`/api/messages/${messageId}/reactions`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ emoji: '👍' })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.emoji).toBe('👍');
      expect(response.body.messageId).toBe(messageId);
      expect(response.body.userId).toBe(userId);
    });

    it('should not duplicate reactions from same user', async () => {
      // Add reaction first time
      await request(app)
        .post(`/api/messages/${messageId}/reactions`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ emoji: '👍' })
        .expect(201);

      // Try to add same reaction again
      await request(app)
        .post(`/api/messages/${messageId}/reactions`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ emoji: '👍' })
        .expect(201);

      // Check that only one reaction exists
      const reactions = await prisma.reaction.findMany({
        where: { messageId, userId, emoji: '👍' },
      });
      expect(reactions).toHaveLength(1);
    });

    it('should return 400 if emoji is missing', async () => {
      await request(app)
        .post(`/api/messages/${messageId}/reactions`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({})
        .expect(400);
    });

    it('should return 404 if message does not exist', async () => {
      await request(app)
        .post('/api/messages/nonexistent-id/reactions')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ emoji: '👍' })
        .expect(404);
    });

    it('should return 401 if not authenticated', async () => {
      await request(app)
        .post(`/api/messages/${messageId}/reactions`)
        .send({ emoji: '👍' })
        .expect(401);
    });
  });

  describe('DELETE /api/messages/:messageId/reactions/:emoji', () => {
    beforeEach(async () => {
      // Add a reaction to remove
      await prisma.reaction.create({
        data: {
          messageId,
          userId,
          emoji: '👍',
        },
      });
    });

    it('should remove a reaction from a message', async () => {
      await request(app)
        .delete(`/api/messages/${messageId}/reactions/${encodeURIComponent('👍')}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const reaction = await prisma.reaction.findFirst({
        where: { messageId, userId, emoji: '👍' },
      });
      expect(reaction).toBeNull();
    });

    it('should return 200 even if reaction does not exist', async () => {
      await request(app)
        .delete(`/api/messages/${messageId}/reactions/${encodeURIComponent('❤️')}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);
    });

    it('should return 404 if message does not exist', async () => {
      await request(app)
        .delete(`/api/messages/nonexistent-id/reactions/${encodeURIComponent('👍')}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });

  describe('GET /api/messages/:messageId/reactions', () => {
    beforeEach(async () => {
      // Add multiple reactions
      await prisma.reaction.createMany({
        data: [
          { messageId, userId, emoji: '👍' },
          { messageId, userId, emoji: '❤️' },
        ],
      });
    });

    it('should get all reactions for a message', async () => {
      const response = await request(app)
        .get(`/api/messages/${messageId}/reactions`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveLength(2);
      expect(response.body[0]).toHaveProperty('emoji');
      expect(response.body[0]).toHaveProperty('count');
      expect(response.body[0]).toHaveProperty('users');
      expect(response.body[0]).toHaveProperty('hasReacted');
    });

    it('should group reactions by emoji', async () => {
      // Create another user and add same emoji
      const user2 = await prisma.user.create({
        data: {
          email: 'test2@example.com',
          username: 'testuser2',
          passwordHash: 'hashedpassword',
        },
      });

      await prisma.serverMember.create({
        data: {
          serverId,
          userId: user2.id,
          role: 'MEMBER',
        },
      });

      await prisma.reaction.create({
        data: {
          messageId,
          userId: user2.id,
          emoji: '👍',
        },
      });

      const response = await request(app)
        .get(`/api/messages/${messageId}/reactions`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      const thumbsUp = response.body.find((r: any) => r.emoji === '👍');
      expect(thumbsUp.count).toBe(2);
      expect(thumbsUp.users).toHaveLength(2);
    });

    it('should return 404 if message does not exist', async () => {
      await request(app)
        .get('/api/messages/nonexistent-id/reactions')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });
  });
});
