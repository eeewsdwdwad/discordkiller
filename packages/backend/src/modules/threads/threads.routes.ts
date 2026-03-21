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

/**
 * @swagger
 * /api/channels/{channelId}/messages/{messageId}/threads:
 *   post:
 *     summary: Create a thread from a message
 *     tags: [Threads]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: channelId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: messageId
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
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Thread created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Thread'
 */
router.post('/channels/:channelId/messages/:messageId/threads', authenticate, createThread);

/**
 * @swagger
 * /api/channels/{channelId}/threads:
 *   get:
 *     summary: Get all threads in a channel
 *     tags: [Threads]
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
 *         description: List of threads
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Thread'
 */
router.get('/channels/:channelId/threads', authenticate, getChannelThreads);

/**
 * @swagger
 * /api/threads/{threadId}:
 *   get:
 *     summary: Get thread details
 *     tags: [Threads]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: threadId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Thread details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Thread'
 */
router.get('/threads/:threadId', authenticate, getThread);

/**
 * @swagger
 * /api/threads/{threadId}/messages:
 *   get:
 *     summary: Get messages in a thread
 *     tags: [Threads]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: threadId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: List of thread messages
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Message'
 */
router.get('/threads/:threadId/messages', authenticate, getThreadMessages);

/**
 * @swagger
 * /api/threads/{threadId}:
 *   patch:
 *     summary: Update thread settings
 *     tags: [Threads]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: threadId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               archived:
 *                 type: boolean
 *               locked:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Thread updated
 */
router.patch('/threads/:threadId', authenticate, updateThread);

/**
 * @swagger
 * /api/threads/{threadId}:
 *   delete:
 *     summary: Delete a thread
 *     tags: [Threads]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: threadId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       204:
 *         description: Thread deleted
 */
router.delete('/threads/:threadId', authenticate, deleteThread);

/**
 * @swagger
 * /api/threads/{threadId}/messages:
 *   post:
 *     summary: Send message in thread
 *     tags: [Threads]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: threadId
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
 *       201:
 *         description: Message created
 */
router.post('/threads/:threadId/messages', authenticate, createThreadMessage);

export default router;
