import { Router, Request, Response } from 'express';
import { encryptionService } from './encryption.service.js';
import { authenticate } from '../../middleware/auth.js';
import { z } from 'zod';
import { logger } from '../../utils/logger.js';

const router = Router();

// Validation schemas
const uploadKeysSchema = z.object({
  deviceId: z.string(),
  identityKey: z.object({
    publicKey: z.string(),
    privateKey: z.string(),
    registrationId: z.number(),
  }),
  preKeys: z.array(
    z.object({
      keyId: z.number(),
      publicKey: z.string(),
    })
  ),
  signedPreKey: z.object({
    keyId: z.number(),
    publicKey: z.string(),
    signature: z.string(),
  }),
});

// Upload encryption keys for a device
router.post('/keys', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const data = uploadKeysSchema.parse(req.body);

    // Store identity key
    await encryptionService.storeIdentityKey(
      userId,
      data.deviceId,
      data.identityKey.publicKey,
      data.identityKey.privateKey,
      data.identityKey.registrationId
    );

    // Store pre-keys
    await encryptionService.storePreKeys(userId, data.deviceId, data.preKeys);

    // Store signed pre-key
    await encryptionService.storeSignedPreKey(
      userId,
      data.deviceId,
      data.signedPreKey.keyId,
      data.signedPreKey.publicKey,
      data.signedPreKey.signature
    );

    res.status(201).json({ message: 'Keys uploaded successfully' });
  } catch (error) {
    logger.error('Failed to upload encryption keys', { error, userId: req.user?.id });
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid request data', details: error.errors });
    }
    res.status(500).json({ error: 'Failed to upload keys' });
  }
});

// Get key bundle for a user's device
router.get('/keys/:userId/:deviceId', authenticate, async (req: Request, res: Response) => {
  try {
    const { userId, deviceId } = req.params;

    const keyBundle = await encryptionService.getKeyBundle(userId, deviceId);

    if (!keyBundle) {
      return res.status(404).json({ error: 'Key bundle not found' });
    }

    res.json(keyBundle);
  } catch (error) {
    logger.error('Failed to fetch key bundle', { error, userId: req.params.userId, deviceId: req.params.deviceId });
    res.status(500).json({ error: 'Failed to fetch key bundle' });
  }
});

// Get all devices for a user
router.get('/devices/:userId', authenticate, async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    const devices = await encryptionService.getUserDevices(userId);

    res.json({ devices });
  } catch (error) {
    logger.error('Failed to fetch user devices', { error, userId: req.params.userId });
    res.status(500).json({ error: 'Failed to fetch devices' });
  }
});

// Delete a device
router.delete('/devices/:deviceId', authenticate, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { deviceId } = req.params;

    await encryptionService.deleteDevice(userId, deviceId);

    res.json({ message: 'Device deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete device', { error, userId: req.user?.id, deviceId: req.params.deviceId });
    res.status(500).json({ error: 'Failed to delete device' });
  }
});

export default router;
