import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import {
  getAllBadges,
  getUserBadges,
  awardBadge,
  removeBadge,
  createBadge,
} from './badges.controller.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all available badges
router.get('/', getAllBadges);

// Get user's badges
router.get('/users/:userId', getUserBadges);

// Award badge to user (admin only - add admin middleware later)
router.post('/award', awardBadge);

// Remove badge from user (admin only - add admin middleware later)
router.delete('/users/:userId/badges/:badgeId', removeBadge);

// Create new badge (admin only - add admin middleware later)
router.post('/', createBadge);

export default router;
