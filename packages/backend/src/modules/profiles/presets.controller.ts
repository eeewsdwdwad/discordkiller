import { Response } from 'express';
import { PLATFORM_PRESETS } from '@nexus/shared';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

export const listPresets = async (req: AuthRequest, res: Response) => {
  try {
    res.json(PLATFORM_PRESETS);
  } catch (error) {
    logger.error('Failed to list presets', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to list presets' });
  }
};

export const getPreset = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const preset = PLATFORM_PRESETS.find(p => p.id === id);

    if (!preset) {
      return res.status(404).json({ error: 'Preset not found' });
    }

    res.json(preset);
  } catch (error) {
    logger.error('Failed to get preset', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
      presetId: req.params.id,
    });
    res.status(500).json({ error: 'Failed to get preset' });
  }
};
