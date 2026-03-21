import { z } from 'zod';

export const uploadFileSchema = z.object({
  channelId: z.string().uuid('Invalid channel ID'),
  messageId: z.string().uuid('Invalid message ID').optional(),
});

export const fileMetadataSchema = z.object({
  id: z.string().uuid(),
  filename: z.string(),
  originalName: z.string(),
  mimetype: z.string(),
  size: z.number(),
  path: z.string(),
  uploaderId: z.string().uuid(),
  channelId: z.string().uuid().nullable(),
  messageId: z.string().uuid().nullable(),
  createdAt: z.date(),
});

export type UploadFileInput = z.infer<typeof uploadFileSchema>;
export type FileMetadata = z.infer<typeof fileMetadataSchema>;

// File size limits (in bytes)
export const FILE_SIZE_LIMITS = {
  FREE_TIER: 100 * 1024 * 1024, // 100MB
  PREMIUM_TIER: 500 * 1024 * 1024, // 500MB
} as const;

// Allowed MIME types
export const ALLOWED_MIME_TYPES = [
  // Images
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  // Documents
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/plain',
  'text/csv',
  // Archives
  'application/zip',
  'application/x-rar-compressed',
  'application/x-7z-compressed',
  'application/x-tar',
  'application/gzip',
  // Audio
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
  'audio/webm',
  // Video
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime',
  // Code
  'application/json',
  'application/javascript',
  'application/xml',
  'text/html',
  'text/css',
] as const;
