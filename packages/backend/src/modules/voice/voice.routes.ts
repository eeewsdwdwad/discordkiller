import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import {
  getChannelVoiceSessions,
  joinVoiceChannel,
  leaveVoiceChannel,
} from './voice.controller.js';

const router = Router();

router.get('/channels/:channelId/sessions', authenticate, getChannelVoiceSessions);
router.post('/channels/:channelId/join', authenticate, joinVoiceChannel);
router.post('/channels/:channelId/leave', authenticate, leaveVoiceChannel);

export default router;
