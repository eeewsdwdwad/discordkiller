import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import express from 'express';
import encryptionController from '../encryption.controller';

const app = express();
app.use(express.json());
app.use('/encryption', encryptionController);

// Mock authentication middleware
vi.mock('../../../middleware/auth', () => ({
  authenticate: (req: any, res: any, next: any) => {
    req.user = { id: 'user-123' };
    next();
  },
}));

describe('Encryption Controller', () => {
  describe('POST /encryption/keys', () => {
    it('should upload keys successfully', async () => {
      const keyData = {
        deviceId: 'device-123',
        identityKey: {
          publicKey: 'public-key',
          privateKey: 'private-key',
          registrationId: 12345,
        },
        preKeys: [
          { keyId: 1, publicKey: 'prekey-1' },
          { keyId: 2, publicKey: 'prekey-2' },
        ],
        signedPreKey: {
          keyId: 1,
          publicKey: 'signed-prekey',
          signature: 'signature',
        },
      };

      const response = await request(app)
        .post('/encryption/keys')
        .send(keyData);

      expect(response.status).toBe(201);
    });

    it('should return 400 for invalid data', async () => {
      const response = await request(app)
        .post('/encryption/keys')
        .send({ invalid: 'data' });

      expect(response.status).toBe(400);
    });
  });

  describe('GET /encryption/keys/:userId/:deviceId', () => {
    it('should return 404 if key bundle not found', async () => {
      const response = await request(app)
        .get('/encryption/keys/user-123/device-456');

      expect(response.status).toBe(404);
    });
  });
});
