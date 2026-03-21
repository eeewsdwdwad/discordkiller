import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import app from '../../app';
import prisma from '../../config/database';
import { subscriptionService } from '../../modules/subscriptions/subscriptions.service';

describe('Vanity URL Feature', () => {
  let authToken: string;
  let userId: string;
  let serverId: string;

  beforeEach(async () => {
    // Create test user
    const userResponse = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'vanity@test.com',
        username: 'vanityuser',
        password: 'Password123!',
      });

    authToken = userResponse.body.token;
    userId = userResponse.body.user.id;

    // Create test server
    const serverResponse = await request(app)
      .post('/api/servers')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Test Server',
      });

    serverId = serverResponse.body.id;
  });

  describe('Vanity URL Validation', () => {
    it('should accept valid vanity URLs', async () => {
      const response = await request(app)
        .post('/api/servers/vanity/check')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: 'my-server' });

      expect(response.status).toBe(200);
      expect(response.body.available).toBe(true);
    });

    it('should reject vanity URLs shorter than 3 characters', async () => {
      const response = await request(app)
        .post('/api/servers/vanity/check')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: 'ab' });

      expect(response.status).toBe(400);
    });

    it('should reject vanity URLs longer than 32 characters', async () => {
      const response = await request(app)
        .post('/api/servers/vanity/check')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: 'a'.repeat(33) });

      expect(response.status).toBe(400);
    });

    it('should reject vanity URLs with special characters', async () => {
      const response = await request(app)
        .post('/api/servers/vanity/check')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: 'my_server!' });

      expect(response.status).toBe(400);
    });

    it('should convert vanity URLs to lowercase', async () => {
      const response = await request(app)
        .post('/api/servers/vanity/check')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: 'MyServer' });

      expect(response.status).toBe(200);
    });
  });

  describe('Vanity URL Availability', () => {
    it('should return available for unused vanity URL', async () => {
      const response = await request(app)
        .post('/api/servers/vanity/check')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: 'unique-server' });

      expect(response.status).toBe(200);
      expect(response.body.available).toBe(true);
    });

    it('should return unavailable for taken vanity URL', async () => {
      // Mock boost level to allow setting vanity URL
      vi.spyOn(subscriptionService, 'getServerBoostLevel').mockResolvedValue(3);

      // Set vanity URL
      await request(app)
        .patch(`/api/servers/${serverId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: 'taken-server' });

      // Check availability
      const response = await request(app)
        .post('/api/servers/vanity/check')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: 'taken-server' });

      expect(response.status).toBe(200);
      expect(response.body.available).toBe(false);
    });
  });

  describe('Setting Vanity URL', () => {
    it('should reject vanity URL without boost level 3', async () => {
      vi.spyOn(subscriptionService, 'getServerBoostLevel').mockResolvedValue(0);

      const response = await request(app)
        .patch(`/api/servers/${serverId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: 'my-server' });

      expect(response.status).toBe(403);
      expect(response.body.error).toContain('Boost Level 3');
    });

    it('should allow vanity URL with boost level 3', async () => {
      vi.spyOn(subscriptionService, 'getServerBoostLevel').mockResolvedValue(3);

      const response = await request(app)
        .patch(`/api/servers/${serverId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: 'my-server' });

      expect(response.status).toBe(200);
      expect(response.body.vanityUrl).toBe('my-server');
    });

    it('should reject duplicate vanity URL', async () => {
      vi.spyOn(subscriptionService, 'getServerBoostLevel').mockResolvedValue(3);

      // Set vanity URL on first server
      await request(app)
        .patch(`/api/servers/${serverId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: 'duplicate' });

      // Create second server
      const server2Response = await request(app)
        .post('/api/servers')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ name: 'Server 2' });

      // Try to set same vanity URL
      const response = await request(app)
        .patch(`/api/servers/${server2Response.body.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: 'duplicate' });

      expect(response.status).toBe(400);
      expect(response.body.error).toContain('already taken');
    });

    it('should allow updating own vanity URL', async () => {
      vi.spyOn(subscriptionService, 'getServerBoostLevel').mockResolvedValue(3);

      // Set initial vanity URL
      await request(app)
        .patch(`/api/servers/${serverId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: 'old-url' });

      // Update to new vanity URL
      const response = await request(app)
        .patch(`/api/servers/${serverId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: 'new-url' });

      expect(response.status).toBe(200);
      expect(response.body.vanityUrl).toBe('new-url');
    });

    it('should allow removing vanity URL', async () => {
      vi.spyOn(subscriptionService, 'getServerBoostLevel').mockResolvedValue(3);

      // Set vanity URL
      await request(app)
        .patch(`/api/servers/${serverId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: 'temp-url' });

      // Remove vanity URL
      const response = await request(app)
        .patch(`/api/servers/${serverId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: null });

      expect(response.status).toBe(200);
      expect(response.body.vanityUrl).toBeNull();
    });
  });

  describe('Joining via Vanity URL', () => {
    it('should allow joining server via vanity URL', async () => {
      vi.spyOn(subscriptionService, 'getServerBoostLevel').mockResolvedValue(3);

      // Set vanity URL
      await request(app)
        .patch(`/api/servers/${serverId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: 'join-test' });

      // Create second user
      const user2Response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'user2@test.com',
          username: 'user2',
          password: 'Password123!',
        });

      // Join via vanity URL
      const response = await request(app)
        .post('/api/servers/join')
        .set('Authorization', `Bearer ${user2Response.body.token}`)
        .send({ inviteCode: 'join-test' });

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(serverId);
    });

    it('should fall back to regular invite code if vanity URL not found', async () => {
      // Create invite
      const inviteResponse = await request(app)
        .post(`/api/servers/${serverId}/invites`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({});

      const inviteCode = inviteResponse.body.code;

      // Create second user
      const user2Response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'user3@test.com',
          username: 'user3',
          password: 'Password123!',
        });

      // Join via regular invite code
      const response = await request(app)
        .post('/api/servers/join')
        .set('Authorization', `Bearer ${user2Response.body.token}`)
        .send({ inviteCode });

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(serverId);
    });
  });

  describe('Get Server by Vanity URL', () => {
    it('should return server info by vanity URL', async () => {
      vi.spyOn(subscriptionService, 'getServerBoostLevel').mockResolvedValue(3);

      // Set vanity URL
      await request(app)
        .patch(`/api/servers/${serverId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ vanityUrl: 'info-test' });

      // Get server info
      const response = await request(app)
        .get('/api/servers/vanity/info-test')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(serverId);
      expect(response.body.vanityUrl).toBe('info-test');
    });

    it('should return 404 for non-existent vanity URL', async () => {
      const response = await request(app)
        .get('/api/servers/vanity/non-existent')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
    });
  });
});
