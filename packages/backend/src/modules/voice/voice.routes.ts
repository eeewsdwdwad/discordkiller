import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import {
  getChannelVoiceSessions,
  joinVoiceChannel,
  leaveVoiceChannel,
} from './voice.controller.js';

const router = Router();

/**
 * @swagger
 * /api/voice/channels/{channelId}/sessions:
 *   get:
 *     summary: Get active voice sessions in a channel
 *     tags: [Voice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: channelId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: List of active voice sessions
 */
router.get('/channels/:channelId/sessions', authenticate, getChannelVoiceSessions);

/**
 * @swagger
 * /api/voice/channels/{channelId}/join:
 *   post:
 *     summary: Join a voice channel
 *     tags: [Voice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: channelId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Successfully joined voice channel
 */
router.post('/channels/:channelId/join', authenticate, joinVoiceChannel);

/**
 * @swagger
 * /api/voice/channels/{channelId}/leave:
 *   post:
 *     summary: Leave a voice channel
 *     tags: [Voice]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: channelId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: Successfully left voice channel
 */
router.post('/channels/:channelId/leave', authenticate, leaveVoiceChannel);

export default router;
