import { Request, Response, NextFunction } from 'express';
import passport from 'passport';
import prisma from '../../config/database.js';
import { generateAccessToken, generateRefreshToken } from '../../utils/jwt.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

interface OAuthProfile {
  provider: string;
  providerId: string;
  accessToken: string;
  refreshToken?: string;
  email: string;
  username: string;
  avatar?: string;
}

/**
 * Initiate Google OAuth flow
 */
export const googleAuth = passport.authenticate('google', {
  scope: ['profile', 'email'],
  session: false,
});

/**
 * Handle Google OAuth callback
 */
export const googleCallback = [
  passport.authenticate('google', { session: false, failureRedirect: '/login?error=oauth_failed' }),
  async (req: Request, res: Response) => {
    try {
      const oauthData = req.user as OAuthProfile;
      const result = await handleOAuthLogin(oauthData);

      // Redirect to frontend with tokens
      const redirectUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/auth/callback?accessToken=${result.accessToken}&refreshToken=${result.refreshToken}`;
      res.redirect(redirectUrl);
    } catch (error) {
      logger.error('Google OAuth callback error', { error });
      res.redirect('/login?error=oauth_failed');
    }
  },
];

/**
 * Initiate GitHub OAuth flow
 */
export const githubAuth = passport.authenticate('github', {
  scope: ['user:email'],
  session: false,
});

/**
 * Handle GitHub OAuth callback
 */
export const githubCallback = [
  passport.authenticate('github', { session: false, failureRedirect: '/login?error=oauth_failed' }),
  async (req: Request, res: Response) => {
    try {
      const oauthData = req.user as OAuthProfile;
      const result = await handleOAuthLogin(oauthData);

      const redirectUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/auth/callback?accessToken=${result.accessToken}&refreshToken=${result.refreshToken}`;
      res.redirect(redirectUrl);
    } catch (error) {
      logger.error('GitHub OAuth callback error', { error });
      res.redirect('/login?error=oauth_failed');
    }
  },
];

/**
 * Initiate Discord OAuth flow
 */
export const discordAuth = passport.authenticate('discord', {
  scope: ['identify', 'email'],
  session: false,
});

/**
 * Handle Discord OAuth callback
 */
export const discordCallback = [
  passport.authenticate('discord', { session: false, failureRedirect: '/login?error=oauth_failed' }),
  async (req: Request, res: Response) => {
    try {
      const oauthData = req.user as OAuthProfile;
      const result = await handleOAuthLogin(oauthData);

      const redirectUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/auth/callback?accessToken=${result.accessToken}&refreshToken=${result.refreshToken}`;
      res.redirect(redirectUrl);
    } catch (error) {
      logger.error('Discord OAuth callback error', { error });
      res.redirect('/login?error=oauth_failed');
    }
  },
];

/**
 * Common OAuth login handler
 */
async function handleOAuthLogin(oauthData: OAuthProfile) {
  // Check if OAuth account exists
  const existingOAuth = await prisma.oAuthAccount.findUnique({
    where: {
      provider_providerId: {
        provider: oauthData.provider,
        providerId: oauthData.providerId,
      },
    },
    include: {
      user: true,
    },
  });

  let user;

  if (existingOAuth) {
    // Update OAuth tokens
    await prisma.oAuthAccount.update({
      where: { id: existingOAuth.id },
      data: {
        accessToken: oauthData.accessToken,
        refreshToken: oauthData.refreshToken,
        expiresAt: oauthData.refreshToken ? new Date(Date.now() + 3600000) : null,
      },
    });
    user = existingOAuth.user;
  } else {
    // Check if user exists with this email
    let existingUser = await prisma.user.findUnique({
      where: { email: oauthData.email },
    });

    if (existingUser) {
      // Link OAuth account to existing user
      await prisma.oAuthAccount.create({
        data: {
          userId: existingUser.id,
          provider: oauthData.provider,
          providerId: oauthData.providerId,
          accessToken: oauthData.accessToken,
          refreshToken: oauthData.refreshToken,
          expiresAt: oauthData.refreshToken ? new Date(Date.now() + 3600000) : null,
        },
      });
      user = existingUser;
    } else {
      // Create new user with OAuth account
      let username = oauthData.username;
      let counter = 1;

      // Ensure unique username
      while (await prisma.user.findUnique({ where: { username } })) {
        username = `${oauthData.username}${counter}`;
        counter++;
      }

      user = await prisma.user.create({
        data: {
          email: oauthData.email,
          username,
          passwordHash: null,
          avatar: oauthData.avatar,
          oauthAccounts: {
            create: {
              provider: oauthData.provider,
              providerId: oauthData.providerId,
              accessToken: oauthData.accessToken,
              refreshToken: oauthData.refreshToken,
              expiresAt: oauthData.refreshToken ? new Date(Date.now() + 3600000) : null,
            },
          },
        },
      });
    }
  }

  // Generate JWT tokens
  const accessToken = generateAccessToken({ userId: user.id, email: user.email });
  const refreshToken = generateRefreshToken({ userId: user.id, email: user.email });

  return {
    user: {
      id: user.id,
      email: user.email,
      username: user.username,
      avatar: user.avatar,
      bio: user.bio,
      status: user.status,
      customStatus: user.customStatus,
      createdAt: user.createdAt,
    },
    accessToken,
    refreshToken,
  };
}

/**
 * Link OAuth account to existing authenticated user
 */
export const linkOAuthAccount = async (req: AuthRequest, res: Response) => {
  try {
    const { provider } = req.params;
    const { code } = req.body;

    if (!['google', 'github', 'discord'].includes(provider)) {
      return res.status(400).json({ error: 'Invalid provider' });
    }

    // This would require implementing OAuth flow for linking
    // For now, return not implemented
    res.status(501).json({ error: 'Account linking not yet implemented' });
  } catch (error) {
    logger.error('Failed to link OAuth account', { error });
    res.status(500).json({ error: 'Failed to link account' });
  }
};

/**
 * Unlink OAuth account from authenticated user
 */
export const unlinkOAuthAccount = async (req: AuthRequest, res: Response) => {
  try {
    const { provider } = req.params;
    const userId = req.user!.userId;

    if (!['google', 'github', 'discord'].includes(provider)) {
      return res.status(400).json({ error: 'Invalid provider' });
    }

    // Check if user has password or other OAuth accounts
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        oauthAccounts: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prevent unlinking if it's the only auth method
    if (!user.passwordHash && user.oauthAccounts.length === 1) {
      return res.status(400).json({
        error: 'Cannot unlink the only authentication method. Please set a password first.'
      });
    }

    // Delete OAuth account
    const deleted = await prisma.oAuthAccount.deleteMany({
      where: {
        userId,
        provider,
      },
    });

    if (deleted.count === 0) {
      return res.status(404).json({ error: 'OAuth account not found' });
    }

    res.json({ message: 'OAuth account unlinked successfully' });
  } catch (error) {
    logger.error('Failed to unlink OAuth account', { error });
    res.status(500).json({ error: 'Failed to unlink account' });
  }
};

/**
 * Get linked OAuth accounts for authenticated user
 */
export const getLinkedAccounts = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.userId;

    const oauthAccounts = await prisma.oAuthAccount.findMany({
      where: { userId },
      select: {
        id: true,
        provider: true,
        createdAt: true,
      },
    });

    res.json({ accounts: oauthAccounts });
  } catch (error) {
    logger.error('Failed to get linked accounts', { error });
    res.status(500).json({ error: 'Failed to get linked accounts' });
  }
};
