import { Router } from 'express';
import {
  createMessage,
  getChannelMessages,
  updateMessage,
  deleteMessage,
  forwardMessage,
} from './messages.controller.js';
import { authenticate } from '../../middleware/auth.js';
import { autoModMiddleware } from '../automod/automod.middleware.js';

const router = Router();

router.post('/', authenticate, autoModMiddleware, createMessage);
router.get('/channels/:channelId', authenticate, getChannelMessages);
router.patch('/:id', authenticate, updateMessage);
router.delete('/:id', authenticate, deleteMessage);
router.post('/:id/forward', authenticate, forwardMessage);

export default router;
