import { Router } from 'express';
import {
  createMessage,
  getChannelMessages,
  updateMessage,
  deleteMessage,
} from './messages.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

router.post('/', authenticate, createMessage);
router.get('/channels/:channelId', authenticate, getChannelMessages);
router.patch('/:id', authenticate, updateMessage);
router.delete('/:id', authenticate, deleteMessage);

export default router;
