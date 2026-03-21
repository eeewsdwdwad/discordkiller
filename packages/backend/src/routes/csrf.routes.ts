import { Router } from 'express';
import { getCsrfToken } from '../middleware/csrf.js';

const router = Router();

/**
 * @swagger
 * /api/csrf-token:
 *   get:
 *     summary: Get CSRF token
 *     description: Generates and returns a CSRF token for subsequent requests
 *     tags: [Security]
 *     responses:
 *       200:
 *         description: CSRF token generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 csrfToken:
 *                   type: string
 *                   description: CSRF token to include in subsequent requests
 *                 message:
 *                   type: string
 */
router.get('/csrf-token', getCsrfToken);

export default router;
