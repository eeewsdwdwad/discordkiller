import { Router } from 'express';
import {
  uploadServerEmoji,
  getServerEmojis,
  deleteEmoji,
  uploadGlobalEmoji,
  getUserEmojis,
  uploadSticker,
  getServerStickers,
  deleteSticker,
} from './emojis.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { uploadEmoji, uploadStickerFile, handleMulterError } from '../../middleware/upload.js';

const router = Router();

// Server emoji routes
router.post('/servers/:serverId/emojis', authenticate, uploadEmoji.single('file'), handleMulterError, uploadServerEmoji);
router.get('/servers/:serverId/emojis', authenticate, getServerEmojis);

// Global emoji routes (premium users)
router.post('/users/emojis', authenticate, uploadEmoji.single('file'), handleMulterError, uploadGlobalEmoji);
router.get('/users/emojis', authenticate, getUserEmojis);

// Delete emoji (works for both server and global)
router.delete('/emojis/:id', authenticate, deleteEmoji);

// Sticker routes
router.post('/servers/:serverId/stickers', authenticate, uploadStickerFile.single('file'), handleMulterError, uploadSticker);
router.get('/servers/:serverId/stickers', authenticate, getServerStickers);
router.delete('/stickers/:id', authenticate, deleteSticker);

export default router;
