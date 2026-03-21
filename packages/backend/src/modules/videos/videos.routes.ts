import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { getVideoMetadata } from './videos.controller.js';

const router = Router();

/**
 * @route GET /api/videos/metadata
 * @desc Get video metadata by URL
 * @access Private
 */
router.get('/metadata', authenticate, getVideoMetadata);

export default router;
