import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import {
  createThread,
  getChannelThreads,
  getThread,
  getThreadMessages,
  updateThread,
  deleteThread,
  createThreadMessage,
} from './threads.controller.js';

const router = Router();

// Thread management routes
router.post('/channels/:channelId/messages/:messageId/threads', authenticate, createThread);
router.get('/channels/:channelId/threads', authenticate, getChannelThreads);
router.get('/threads/:threadId', authenticate, getThread);
router.get('/threads/:threadId/messages', authenticate, getThreadMessages);
router.patch('/threads/:threadId', authenticate, updateThread);
router.delete('/threads/:threadId', authenticate, deleteThread);
router.post('/threads/:threadId/messages', authenticate, createThreadMessage);

export default router;
