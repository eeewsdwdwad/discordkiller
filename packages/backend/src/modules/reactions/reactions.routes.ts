import { Router } from 'express';
import {
  addReaction,
  removeReaction,
  getMessageReactions,
} from './reactions.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

/**
 * @swagger
 * /api/messages/{messageId}/reactions:
 *   post:
 *     summary: Add reaction to message
 *     tags: [Reactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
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
 *               - emoji
 *             properties:
 *               emoji:
 *                 type: string
 *           example:
 *             emoji: "👍"
 *     responses:
 *       201:
 *         description: Reaction added
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Reaction'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/:messageId/reactions', authenticate, addReaction);

/**
 * @swagger
 * /api/messages/{messageId}/reactions/{emoji}:
 *   delete:
 *     summary: Remove reaction from message
 *     tags: [Reactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: emoji
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Reaction removed
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.delete('/:messageId/reactions/:emoji', authenticate, removeReaction);

/**
 * @swagger
 * /api/messages/{messageId}/reactions:
 *   get:
 *     summary: Get all reactions for a message
 *     tags: [Reactions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: messageId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: List of reactions
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Reaction'
 */
router.get('/:messageId/reactions', authenticate, getMessageReactions);

export default router;
