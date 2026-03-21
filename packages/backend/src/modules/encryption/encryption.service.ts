import { PrismaClient } from '@prisma/client';
import type { KeyBundle } from './encryption.types.js';

const prisma = new PrismaClient();

export class EncryptionService {
  async storeIdentityKey(
    userId: string,
    deviceId: string,
    publicKey: string,
    privateKey: string,
    registrationId: number
  ) {
    return await prisma.identityKey.create({
      data: {
        userId,
        deviceId,
        publicKey,
        privateKey,
        registrationId,
      },
    });
  }

  async getIdentityKey(userId: string, deviceId: string) {
    return await prisma.identityKey.findUnique({
      where: {
        userId_deviceId: {
          userId,
          deviceId,
        },
      },
    });
  }

  async storePreKeys(
    userId: string,
    deviceId: string,
    preKeys: Array<{ keyId: number; publicKey: string }>
  ) {
    return await prisma.preKey.createMany({
      data: preKeys.map((key) => ({
        userId,
        deviceId,
        keyId: key.keyId,
        publicKey: key.publicKey,
      })),
    });
  }

  async getUnusedPreKey(userId: string, deviceId: string) {
    const preKey = await prisma.preKey.findFirst({
      where: {
        userId,
        deviceId,
        used: false,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    if (preKey) {
      await prisma.preKey.update({
        where: { id: preKey.id },
        data: { used: true },
      });
    }

    return preKey;
  }

  async storeSignedPreKey(
    userId: string,
    deviceId: string,
    keyId: number,
    publicKey: string,
    signature: string
  ) {
    return await prisma.signedPreKey.create({
      data: {
        userId,
        deviceId,
        keyId,
        publicKey,
        signature,
      },
    });
  }

  async getSignedPreKey(userId: string, deviceId: string) {
    return await prisma.signedPreKey.findFirst({
      where: {
        userId,
        deviceId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getKeyBundle(userId: string, deviceId: string): Promise<KeyBundle | null> {
    const identityKey = await this.getIdentityKey(userId, deviceId);
    if (!identityKey) return null;

    const preKey = await this.getUnusedPreKey(userId, deviceId);
    if (!preKey) return null;

    const signedPreKey = await this.getSignedPreKey(userId, deviceId);
    if (!signedPreKey) return null;

    return {
      identityKey: identityKey.publicKey,
      registrationId: identityKey.registrationId,
      preKey: {
        keyId: preKey.keyId,
        publicKey: preKey.publicKey,
      },
      signedPreKey: {
        keyId: signedPreKey.keyId,
        publicKey: signedPreKey.publicKey,
        signature: signedPreKey.signature,
      },
    };
  }

  async getUserDevices(userId: string) {
    const identityKeys = await prisma.identityKey.findMany({
      where: { userId },
      select: {
        deviceId: true,
        registrationId: true,
      },
    });

    return identityKeys;
  }

  async deleteDevice(userId: string, deviceId: string) {
    await prisma.$transaction([
      prisma.identityKey.deleteMany({
        where: { userId, deviceId },
      }),
      prisma.preKey.deleteMany({
        where: { userId, deviceId },
      }),
      prisma.signedPreKey.deleteMany({
        where: { userId, deviceId },
      }),
    ]);
  }
}

export const encryptionService = new EncryptionService();
