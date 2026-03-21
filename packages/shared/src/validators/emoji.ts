import { z } from 'zod';

export const uploadEmojiSchema = z.object({
  name: z.string()
    .min(2, 'Emoji name must be at least 2 characters')
    .max(32, 'Emoji name must be at most 32 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Emoji name can only contain letters, numbers, and underscores'),
  serverId: z.string().uuid('Invalid server ID').optional(),
});

export const uploadStickerSchema = z.object({
  name: z.string()
    .min(2, 'Sticker name must be at least 2 characters')
    .max(32, 'Sticker name must be at most 32 characters'),
  description: z.string().max(200, 'Description must be at most 200 characters').optional(),
  serverId: z.string().uuid('Invalid server ID'),
  format: z.enum(['PNG', 'APNG', 'LOTTIE']),
});

export type UploadEmojiInput = z.infer<typeof uploadEmojiSchema>;
export type UploadStickerInput = z.infer<typeof uploadStickerSchema>;

// Emoji size limits (in bytes)
export const EMOJI_SIZE_LIMITS = {
  STATIC: 256 * 1024, // 256KB for static emojis
  ANIMATED: 512 * 1024, // 512KB for animated emojis
} as const;

// Sticker size limits (in bytes)
export const STICKER_SIZE_LIMITS = {
  PNG: 512 * 1024, // 512KB
  APNG: 512 * 1024, // 512KB
  LOTTIE: 100 * 1024, // 100KB for Lottie JSON
} as const;

// Emoji limits based on server boost level
export const EMOJI_LIMITS = {
  FREE: 50,
  BOOST_LEVEL_1: 100,
  BOOST_LEVEL_2: 200,
  BOOST_LEVEL_3: 350,
  PREMIUM_GLOBAL: 100, // Global emojis for premium users
} as const;

// Allowed MIME types for emojis
export const EMOJI_MIME_TYPES = [
  'image/png',
  'image/gif',
  'image/apng',
] as const;

// Allowed MIME types for stickers
export const STICKER_MIME_TYPES = [
  'image/png',
  'image/apng',
  'application/json', // For Lottie
] as const;
