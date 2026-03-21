import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth.js';
import * as TwoFAService from './twofa.service.js';

/**
 * Setup 2FA - Generate TOTP secret and QR code
 *
 * @route POST /api/2fa/setup
 * @access Private
 */
export const setup2FA = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const email = req.user!.email;

    // Check if 2FA is already enabled
    const isEnabled = await TwoFAService.is2FAEnabled(userId);
    if (isEnabled) {
      return res.status(400).json({ error: '2FA is already enabled' });
    }

    const result = await TwoFAService.setup2FA(userId, email);

    res.json({
      secret: result.secret,
      qrCode: result.qrCode,
      backupCodes: result.backupCodes,
    });
  } catch (error) {
    console.error('Setup 2FA error:', error);
    res.status(500).json({ error: 'Failed to setup 2FA' });
  }
};

/**
 * Enable 2FA - Verify TOTP token and enable 2FA
 *
 * @route POST /api/2fa/enable
 * @access Private
 */
export const enable2FA = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Token is required' });
    }

    const isValid = await TwoFAService.enable2FA(userId, token);

    if (!isValid) {
      return res.status(400).json({ error: 'Invalid token' });
    }

    res.json({ message: '2FA enabled successfully' });
  } catch (error: any) {
    console.error('Enable 2FA error:', error);
    res.status(500).json({ error: error.message || 'Failed to enable 2FA' });
  }
};

/**
 * Disable 2FA
 *
 * @route POST /api/2fa/disable
 * @access Private
 */
export const disable2FA = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ error: 'Password is required' });
    }

    // Verify password before disabling
    const prisma = (await import('../../config/database.js')).default;
    const { comparePassword } = await import('../../utils/password.js');

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isValidPassword = await comparePassword(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid password' });
    }

    await TwoFAService.disable2FA(userId);

    res.json({ message: '2FA disabled successfully' });
  } catch (error) {
    console.error('Disable 2FA error:', error);
    res.status(500).json({ error: 'Failed to disable 2FA' });
  }
};

/**
 * Verify 2FA token during login
 *
 * @route POST /api/2fa/verify
 * @access Public (but requires pending auth)
 */
export const verify2FA = async (req: AuthRequest, res: Response) => {
  try {
    const { userId, token } = req.body;

    if (!userId || !token) {
      return res.status(400).json({ error: 'User ID and token are required' });
    }

    const isValid = await TwoFAService.verify2FAToken(userId, token);

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Generate tokens
    const { generateAccessToken, generateRefreshToken } = await import('../../utils/jwt.js');
    const prisma = (await import('../../config/database.js')).default;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        avatar: true,
        bio: true,
        status: true,
        customStatus: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const accessToken = generateAccessToken({ userId: user.id, email: user.email });
    const refreshToken = generateRefreshToken({ userId: user.id, email: user.email });

    res.json({
      user,
      accessToken,
      refreshToken,
    });
  } catch (error) {
    console.error('Verify 2FA error:', error);
    res.status(500).json({ error: 'Failed to verify 2FA' });
  }
};

/**
 * Verify backup code
 *
 * @route POST /api/2fa/verify-backup
 * @access Public (but requires pending auth)
 */
export const verifyBackupCode = async (req: AuthRequest, res: Response) => {
  try {
    const { userId, code } = req.body;

    if (!userId || !code) {
      return res.status(400).json({ error: 'User ID and code are required' });
    }

    const isValid = await TwoFAService.verifyBackupCode(userId, code);

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid backup code' });
    }

    // Generate tokens
    const { generateAccessToken, generateRefreshToken } = await import('../../utils/jwt.js');
    const prisma = (await import('../../config/database.js')).default;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        avatar: true,
        bio: true,
        status: true,
        customStatus: true,
        createdAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const accessToken = generateAccessToken({ userId: user.id, email: user.email });
    const refreshToken = generateRefreshToken({ userId: user.id, email: user.email });

    res.json({
      user,
      accessToken,
      refreshToken,
      warning: 'Backup code used. Please generate new backup codes.',
    });
  } catch (error) {
    console.error('Verify backup code error:', error);
    res.status(500).json({ error: 'Failed to verify backup code' });
  }
};

/**
 * Regenerate backup codes
 *
 * @route POST /api/2fa/backup-codes
 * @access Private
 */
export const regenerateBackupCodes = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    const backupCodes = await TwoFAService.regenerateBackupCodes(userId);

    res.json({ backupCodes });
  } catch (error: any) {
    console.error('Regenerate backup codes error:', error);
    res.status(500).json({ error: error.message || 'Failed to regenerate backup codes' });
  }
};

/**
 * Get 2FA status
 *
 * @route GET /api/2fa/status
 * @access Private
 */
export const get2FAStatus = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;
    const isEnabled = await TwoFAService.is2FAEnabled(userId);

    res.json({ enabled: isEnabled });
  } catch (error) {
    console.error('Get 2FA status error:', error);
    res.status(500).json({ error: 'Failed to get 2FA status' });
  }
};
