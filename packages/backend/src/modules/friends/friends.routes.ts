import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import * as friendsController from './friends.controller.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /api/friends/requests:
 *   post:
 *     summary: Send friend request
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *             properties:
 *               userId:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       201:
 *         description: Friend request sent
 */
router.post('/requests', friendsController.sendFriendRequest);

/**
 * @swagger
 * /api/friends/requests:
 *   get:
 *     summary: Get pending friend requests
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of pending requests
 */
router.get('/requests', friendsController.getPendingRequests);

/**
 * @swagger
 * /api/friends/requests/{id}/accept:
 *   post:
 *     summary: Accept friend request
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Friend request accepted
 */
router.post('/requests/:id/accept', friendsController.acceptFriendRequest);

/**
 * @swagger
 * /api/friends/requests/{id}/decline:
 *   post:
 *     summary: Decline friend request
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: Friend request declined
 */
router.post('/requests/:id/decline', friendsController.declineFriendRequest);

/**
 * @swagger
 * /api/friends:
 *   get:
 *     summary: Get all friends
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of friends
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 */
router.get('/', friendsController.getFriends);

/**
 * @swagger
 * /api/friends/online:
 *   get:
 *     summary: Get online friends
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of online friends
 */
router.get('/online', friendsController.getOnlineFriends);

/**
 * @swagger
 * /api/friends/{id}:
 *   delete:
 *     summary: Remove friend
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: Friend removed
 */
router.delete('/:id', friendsController.removeFriend);

/**
 * @swagger
 * /api/friends/suggestions:
 *   get:
 *     summary: Get friend suggestions
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of suggested friends
 */
router.get('/suggestions', friendsController.getFriendSuggestions);

/**
 * @swagger
 * /api/friends/block/{id}:
 *   post:
 *     summary: Block a user
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: User blocked
 */
router.post('/block/:id', friendsController.blockUser);

/**
 * @swagger
 * /api/friends/block/{id}:
 *   delete:
 *     summary: Unblock a user
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: User unblocked
 */
router.delete('/block/:id', friendsController.unblockUser);

/**
 * @swagger
 * /api/friends/blocked:
 *   get:
 *     summary: Get blocked users
 *     tags: [Friends]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of blocked users
 */
router.get('/blocked', friendsController.getBlockedUsers);

export default router;
