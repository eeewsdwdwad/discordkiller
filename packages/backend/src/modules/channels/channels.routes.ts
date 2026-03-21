import { Router } from 'express';
import {
  createChannel,
  getServerChannels,
  updateChannel,
  deleteChannel,
} from './channels.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

// Channel routes
router.post('/servers/:serverId/channels', authenticate, createChannel);
router.get('/servers/:serverId/channels', authenticate, getServerChannels);
router.patch('/:id', authenticate, updateChannel);
router.delete('/:id', authenticate, deleteChannel);

export default router;
