import request from 'supertest';
import app from '../../app';
import prisma from '../../config/database';

describe('Discovery API', () => {
  let authToken: string;
  let serverId: string;

  beforeAll(async () => {
    // Create test user and get auth token
    const registerRes = await request(app)
      .post('/api/auth/register')
      .send({
        email: 'discovery@test.com',
        username: 'discoverytest',
        password: 'Test123!@#',
      });

    authToken = registerRes.body.accessToken;

    // Create a test server
    const serverRes = await request(app)
      .post('/api/servers')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Test Discovery Server',
      });

    serverId = serverRes.body.id;
  });

  afterAll(async () => {
    // Cleanup
    await prisma.serverDiscovery.deleteMany({});
    await prisma.server.deleteMany({});
    await prisma.user.deleteMany({ where: { email: 'discovery@test.com' } });
    await prisma.$disconnect();
  });

  describe('POST /api/discovery/servers', () => {
    it('should submit server to discovery', async () => {
      const res = await request(app)
        .post('/api/discovery/servers')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          serverId,
          description: 'A test server for discovery testing',
          category: 'Technology',
          tags: ['test', 'development', 'api'],
          banner: 'https://example.com/banner.jpg',
        });

      expect(res.status).toBe(201);
      expect(res.body.serverId).toBe(serverId);
      expect(res.body.category).toBe('Technology');
      expect(res.body.tags).toEqual(['test', 'development', 'api']);
    });

    it('should not allow duplicate submission', async () => {
      const res = await request(app)
        .post('/api/discovery/servers')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          serverId,
          description: 'Another description',
          category: 'Gaming',
          tags: ['test'],
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('already in discovery');
    });
  });

  describe('GET /api/discovery/servers', () => {
    it('should list discovery servers', async () => {
      const res = await request(app)
        .get('/api/discovery/servers')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.servers).toBeInstanceOf(Array);
      expect(res.body.pagination).toBeDefined();
    });

    it('should filter by category', async () => {
      const res = await request(app)
        .get('/api/discovery/servers?category=Technology')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.servers.every((s: any) => s.category === 'Technology')).toBe(true);
    });

    it('should search servers', async () => {
      const res = await request(app)
        .get('/api/discovery/servers?search=test')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.servers).toBeInstanceOf(Array);
    });
  });

  describe('GET /api/discovery/servers/:serverId', () => {
    it('should get server preview', async () => {
      const res = await request(app)
        .get(`/api/discovery/servers/${serverId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.serverId).toBe(serverId);
      expect(res.body.onlineCount).toBeDefined();
    });
  });

  describe('GET /api/discovery/categories', () => {
    it('should list categories with counts', async () => {
      const res = await request(app)
        .get('/api/discovery/categories')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toBeInstanceOf(Array);
      expect(res.body[0]).toHaveProperty('name');
      expect(res.body[0]).toHaveProperty('count');
    });
  });

  describe('GET /api/discovery/trending', () => {
    it('should get trending servers', async () => {
      const res = await request(app)
        .get('/api/discovery/trending')
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toBeInstanceOf(Array);
    });
  });

  describe('PATCH /api/discovery/servers/:serverId', () => {
    it('should update discovery listing', async () => {
      const res = await request(app)
        .patch(`/api/discovery/servers/${serverId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          description: 'Updated description',
          tags: ['updated', 'test'],
        });

      expect(res.status).toBe(200);
      expect(res.body.description).toBe('Updated description');
    });
  });

  describe('DELETE /api/discovery/servers/:serverId', () => {
    it('should remove server from discovery', async () => {
      const res = await request(app)
        .delete(`/api/discovery/servers/${serverId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toContain('removed');
    });
  });
});
