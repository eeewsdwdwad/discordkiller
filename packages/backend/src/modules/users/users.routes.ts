import { Router } from 'express';
import { getCurrentUser, updateCurrentUser, getUserById } from './users.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

router.get('/me', authenticate, getCurrentUser);
router.patch('/me', authenticate, updateCurrentUser);
router.get('/:id', authenticate, getUserById);

export default router;
