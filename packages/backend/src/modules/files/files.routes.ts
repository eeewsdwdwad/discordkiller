import { Router } from 'express';
import {
  uploadFile,
  downloadFile,
  getFileMetadata,
  deleteFile,
  getChannelFiles,
} from './files.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { upload, handleMulterError } from '../../middleware/upload.js';
import { createEndpointRateLimiter } from '../../middleware/advanced-rate-limit.js';

const router = Router();

// Upload file
router.post('/upload', authenticate, createEndpointRateLimiter('fileUpload'), upload.single('file'), handleMulterError, uploadFile);

// Download file
router.get('/:id', authenticate, downloadFile);

// Get file metadata
router.get('/:id/metadata', authenticate, getFileMetadata);

// Delete file
router.delete('/:id', authenticate, deleteFile);

// Get channel files
router.get('/channel/:channelId', authenticate, getChannelFiles);

export default router;
