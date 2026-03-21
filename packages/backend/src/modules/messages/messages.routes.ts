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
import { createEndpointRateLimiter } from '../../middleware/advanced-rate-limit.js';

const router = Router();

/**
 * @swagger
 * /api/messages:
 *   post:
 *     summary: Send a message
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - channelId
 *               - content
 *             properties:
 *               channelId:
 *                 type: string
 *                 format: uuid
 *               content:
 *                 type: string
 *               parentId:
 *                 type: string
 *                 format: uuid
 *               encrypted:
 *                 type: boolean
 *           example:
 *             channelId: "123e4567-e89b-12d3-a456-426614174002"
 *             content: "Hello, world!"
 *     responses:
 *       201:
 *         description: Message created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Message'
 */
router.post('/', authenticate, createEndpointRateLimiter('messageSend'), autoModMiddleware, createMessage);

/**
 * @swagger
 * /api/messages/channels/{channelId}:
 *   get:
 *     summary: Get messages from a channel
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: channelId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: List of messages
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Message'
 */
router.get('/channels/:channelId', authenticate, getChannelMessages);

/**
 * @swagger
 * /api/messages/{id}:
 *   patch:
 *     summary: Edit a message
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *     responses:
 *       200:
 *         description: Message updated
 */
router.patch('/:id', authenticate, updateMessage);

/**
 * @swagger
 * /api/messages/{id}:
 *   delete:
 *     summary: Delete a message
 *     tags: [Messages]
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
 *         description: Message deleted
 */
router.delete('/:id', authenticate, deleteMessage);

/**
 * @swagger
 * /api/messages/{id}/forward:
 *   post:
 *     summary: Forward a message
 *     tags: [Messages]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - targetChannelId
 *             properties:
 *               targetChannelId:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       201:
 *         description: Message forwarded
 */
router.post('/:id/forward', authenticate, forwardMessage);

export default router;
