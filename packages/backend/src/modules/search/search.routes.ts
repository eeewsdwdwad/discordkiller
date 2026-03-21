import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import {
  searchMessagesController,
  getSearchHistory,
  reindexMessages,
} from './search.controller.js';

const router = Router();

// All search routes require authentication
router.use(authenticate);

// Search messages
router.get('/messages', searchMessagesController);

// Get search history
router.get('/history', getSearchHistory);

// Reindex messages (admin)
router.post('/reindex', reindexMessages);

export default router;
