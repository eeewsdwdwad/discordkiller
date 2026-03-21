import { Response } from 'express';
import prisma from '../../config/database.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

/**
 * Verify user's age for NSFW content access
 * @route POST /api/auth/verify-age
 */
export const verifyAge = async (req: AuthRequest, res: Response) => {
  try {
    const { dateOfBirth } = req.body;

    if (!dateOfBirth) {
      return res.status(400).json({ error: 'Date of birth is required' });
    }

    const dob = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }

    if (age < 18) {
      return res.status(403).json({ error: 'You must be 18 or older to access NSFW content' });
    }

    // Update user with age verification
    await prisma.user.update({
      where: { id: req.user!.userId },
      data: {
        dateOfBirth: dob,
        ageVerified: true,
      },
    });

    res.json({ success: true, ageVerified: true });
  } catch (error) {
    logger.error('Failed to verify age', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to verify age' });
  }
};
