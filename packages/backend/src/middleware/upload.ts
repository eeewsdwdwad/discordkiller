import multer from 'multer';
import path from 'path';
import { Request } from 'express';
import { FILE_SIZE_LIMITS, ALLOWED_MIME_TYPES, EMOJI_SIZE_LIMITS, EMOJI_MIME_TYPES, STICKER_SIZE_LIMITS, STICKER_MIME_TYPES } from '@nexus/shared';
import crypto from 'crypto';

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    // Generate unique filename with original extension
    const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

// File filter
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Check MIME type
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype as any)) {
    return cb(new Error(`File type ${file.mimetype} is not allowed`));
  }
  cb(null, true);
};

// Emoji file filter
const emojiFileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (!EMOJI_MIME_TYPES.includes(file.mimetype as any)) {
    return cb(new Error(`File type ${file.mimetype} is not allowed for emojis`));
  }
  cb(null, true);
};

// Sticker file filter
const stickerFileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (!STICKER_MIME_TYPES.includes(file.mimetype as any)) {
    return cb(new Error(`File type ${file.mimetype} is not allowed for stickers`));
  }
  cb(null, true);
};

// Create multer instance for regular files
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: FILE_SIZE_LIMITS.FREE_TIER,
    files: 1, // One file at a time for now
  },
});

// Create multer instance for emojis
export const uploadEmoji = multer({
  storage,
  fileFilter: emojiFileFilter,
  limits: {
    fileSize: EMOJI_SIZE_LIMITS.ANIMATED, // Use larger limit, will check in controller
    files: 1,
  },
});

// Create multer instance for stickers
export const uploadStickerFile = multer({
  storage,
  fileFilter: stickerFileFilter,
  limits: {
    fileSize: STICKER_SIZE_LIMITS.PNG, // Use larger limit
    files: 1,
  },
});

// Error handler for multer errors
export const handleMulterError = (err: any, req: Request, res: any, next: any) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        error: `File too large. Maximum size is ${FILE_SIZE_LIMITS.FREE_TIER / (1024 * 1024)}MB`
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ error: 'Too many files' });
    }
    return res.status(400).json({ error: err.message });
  }

  if (err) {
    return res.status(400).json({ error: err.message });
  }

  next();
};
