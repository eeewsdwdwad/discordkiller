import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.js';
import { VideoMetadataService } from './video-metadata.service.js';
import { z } from 'zod';

const getVideoMetadataSchema = z.object({
  url: z.string().url('Invalid URL'),
});

export const getVideoMetadata = async (req: AuthRequest, res: Response) => {
  try {
    const { url } = getVideoMetadataSchema.parse(req.query);

    const metadata = await VideoMetadataService.extractMetadata(url);

    if (!metadata) {
      return res.status(404).json({ error: 'Video not found or unsupported platform' });
    }

    res.json(metadata);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    console.error('Get video metadata error:', error);
    res.status(500).json({ error: 'Failed to get video metadata' });
  }
};
