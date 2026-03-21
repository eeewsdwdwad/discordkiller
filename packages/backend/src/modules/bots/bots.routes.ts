import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import * as botsController from './bots.controller.js';

const router = Router();

// Bot management routes (for bot owners)
router.post('/', authenticate, botsController.createBot);
router.get('/', authenticate, botsController.getUserBots);
router.get('/:id', authenticate, botsController.getBot);
router.patch('/:id', authenticate, botsController.updateBot);
router.delete('/:id', authenticate, botsController.deleteBot);
router.post('/:id/regenerate-token', authenticate, botsController.regenerateToken);

// Command management
router.post('/:id/commands', authenticate, botsController.registerCommands);
router.get('/:id/commands', authenticate, botsController.getCommands);

export default router;
