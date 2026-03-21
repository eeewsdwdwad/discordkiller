import { Router } from 'express';
import { authenticateBot } from '../../middleware/botAuth.js';
import * as botApiController from './botApi.controller.js';

const router = Router();

// Bot API routes (for bots to interact with the platform)
router.post('/channels/:id/messages', authenticateBot, botApiController.sendMessage);
router.get('/guilds/:id', authenticateBot, botApiController.getGuild);
router.get('/channels/:id', authenticateBot, botApiController.getChannel);
router.post('/interactions/:id/callback', authenticateBot, botApiController.interactionCallback);

export default router;
