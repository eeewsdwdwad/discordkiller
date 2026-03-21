import { Response } from 'express';
import { uploadEmojiSchema, uploadStickerSchema, EMOJI_LIMITS } from '@nexus/shared';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import fs from 'fs/promises';
import path from 'path';

/**
 * Get server boost level based on active boosts
 */
const getServerBoostLevel = async (serverId: string): Promise<number> => {
  const boostCount = await prisma.serverBoost.count({
    where: {
      serverId,
      expiresAt: {
        gt: new Date(),
      },
    },
  });

  if (boostCount >= 14) return 3;
  if (boostCount >= 7) return 2;
  if (boostCount >= 2) return 1;
  return 0;
};

/**
 * Get emoji limit for a server based on boost level
 */
const getEmojiLimit = (boostLevel: number): number => {
  switch (boostLevel) {
    case 1: return EMOJI_LIMITS.BOOST_LEVEL_1;
    case 2: return EMOJI_LIMITS.BOOST_LEVEL_2;
    case 3: return EMOJI_LIMITS.BOOST_LEVEL_3;
    default: return EMOJI_LIMITS.FREE;
  }
};

/**
 * Upload a custom emoji to a server
 */
export const uploadServerEmoji = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const { serverId } = req.params;
    const data = uploadEmojiSchema.parse({ ...req.body, serverId });

    // Verify user is admin or owner
    const member = await prisma.serverMember.findFirst({
      where: {
        serverId,
        userId: req.user!.userId,
        role: { in: ['OWNER', 'ADMIN'] },
      },
    });

    if (!member) {
      await fs.unlink(req.file.path);
      return res.status(403).json({ error: 'Only server admins can upload emojis' });
    }

    // Check emoji limit
    const boostLevel = await getServerBoostLevel(serverId);
    const emojiLimit = getEmojiLimit(boostLevel);
    const currentCount = await prisma.emoji.count({ where: { serverId } });

    if (currentCount >= emojiLimit) {
      await fs.unlink(req.file.path);
      return res.status(400).json({
        error: `Emoji limit reached (${emojiLimit}). Boost your server for more emojis!`,
      });
    }

    // Check if emoji name already exists
    const existing = await prisma.emoji.findFirst({
      where: { serverId, name: data.name },
    });

    if (existing) {
      await fs.unlink(req.file.path);
      return res.status(400).json({ error: 'Emoji name already exists' });
    }

    // Determine if animated based on MIME type
    const animated = req.file.mimetype === 'image/gif' || req.file.mimetype === 'image/apng';

    // Create emoji record
    const emoji = await prisma.emoji.create({
      data: {
        name: data.name,
        imageUrl: `/uploads/${req.file.filename}`,
        animated,
        serverId,
      },
    });

    res.status(201).json(emoji);
  } catch (error: any) {
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Failed to clean up file:', unlinkError);
      }
    }

    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    console.error('Upload emoji error:', error);
    res.status(500).json({ error: 'Failed to upload emoji' });
  }
};

/**
 * Get all emojis for a server
 */
export const getServerEmojis = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId } = req.params;

    // Verify user is a member
    const member = await prisma.serverMember.findFirst({
      where: {
        serverId,
        userId: req.user!.userId,
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const emojis = await prisma.emoji.findMany({
      where: { serverId },
      orderBy: { createdAt: 'asc' },
    });

    res.json(emojis);
  } catch (error) {
    console.error('Get server emojis error:', error);
    res.status(500).json({ error: 'Failed to get emojis' });
  }
};

/**
 * Delete an emoji
 */
export const deleteEmoji = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const emoji = await prisma.emoji.findUnique({
      where: { id },
      include: {
        server: {
          include: {
            members: {
              where: { userId: req.user!.userId },
            },
          },
        },
      },
    });

    if (!emoji) {
      return res.status(404).json({ error: 'Emoji not found' });
    }

    // Check permissions
    const isAdmin = emoji.server?.members.some(
      (m) => ['OWNER', 'ADMIN'].includes(m.role)
    );
    const isOwner = emoji.userId === req.user!.userId;

    if (!isAdmin && !isOwner) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Delete file from disk
    try {
      const filePath = path.join(process.cwd(), emoji.imageUrl);
      await fs.unlink(filePath);
    } catch (error) {
      console.error('Failed to delete emoji file:', error);
    }

    // Delete emoji record
    await prisma.emoji.delete({ where: { id } });

    res.json({ message: 'Emoji deleted successfully' });
  } catch (error) {
    console.error('Delete emoji error:', error);
    res.status(500).json({ error: 'Failed to delete emoji' });
  }
};

/**
 * Upload a global emoji (premium users only)
 */
export const uploadGlobalEmoji = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const data = uploadEmojiSchema.parse(req.body);

    // Check if user has premium subscription
    const subscription = await prisma.subscription.findUnique({
      where: { userId: req.user!.userId },
    });

    if (!subscription || subscription.tier === 'FREE') {
      await fs.unlink(req.file.path);
      return res.status(403).json({ error: 'Premium subscription required for global emojis' });
    }

    // Check global emoji limit
    const currentCount = await prisma.emoji.count({
      where: { userId: req.user!.userId },
    });

    if (currentCount >= EMOJI_LIMITS.PREMIUM_GLOBAL) {
      await fs.unlink(req.file.path);
      return res.status(400).json({
        error: `Global emoji limit reached (${EMOJI_LIMITS.PREMIUM_GLOBAL})`,
      });
    }

    // Check if emoji name already exists for this user
    const existing = await prisma.emoji.findFirst({
      where: { userId: req.user!.userId, name: data.name },
    });

    if (existing) {
      await fs.unlink(req.file.path);
      return res.status(400).json({ error: 'Emoji name already exists' });
    }

    const animated = req.file.mimetype === 'image/gif' || req.file.mimetype === 'image/apng';

    const emoji = await prisma.emoji.create({
      data: {
        name: data.name,
        imageUrl: `/uploads/${req.file.filename}`,
        animated,
        userId: req.user!.userId,
      },
    });

    res.status(201).json(emoji);
  } catch (error: any) {
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Failed to clean up file:', unlinkError);
      }
    }

    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    console.error('Upload global emoji error:', error);
    res.status(500).json({ error: 'Failed to upload emoji' });
  }
};

/**
 * Get user's global emojis
 */
export const getUserEmojis = async (req: AuthRequest, res: Response) => {
  try {
    const emojis = await prisma.emoji.findMany({
      where: { userId: req.user!.userId },
      orderBy: { createdAt: 'asc' },
    });

    res.json(emojis);
  } catch (error) {
    console.error('Get user emojis error:', error);
    res.status(500).json({ error: 'Failed to get emojis' });
  }
};

/**
 * Upload a sticker to a server
 */
export const uploadSticker = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const { serverId } = req.params;
    const data = uploadStickerSchema.parse({ ...req.body, serverId });

    // Verify user is admin or owner
    const member = await prisma.serverMember.findFirst({
      where: {
        serverId,
        userId: req.user!.userId,
        role: { in: ['OWNER', 'ADMIN'] },
      },
    });

    if (!member) {
      await fs.unlink(req.file.path);
      return res.status(403).json({ error: 'Only server admins can upload stickers' });
    }

    const sticker = await prisma.sticker.create({
      data: {
        name: data.name,
        description: data.description,
        imageUrl: `/uploads/${req.file.filename}`,
        format: data.format,
        serverId,
      },
    });

    res.status(201).json(sticker);
  } catch (error: any) {
    if (req.file) {
      try {
        await fs.unlink(req.file.path);
      } catch (unlinkError) {
        console.error('Failed to clean up file:', unlinkError);
      }
    }

    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    console.error('Upload sticker error:', error);
    res.status(500).json({ error: 'Failed to upload sticker' });
  }
};

/**
 * Get all stickers for a server
 */
export const getServerStickers = async (req: AuthRequest, res: Response) => {
  try {
    const { serverId } = req.params;

    // Verify user is a member
    const member = await prisma.serverMember.findFirst({
      where: {
        serverId,
        userId: req.user!.userId,
      },
    });

    if (!member) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const stickers = await prisma.sticker.findMany({
      where: { serverId },
      orderBy: { createdAt: 'asc' },
    });

    res.json(stickers);
  } catch (error) {
    console.error('Get server stickers error:', error);
    res.status(500).json({ error: 'Failed to get stickers' });
  }
};

/**
 * Delete a sticker
 */
export const deleteSticker = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const sticker = await prisma.sticker.findUnique({
      where: { id },
      include: {
        server: {
          include: {
            members: {
              where: { userId: req.user!.userId },
            },
          },
        },
      },
    });

    if (!sticker) {
      return res.status(404).json({ error: 'Sticker not found' });
    }

    // Check permissions
    const isAdmin = sticker.server?.members.some(
      (m) => ['OWNER', 'ADMIN'].includes(m.role)
    );

    if (!isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Delete file from disk
    try {
      const filePath = path.join(process.cwd(), sticker.imageUrl);
      await fs.unlink(filePath);
    } catch (error) {
      console.error('Failed to delete sticker file:', error);
    }

    // Delete sticker record
    await prisma.sticker.delete({ where: { id } });

    res.json({ message: 'Sticker deleted successfully' });
  } catch (error) {
    console.error('Delete sticker error:', error);
    res.status(500).json({ error: 'Failed to delete sticker' });
  }
};
