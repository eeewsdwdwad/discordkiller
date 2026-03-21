import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  getSettings,
  updateSettings,
  deleteSettings,
  getUnreadCount,
} from './notifications.controller.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Notification routes
router.get('/', getNotifications);
router.get('/unread-count', getUnreadCount);
router.patch('/:id/read', markAsRead);
router.patch('/read-all', markAllAsRead);

// Settings routes
router.get('/settings', getSettings);
router.put('/settings', updateSettings);
router.delete('/settings', deleteSettings);

export default router;
