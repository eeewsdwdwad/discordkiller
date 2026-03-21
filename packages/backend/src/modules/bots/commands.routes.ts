import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import * as commandsController from './commands.controller.js';

const router = Router();

// Slash command routes
router.get('/channels/:channelId/commands', authenticate, commandsController.getChannelCommands);
router.post('/commands/execute', authenticate, commandsController.executeCommand);

export default router;
