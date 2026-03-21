import { Router } from 'express';
import {
  addReaction,
  removeReaction,
  getMessageReactions,
} from './reactions.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

router.post('/:messageId/reactions', authenticate, addReaction);
router.delete('/:messageId/reactions/:emoji', authenticate, removeReaction);
router.get('/:messageId/reactions', authenticate, getMessageReactions);

export default router;
