import { describe, it, expect, beforeEach, vi } from 'vitest';
import { encryptionService } from '../encryption.service';
import { PrismaClient } from '@prisma/client';

vi.mock('@prisma/client', () => {
  const mockPrisma = {
    identityKey: {
      create: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      deleteMany: vi.fn(),
    },
    preKey: {
      createMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
      deleteMany: vi.fn(),
    },
    signedPreKey: {
      create: vi.fn(),
      findFirst: vi.fn(),
      deleteMany: vi.fn(),
    },
    $transaction: vi.fn((callback) => callback),
  };

  return {
    PrismaClient: vi.fn(() => mockPrisma),
  };
});

describe('EncryptionService', () => {
  const mockUserId = 'user-123';
  const mockDeviceId = 'device-456';
  const mockPublicKey = 'mock-public-key';
  const mockPrivateKey = 'mock-private-key';
  const mockRegistrationId = 12345;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('storeIdentityKey', () => {
    it('should store identity key successfully', async () => {
      const mockCreate = vi.fn().mockResolvedValue({
        id: 'key-1',
        userId: mockUserId,
        deviceId: mockDeviceId,
        publicKey: mockPublicKey,
        privateKey: mockPrivateKey,
        registrationId: mockRegistrationId,
      });

      const result = await encryptionService.storeIdentityKey(
        mockUserId,
        mockDeviceId,
        mockPublicKey,
        mockPrivateKey,
        mockRegistrationId
      );

      expect(result).toBeDefined();
    });
  });

  describe('getKeyBundle', () => {
    it('should return null if identity key not found', async () => {
      const result = await encryptionService.getKeyBundle(mockUserId, mockDeviceId);
      expect(result).toBeNull();
    });
  });

  describe('getUserDevices', () => {
    it('should return list of user devices', async () => {
      const devices = await encryptionService.getUserDevices(mockUserId);
      expect(Array.isArray(devices)).toBe(true);
    });
  });
});
