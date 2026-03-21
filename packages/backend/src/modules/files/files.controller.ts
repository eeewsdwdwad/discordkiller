import { Response } from 'express';
import { uploadFileSchema, FILE_SIZE_LIMITS } from '@nexus/shared';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { promises as fs } from 'fs';
import { logger } from '../../utils/logger.js';
import { processImage, isProcessableImage, cleanupProcessedImages } from '../../utils/image-processor.js';

/**
 * Upload a file to a channel.
 * Stores file metadata in database and file on disk.
 *
 * @route POST /api/files/upload
 * @param req - Authenticated request with file and metadata
 * @param res - Express response object
 * @returns File metadata object
 * @requires Authentication and channel access
 */
export const uploadFile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const data = uploadFileSchema.parse(req.body);

    // Verify user has access to channel
    const channel = await prisma.channel.findUnique({
      where: { id: data.channelId },
      include: {
        server: {
          include: {
            members: {
              where: { userId: req.user!.userId },
            },
          },
        },
      },
    });

    if (!channel) {
      // Clean up uploaded file
      await fs.unlink(req.file.path);
      return res.status(404).json({ error: 'Channel not found' });
    }

    if (channel.server.members.length === 0) {
      // Clean up uploaded file
      await fs.unlink(req.file.path);
      return res.status(403).json({ error: 'Access denied' });
    }

    // Log virus scan placeholder
    logger.warn('File uploaded - virus scanning not yet implemented', {
      filename: req.file.filename,
      userId: req.user?.userId,
    });

    // Process image if applicable
    let imageProcessingResult;
    let finalPath = req.file.path;
    let finalSize = req.file.size;

    if (isProcessableImage(req.file.mimetype)) {
      try {
        imageProcessingResult = await processImage(req.file.path, req.file.mimetype);

        if (imageProcessingResult.isImage && imageProcessingResult.sizes?.original) {
          // Use the processed original as the main file
          finalPath = imageProcessingResult.sizes.original.path;
          finalSize = imageProcessingResult.sizes.original.size;
        }
      } catch (error) {
        logger.error('Failed to process image, using original', {
          error,
          filename: req.file.filename,
        });
        // Continue with original file if processing fails
      }
    }

    // Create file record
    const file = await prisma.file.create({
      data: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
        size: finalSize,
        path: finalPath,
        uploaderId: req.user!.userId,
        channelId: data.channelId,
        messageId: data.messageId || null,
        isImage: imageProcessingResult?.isImage || false,
        imageData: imageProcessingResult?.isImage ? {
          metadata: imageProcessingResult.metadata,
          sizes: imageProcessingResult.sizes,
          webp: imageProcessingResult.webp,
        } : null,
      },
      include: {
        uploader: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
    });

    // If file is attached to a message, emit update event so clients see it immediately
    if (data.messageId) {
      const io = req.app.get('io');
      if (io) {
        const updatedMessage = await prisma.message.findUnique({
          where: { id: data.messageId },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
                status: true,
              },
            },
            files: {
              select: {
                id: true,
                filename: true,
                originalName: true,
                mimetype: true,
                size: true,
                isImage: true,
              },
            },
          },
        });

        if (updatedMessage) {
          io.to(`channel:${data.channelId}`).emit('message:update', updatedMessage);
        }
      }
    }

    res.status(201).json(file);
  } catch (error: any) {
    // Clean up file if it was uploaded
    if (req.file) {
      try {
        await cleanupProcessedImages(req.file.path);
      } catch (unlinkError) {
        logger.error('Failed to clean up uploaded file', { error: unlinkError, path: req.file.path });
      }
    }

    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to upload file', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to upload file' });
  }
};

/**
 * Download a file by ID.
 * Verifies user has access to the channel before serving the file.
 *
 * @route GET /api/files/:id
 * @param req - Authenticated request with file ID
 * @param res - Express response object
 * @returns File stream with appropriate headers
 * @requires Authentication and channel access
 */
export const downloadFile = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // Find file with channel access check
    const file = await prisma.file.findUnique({
      where: { id },
      include: {
        channel: {
          include: {
            server: {
              include: {
                members: {
                  where: { userId: req.user!.userId },
                },
              },
            },
          },
        },
      },
    });

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Verify access
    if (file.channel && file.channel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Check if file exists on disk
    try {
      await fs.access(file.path);
    } catch {
      return res.status(404).json({ error: 'File not found on disk' });
    }

    // Set appropriate headers
    res.setHeader('Content-Type', file.mimetype);
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.originalName)}"`);
    res.setHeader('Content-Length', file.size);

    // Stream file
    const fileStream = await fs.readFile(file.path);
    res.send(fileStream);
  } catch (error) {
    logger.error('Failed to download file', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      fileId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to download file' });
  }
};

/**
 * Get file metadata by ID.
 *
 * @route GET /api/files/:id/metadata
 * @param req - Authenticated request with file ID
 * @param res - Express response object
 * @returns File metadata
 * @requires Authentication and channel access
 */
export const getFileMetadata = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const file = await prisma.file.findUnique({
      where: { id },
      include: {
        uploader: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
        channel: {
          include: {
            server: {
              include: {
                members: {
                  where: { userId: req.user!.userId },
                },
              },
            },
          },
        },
      },
    });

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Verify access
    if (file.channel && file.channel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(file);
  } catch (error) {
    logger.error('Failed to get file metadata', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      fileId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to get file metadata' });
  }
};

/**
 * Delete a file by ID.
 * Only the uploader or server admins can delete files.
 *
 * @route DELETE /api/files/:id
 * @param req - Authenticated request with file ID
 * @param res - Express response object
 * @returns Success message
 * @requires Authentication and ownership/admin rights
 */
export const deleteFile = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const file = await prisma.file.findUnique({
      where: { id },
      include: {
        channel: {
          include: {
            server: {
              include: {
                members: {
                  where: { userId: req.user!.userId },
                },
              },
            },
          },
        },
      },
    });

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Check if user owns file or is admin/owner
    const isOwner = file.uploaderId === req.user!.userId;
    const isAdmin = file.channel?.server.members.some(
      (m) => m.userId === req.user!.userId && ['OWNER', 'ADMIN'].includes(m.role)
    );

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Delete file from disk
    if ((file as any).isImage) {
      // Clean up all processed image versions
      try {
        await cleanupProcessedImages(file.path);
      } catch (error) {
        logger.error('Failed to delete processed images from disk', { error, path: file.path });
      }
    } else {
      // Delete single file
      try {
        await fs.unlink(file.path);
      } catch (error) {
        logger.error('Failed to delete file from disk', { error, path: file.path });
      }
    }

    // Delete file record
    await prisma.file.delete({
      where: { id },
    });

    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    logger.error('Failed to delete file', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      fileId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to delete file' });
  }
};

/**
 * Get files for a channel with pagination.
 *
 * @route GET /api/files/channel/:channelId
 * @param req - Authenticated request with channelId
 * @param res - Express response object
 * @returns Paginated file list
 * @requires Authentication and channel access
 */
export const getChannelFiles = async (req: AuthRequest, res: Response) => {
  try {
    const { channelId } = req.params;
    const limit = Math.min(Math.max(parseInt(req.query.limit as string) || 50, 1), 100);
    const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);

    // Verify user has access to channel
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      include: {
        server: {
          include: {
            members: {
              where: { userId: req.user!.userId },
            },
          },
        },
      },
    });

    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }

    if (channel.server.members.length === 0) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Fetch files
    const files = await prisma.file.findMany({
      where: { channelId },
      include: {
        uploader: {
          select: {
            id: true,
            username: true,
            avatar: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
      skip: offset,
    });

    const total = await prisma.file.count({
      where: { channelId },
    });

    res.json({
      files,
      total,
      limit,
      offset,
      hasMore: offset + files.length < total,
    });
  } catch (error) {
    logger.error('Failed to get channel files', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      channelId: req.params.channelId,
    });
    res.status(500).json({ error: 'Failed to get files' });
  }
};
