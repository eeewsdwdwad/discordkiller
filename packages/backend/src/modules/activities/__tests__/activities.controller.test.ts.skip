import request from 'supertest';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import app from '../../../app';
import prisma from '../../../config/database';

vi.mock('../../../config/database');

describe('Activities API', () => {
  const mockUser = {
    id: 'user-1',
    email: 'test@example.com',
    username: 'testuser'
  };

  const mockToken = 'valid-jwt-token';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/activities', () => {
    it('should set activity successfully', async () => {
      const mockActivity = {
        id: 'activity-1',
        userId: mockUser.id,
        type: 'PLAYING',
        name: 'Minecraft',
        details: 'Building',
        state: 'Survival',
        startTime: new Date(),
        createdAt: new Date()
      };

      (prisma.activity.deleteMany as any).mockResolvedValue({});
      (prisma.activity.create as any).mockResolvedValue(mockActivity);

      const response = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${mockToken}`)
        .send({
          type: 'PLAYING',
          name: 'Minecraft',
          details: 'Building',
          state: 'Survival'
        });

      expect(response.status).toBe(200);
      expect(response.body.name).toBe('Minecraft');
    });

    it('should return 400 if name is missing', async () => {
      const response = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${mockToken}`)
        .send({
          type: 'PLAYING'
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Type and name are required');
    });

    it('should return 400 for invalid activity type', async () => {
      const response = await request(app)
        .post('/api/activities')
        .set('Authorization', `Bearer ${mockToken}`)
        .send({
          type: 'INVALID',
          name: 'Test'
        });

      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Invalid activity type');
    });
  });

  describe('DELETE /api/activities', () => {
    it('should clear activity successfully', async () => {
      (prisma.activity.deleteMany as any).mockResolvedValue({});

      const response = await request(app)
        .delete('/api/activities')
        .set('Authorization', `Bearer ${mockToken}`);

      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Activity cleared');
    });
  });

  describe('GET /api/users/:userId/activity', () => {
    it('should get user activity', async () => {
      const mockActivity = {
        id: 'activity-1',
        userId: 'user-1',
        type: 'PLAYING',
        name: 'Minecraft',
        createdAt: new Date()
      };

      (prisma.activity.findFirst as any).mockResolvedValue(mockActivity);

      const response = await request(app)
        .get('/api/users/user-1/activity')
        .set('Authorization', `Bearer ${mockToken}`);

      expect(response.status).toBe(200);
      expect(response.body.name).toBe('Minecraft');
    });

    it('should return null if no activity', async () => {
      (prisma.activity.findFirst as any).mockResolvedValue(null);

      const response = await request(app)
        .get('/api/users/user-1/activity')
        .set('Authorization', `Bearer ${mockToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toBeNull();
    });
  });

  describe('GET /api/activities/history', () => {
    it('should get activity history', async () => {
      const mockActivities = [
        { id: '1', name: 'Minecraft', type: 'PLAYING', createdAt: new Date() },
        { id: '2', name: 'Spotify', type: 'LISTENING', createdAt: new Date() }
      ];

      (prisma.activity.findMany as any).mockResolvedValue(mockActivities);

      const response = await request(app)
        .get('/api/activities/history')
        .set('Authorization', `Bearer ${mockToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
    });

    it('should respect limit parameter', async () => {
      (prisma.activity.findMany as any).mockResolvedValue([]);

      await request(app)
        .get('/api/activities/history?limit=10')
        .set('Authorization', `Bearer ${mockToken}`);

      expect(prisma.activity.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ take: 10 })
      );
    });
  });
});
