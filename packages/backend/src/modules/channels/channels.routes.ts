import { Router } from 'express';
import {
  createChannel,
  getServerChannels,
  updateChannel,
  deleteChannel,
} from './channels.controller.js';
import { getSlowmodeStatus } from './slowmode.controller.js';
import {
  getChannelCommands,
  createCommand,
  updateCommand,
  deleteCommand,
} from './commands.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

// Channel routes (mounted at /api/servers in app.ts)
router.post('/:serverId/channels', authenticate, createChannel);
router.get('/:serverId/channels', authenticate, getServerChannels);
router.patch('/channels/:id', authenticate, updateChannel);
router.delete('/channels/:id', authenticate, deleteChannel);
router.get('/channels/:channelId/slowmode', authenticate, getSlowmodeStatus);

// Command routes
router.get('/channels/:channelId/commands', authenticate, getChannelCommands);
router.post('/commands', authenticate, createCommand);
router.patch('/commands/:id', authenticate, updateCommand);
router.delete('/commands/:id', authenticate, deleteCommand);

export default router;
