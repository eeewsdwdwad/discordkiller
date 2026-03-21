import { Router } from 'express';
import {
  uploadFile,
  downloadFile,
  getFileMetadata,
  deleteFile,
  getChannelFiles,
} from './files.controller.js';
import { authenticate, authenticateFileAccess } from '../../middleware/auth.js';
import { upload, handleMulterError } from '../../middleware/upload.js';
import { createEndpointRateLimiter } from '../../middleware/advanced-rate-limit.js';

const router = Router();

/**
 * @swagger
 * /api/files/upload:
 *   post:
 *     summary: Upload a file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               channelId:
 *                 type: string
 *                 format: uuid
 *     responses:
 *       201:
 *         description: File uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 url:
 *                   type: string
 *                 filename:
 *                   type: string
 *                 size:
 *                   type: integer
 */
router.post('/upload', authenticate, createEndpointRateLimiter('fileUpload'), upload.single('file'), handleMulterError, uploadFile);

/**
 * @swagger
 * /api/files/{id}:
 *   get:
 *     summary: Download a file
 *     tags: [Files]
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
 *         description: File content
 *         content:
 *           application/octet-stream:
 *             schema:
 *               type: string
 *               format: binary
 */
router.get('/:id', authenticateFileAccess, downloadFile);

/**
 * @swagger
 * /api/files/{id}/metadata:
 *   get:
 *     summary: Get file metadata
 *     tags: [Files]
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
 *         description: File metadata
 */
router.get('/:id/metadata', authenticate, getFileMetadata);

/**
 * @swagger
 * /api/files/{id}:
 *   delete:
 *     summary: Delete a file
 *     tags: [Files]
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
 *         description: File deleted
 */
router.delete('/:id', authenticate, deleteFile);

/**
 * @swagger
 * /api/files/channel/{channelId}:
 *   get:
 *     summary: Get all files in a channel
 *     tags: [Files]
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
 *         description: List of files
 */
router.get('/channel/:channelId', authenticate, getChannelFiles);

export default router;
