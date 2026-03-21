import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import app from '../../app';
import prisma from '../../config/database';
import { generateAccessToken } from '../../utils/jwt';

describe('Friends System', () => {
  let userA: any;
  let userB: any;
  let tokenA: string;
  let tokenB: string;

  beforeAll(async () => {
    // Create test users
    userA = await prisma.user.create({
      data: {
        email: 'usera@test.com',
        username: 'userA',
        passwordHash: 'hash',
      },
    });

    userB = await prisma.user.create({
      data: {
        email: 'userb@test.com',
        username: 'userB',
        passwordHash: 'hash',
      },
    });

    tokenA = generateAccessToken({ userId: userA.id, email: userA.email });
    tokenB = generateAccessToken({ userId: userB.id, email: userB.email });
  });

  afterAll(async () => {
    // Cleanup
    await prisma.friendship.deleteMany({
      where: {
        OR: [
          { userId: userA.id },
          { friendId: userA.id },
          { userId: userB.id },
          { friendId: userB.id },
        ],
      },
    });

    await prisma.block.deleteMany({
      where: {
        OR: [
          { userId: userA.id },
          { blockedId: userA.id },
          { userId: userB.id },
          { blockedId: userB.id },
        ],
      },
    });

    await prisma.user.deleteMany({
      where: {
        id: { in: [userA.id, userB.id] },
      },
    });

    await prisma.$disconnect();
  });

  describe('Friend Requests', () => {
    it('should send a friend request', async () => {
      const response = await request(app)
        .post('/api/friends/requests')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ friendId: userB.id });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.status).toBe('PENDING');
    });

    it('should get pending requests', async () => {
      const response = await request(app)
        .get('/api/friends/requests')
        .set('Authorization', `Bearer ${tokenB}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should accept a friend request', async () => {
      const requests = await request(app)
        .get('/api/friends/requests')
        .set('Authorization', `Bearer ${tokenB}`);

      const requestId = requests.body[0].id;

      const response = await request(app)
        .post(`/api/friends/requests/${requestId}/accept`)
        .set('Authorization', `Bearer ${tokenB}`);

      expect(response.status).toBe(200);
    });

    it('should not allow duplicate friend requests', async () => {
      const response = await request(app)
        .post('/api/friends/requests')
        .set('Authorization', `Bearer ${tokenA}`)
        .send({ friendId: userB.id });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('Already friends');
    });
  });

  describe('Friends List', () => {
    it('should get all friends', async () => {
      const response = await request(app)
        .get('/api/friends')
        .set('Authorization', `Bearer ${tokenA}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should get online friends', async () => {
      const response = await request(app)
        .get('/api/friends/online')
        .set('Authorization', `Bearer ${tokenA}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('Blocking', () => {
    it('should block a user', async () => {
      const response = await request(app)
        .post(`/api/friends/block/${userB.id}`)
        .set('Authorization', `Bearer ${tokenA}`);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
    });

    it('should get blocked users', async () => {
      const response = await request(app)
        .get('/api/friends/blocked')
        .set('Authorization', `Bearer ${tokenA}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('should not allow friend request to blocked user', async () => {
      const response = await request(app)
        .post('/api/friends/requests')
        .set('Authorization', `Bearer ${tokenB}`)
        .send({ friendId: userA.id });

      expect(response.status).toBe(403);
    });

    it('should unblock a user', async () => {
      const response = await request(app)
        .delete(`/api/friends/block/${userB.id}`)
        .set('Authorization', `Bearer ${tokenA}`);

      expect(response.status).toBe(200);
    });
  });

  describe('Friend Suggestions', () => {
    it('should get friend suggestions', async () => {
      const response = await request(app)
        .get('/api/friends/suggestions')
        .set('Authorization', `Bearer ${tokenA}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });
});
