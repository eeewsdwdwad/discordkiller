import { Request, Response } from 'express';
import { updateFingerprintSchema } from '@nexus/shared';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { generateFingerprint, validateFingerprintConsistency } from '../../utils/fingerprint-generator.js';
import { logger } from '../../utils/logger.js';

export const getFingerprint = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const profile = await prisma.profile.findFirst({
      where: { id, userId },
      include: { fingerprint: true },
    });

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    if (!profile.fingerprint) {
      return res.status(404).json({ error: 'Fingerprint not found' });
    }

    res.json(profile.fingerprint);
  } catch (error) {
    logger.error('Failed to get fingerprint', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      profileId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to get fingerprint' });
  }
};

export const updateFingerprint = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = updateFingerprintSchema.parse(req.body);
    const userId = req.user!.userId;

    const profile = await prisma.profile.findFirst({
      where: { id, userId },
      include: { fingerprint: true },
    });

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    if (!profile.fingerprint) {
      return res.status(404).json({ error: 'Fingerprint not found' });
    }

    // Validate consistency
    const errors = validateFingerprintConsistency(data as any);
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Fingerprint validation failed', details: errors });
    }

    const fingerprint = await prisma.fingerprint.update({
      where: { id: profile.fingerprint.id },
      data: data as any,
    });

    res.json(fingerprint);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to update fingerprint', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      profileId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to update fingerprint' });
  }
};

export const randomizeFingerprint = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const profile = await prisma.profile.findFirst({
      where: { id, userId },
      include: { fingerprint: true },
    });

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    if (!profile.fingerprint) {
      return res.status(404).json({ error: 'Fingerprint not found' });
    }

    const newFingerprintData = generateFingerprint();

    const fingerprint = await prisma.fingerprint.update({
      where: { id: profile.fingerprint.id },
      data: newFingerprintData as any,
    });

    res.json(fingerprint);
  } catch (error) {
    logger.error('Failed to randomize fingerprint', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      profileId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to randomize fingerprint' });
  }
};
