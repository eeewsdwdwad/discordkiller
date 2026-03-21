import request from 'supertest';
import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import app from '../../app';
import prisma from '../../config/database';
import { generateAccessToken } from '../../utils/jwt';
import fs from 'fs/promises';
import path from 'path';

describe('Files Integration Tests', () => {
  let authToken: string;
  let userId: string;
  let serverId: string;
  let channelId: string;
  let testFilePath: string;

  beforeAll(async () => {
    // Create test user
    const user = await prisma.user.create({
      data: {
        email: 'filetest@example.com',
        username: 'filetest',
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
      },
    });
    serverId = server.id;

    // Add user as member
    await prisma.serverMember.create({
      data: {
        serverId: server.id,
        userId: user.id,
        role: 'OWNER',
      },
    });

    // Create test channel
    const channel = await prisma.channel.create({
      data: {
        name: 'test-channel',
        serverId: server.id,
        type: 'TEXT',
      },
    });
    channelId = channel.id;

    // Create test file
    testFilePath = path.join(process.cwd(), 'test-upload.txt');
    await fs.writeFile(testFilePath, 'Test file content');
  });

  afterAll(async () => {
    // Clean up test file
    try {
      await fs.unlink(testFilePath);
    } catch (error) {
      // Ignore if file doesn't exist
    }

    // Clean up database
    await prisma.file.deleteMany({ where: { uploaderId: userId } });
    await prisma.message.deleteMany({ where: { channelId } });
    await prisma.channel.deleteMany({ where: { serverId } });
    await prisma.serverMember.deleteMany({ where: { serverId } });
    await prisma.server.deleteMany({ where: { id: serverId } });
    await prisma.user.deleteMany({ where: { id: userId } });
  });

  describe('POST /api/files/upload', () => {
    it('should upload a file successfully', async () => {
      const response = await request(app)
        .post('/api/files/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .field('channelId', channelId)
        .attach('file', testFilePath);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('filename');
      expect(response.body).toHaveProperty('originalName', 'test-upload.txt');
      expect(response.body).toHaveProperty('mimetype', 'text/plain');
      expect(response.body).toHaveProperty('uploaderId', userId);
      expect(response.body).toHaveProperty('channelId', channelId);

      // Clean up uploaded file
      try {
        await fs.unlink(response.body.path);
      } catch (error) {
        // Ignore
      }
    });

    it('should return 400 if no file provided', async () => {
      const response = await request(app)
        .post('/api/files/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .field('channelId', channelId);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('should return 401 if not authenticated', async () => {
      const response = await request(app)
        .post('/api/files/upload')
        .field('channelId', channelId)
        .attach('file', testFilePath);

      expect(response.status).toBe(401);
    });

    it('should return 404 if channel not found', async () => {
      const response = await request(app)
        .post('/api/files/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .field('channelId', 'non-existent-channel')
        .attach('file', testFilePath);

      expect(response.status).toBe(404);
    });
  });

  describe('GET /api/files/:id', () => {
    let fileId: string;

    beforeEach(async () => {
      // Upload a test file
      const uploadResponse = await request(app)
        .post('/api/files/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .field('channelId', channelId)
        .attach('file', testFilePath);

      fileId = uploadResponse.body.id;
    });

    it('should download a file successfully', async () => {
      const response = await request(app)
        .get(`/api/files/${fileId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toBe('text/plain');
      expect(response.headers['content-disposition']).toContain('test-upload.txt');
    });

    it('should return 404 if file not found', async () => {
      const response = await request(app)
        .get('/api/files/non-existent-file')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
    });

    it('should return 401 if not authenticated', async () => {
      const response = await request(app)
        .get(`/api/files/${fileId}`);

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/files/:id/metadata', () => {
    let fileId: string;

    beforeEach(async () => {
      const uploadResponse = await request(app)
        .post('/api/files/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .field('channelId', channelId)
        .attach('file', testFilePath);

      fileId = uploadResponse.body.id;
    });

    it('should get file metadata successfully', async () => {
      const response = await request(app)
        .get(`/api/files/${fileId}/metadata`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('id', fileId);
      expect(response.body).toHaveProperty('originalName', 'test-upload.txt');
      expect(response.body).toHaveProperty('uploader');
    });
  });

  describe('DELETE /api/files/:id', () => {
    let fileId: string;

    beforeEach(async () => {
      const uploadResponse = await request(app)
        .post('/api/files/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .field('channelId', channelId)
        .attach('file', testFilePath);

      fileId = uploadResponse.body.id;
    });

    it('should delete a file successfully', async () => {
      const response = await request(app)
        .delete(`/api/files/${fileId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('message', 'File deleted successfully');

      // Verify file is deleted
      const getResponse = await request(app)
        .get(`/api/files/${fileId}/metadata`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(getResponse.status).toBe(404);
    });

    it('should return 404 if file not found', async () => {
      const response = await request(app)
        .delete('/api/files/non-existent-file')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
    });
  });

  describe('GET /api/files/channel/:channelId', () => {
    beforeEach(async () => {
      // Upload multiple test files
      await request(app)
        .post('/api/files/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .field('channelId', channelId)
        .attach('file', testFilePath);

      await request(app)
        .post('/api/files/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .field('channelId', channelId)
        .attach('file', testFilePath);
    });

    it('should get channel files successfully', async () => {
      const response = await request(app)
        .get(`/api/files/channel/${channelId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('files');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('hasMore');
      expect(Array.isArray(response.body.files)).toBe(true);
      expect(response.body.files.length).toBeGreaterThan(0);
    });

    it('should support pagination', async () => {
      const response = await request(app)
        .get(`/api/files/channel/${channelId}`)
        .query({ limit: 1, offset: 0 })
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.files.length).toBe(1);
      expect(response.body.limit).toBe(1);
      expect(response.body.offset).toBe(0);
    });
  });
});
