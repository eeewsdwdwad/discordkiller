import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import * as feedController from './feed.controller.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/feed:
 *   get:
 *     summary: Get activity feed
 *     description: Get recent activities from servers the user is a member of
 *     tags: [Feed]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Maximum number of activities to return
 *     responses:
 *       200:
 *         description: Activity feed
 */
router.get('/', feedController.getActivityFeed);

export default router;
