import { Request, Response } from 'express';
import {
  createProfileSchema,
  updateProfileSchema,
  updateFingerprintSchema,
  bulkCreateProfilesSchema,
  bulkDeleteProfilesSchema,
  profileQuerySchema,
  PLATFORM_PRESETS,
} from '@nexus/shared';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';
import { generateFingerprint } from '../../utils/fingerprint-generator.js';

export const listProfiles = async (req: AuthRequest, res: Response) => {
  try {
    const query = profileQuerySchema.parse(req.query);
    const userId = req.user!.userId;

    const where: any = { userId };

    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { notes: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query.status) {
      where.status = query.status;
    }

    if (query.groupId) {
      where.groupId = query.groupId;
    }

    const [profiles, total] = await Promise.all([
      prisma.profile.findMany({
        where,
        include: {
          group: true,
          fingerprint: false,
          tags: true,
          _count: {
            select: {
              cookies: true,
              extensions: true,
            },
          },
        },
        orderBy: { [query.sortBy]: query.sortOrder },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      prisma.profile.count({ where }),
    ]);

    res.json({
      profiles,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        pages: Math.ceil(total / query.limit),
      },
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to list profiles', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to list profiles' });
  }
};

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const profile = await prisma.profile.findFirst({
      where: { id, userId },
      include: {
        group: true,
        fingerprint: true,
        tags: true,
        cookies: true,
        extensions: true,
      },
    });

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json(profile);
  } catch (error) {
    logger.error('Failed to get profile', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      profileId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to get profile' });
  }
};

export const createProfile = async (req: AuthRequest, res: Response) => {
  try {
    const data = createProfileSchema.parse(req.body);
    const userId = req.user!.userId;

    // Get preset if specified
    let fingerprintData = data.fingerprint;
    if (data.platformPreset && !fingerprintData) {
      const preset = PLATFORM_PRESETS.find(p => p.id === data.platformPreset);
      if (preset) {
        fingerprintData = generateFingerprint({
          platform: preset.fingerprint.platform,
          language: preset.language,
          timezone: preset.timezone,
          preset: preset.fingerprint,
        });
      }
    }

    // Generate fingerprint if not provided
    if (!fingerprintData) {
      fingerprintData = generateFingerprint();
    }

    const profile = await prisma.profile.create({
      data: {
        name: data.name,
        notes: data.notes,
        status: data.status,
        groupId: data.groupId,
        userId,
        platformPreset: data.platformPreset,
        proxyId: data.proxyId,
        startupUrls: data.startupUrls,
        fingerprint: {
          create: fingerprintData,
        },
      },
      include: {
        group: true,
        fingerprint: true,
        tags: true,
      },
    });

    res.status(201).json(profile);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to create profile', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      profileName: req.body.name,
    });
    res.status(500).json({ error: 'Failed to create profile' });
  }
};

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = updateProfileSchema.parse(req.body);
    const userId = req.user!.userId;

    const existing = await prisma.profile.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    const profile = await prisma.profile.update({
      where: { id },
      data,
      include: {
        group: true,
        fingerprint: true,
        tags: true,
      },
    });

    res.json(profile);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to update profile', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      profileId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

export const deleteProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const existing = await prisma.profile.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    await prisma.profile.delete({ where: { id } });

    res.json({ message: 'Profile deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete profile', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      profileId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to delete profile' });
  }
};

export const cloneProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user!.userId;

    const original = await prisma.profile.findFirst({
      where: { id, userId },
      include: {
        fingerprint: true,
        tags: true,
      },
    });

    if (!original) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    const { fingerprint, tags, ...profileData } = original;
    const { id: _, createdAt, updatedAt, ...fingerprintData } = fingerprint!;

    const cloned = await prisma.profile.create({
      data: {
        ...profileData,
        id: undefined,
        name: `${profileData.name} (Copy)`,
        lastUsed: null,
        useCount: 0,
        fingerprint: {
          create: fingerprintData as any,
        },
      },
      include: {
        group: true,
        fingerprint: true,
        tags: true,
      },
    });

    res.status(201).json(cloned);
  } catch (error) {
    logger.error('Failed to clone profile', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      profileId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to clone profile' });
  }
};

export const bulkCreateProfiles = async (req: AuthRequest, res: Response) => {
  try {
    const data = bulkCreateProfilesSchema.parse(req.body);
    const userId = req.user!.userId;

    const profiles = [];
    for (let i = 1; i <= data.count; i++) {
      const name = `${data.namePrefix} ${i}`;

      let fingerprintData;
      if (data.randomizeFingerprints) {
        if (data.platformPreset) {
          const preset = PLATFORM_PRESETS.find(p => p.id === data.platformPreset);
          if (preset) {
            fingerprintData = generateFingerprint({
              platform: preset.fingerprint.platform,
              language: preset.language,
              timezone: preset.timezone,
              preset: preset.fingerprint,
            });
          }
        } else {
          fingerprintData = generateFingerprint();
        }
      }

      profiles.push({
        name,
        status: 'ACTIVE',
        groupId: data.groupId ?? undefined,
        userId,
        platformPreset: data.platformPreset,
        startupUrls: [],
        fingerprint: fingerprintData ? { create: fingerprintData as any } : undefined,
      });
    }

    const created = await Promise.all(
      profiles.map(profile =>
        prisma.profile.create({
          data: profile as any,
          include: { group: true, fingerprint: false, tags: true },
        })
      )
    );

    res.status(201).json({ profiles: created, count: created.length });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to bulk create profiles', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      count: req.body.count,
    });
    res.status(500).json({ error: 'Failed to bulk create profiles' });
  }
};

export const bulkDeleteProfiles = async (req: AuthRequest, res: Response) => {
  try {
    const data = bulkDeleteProfilesSchema.parse(req.body);
    const userId = req.user!.userId;

    const result = await prisma.profile.deleteMany({
      where: {
        id: { in: data.profileIds },
        userId,
      },
    });

    res.json({ message: 'Profiles deleted successfully', count: result.count });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to bulk delete profiles', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      profileIds: req.body.profileIds,
    });
    res.status(500).json({ error: 'Failed to bulk delete profiles' });
  }
};
