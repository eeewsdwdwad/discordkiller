import { Request, Response } from 'express';
import { registerSchema, loginSchema, refreshTokenSchema } from '@nexus/shared';
import prisma from '../../config/database.js';
import { hashPassword, comparePassword } from '../../utils/password.js';
import { generateAccessToken, generateRefreshToken } from '../../utils/jwt.js';
import { verifyRefreshToken } from '../../utils/jwt.js';
import { AuthRequest } from '../../middleware/auth.js';
import { logger } from '../../utils/logger.js';

/**
 * Register a new user account.
 *
 * @route POST /api/auth/register
 * @param req - Express request object containing email, username, and password
 * @param res - Express response object
 * @returns User object with access and refresh tokens
 *
 * @example
 * Request body:
 * {
 *   "email": "user@example.com",
 *   "username": "johndoe",
 *   "password": "securepass123"
 * }
 *
 * Response (201):
 * {
 *   "user": { "id": "uuid", "email": "...", "username": "..." },
 *   "accessToken": "jwt_token",
 *   "refreshToken": "jwt_token"
 * }
 */
export const register = async (req: Request, res: Response) => {
  try {
    const data = registerSchema.parse(req.body);

    // Check if user exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: data.email },
          { username: data.username },
        ],
      },
    });

    if (existingUser) {
      return res.status(400).json({
        error: existingUser.email === data.email
          ? 'Email already registered'
          : 'Username already taken',
      });
    }

    // Create user
    const passwordHash = await hashPassword(data.password);
    const user = await prisma.user.create({
      data: {
        email: data.email,
        username: data.username,
        passwordHash,
      },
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

    // Generate tokens
    const accessToken = generateAccessToken({ userId: user.id, email: user.email });
    const refreshToken = generateRefreshToken({ userId: user.id, email: user.email });

    res.status(201).json({
      user,
      accessToken,
      refreshToken,
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to register user', {
      error,
      correlationId: (req as any).correlationId,
      email: req.body.email,
      username: req.body.username,
    });
    res.status(500).json({ error: 'Failed to register user' });
  }
};

/**
 * Authenticate an existing user.
 *
 * @route POST /api/auth/login
 * @param req - Express request object containing email and password
 * @param res - Express response object
 * @returns User object with access and refresh tokens
 *
 * @example
 * Request body:
 * {
 *   "email": "user@example.com",
 *   "password": "securepass123"
 * }
 *
 * Response (200):
 * {
 *   "user": { "id": "uuid", "email": "...", "username": "..." },
 *   "accessToken": "jwt_token",
 *   "refreshToken": "jwt_token"
 * }
 */
export const login = async (req: Request, res: Response) => {
  try {
    const data = loginSchema.parse(req.body);

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: data.email },
      include: {
        twoFactorAuth: true,
      },
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isValid = await comparePassword(data.password, user.passwordHash!);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if 2FA is enabled
    if (user.twoFactorAuth && user.twoFactorAuth.enabled) {
      // Return 2FA required response
      return res.json({
        requires2FA: true,
        userId: user.id,
      });
    }

    // Generate tokens
    const accessToken = generateAccessToken({ userId: user.id, email: user.email });
    const refreshToken = generateRefreshToken({ userId: user.id, email: user.email });

    res.json({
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
    });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    logger.error('Failed to login', {
      error,
      correlationId: (req as any).correlationId,
      email: req.body.email,
    });
    res.status(500).json({ error: 'Failed to login' });
  }
};

/**
 * Get current authenticated user's profile.
 *
 * @route GET /api/auth/me
 * @param req - Authenticated request object
 * @param res - Express response object
 * @returns Current user's profile information
 * @requires Authentication via Bearer token
 *
 * @example
 * Response (200):
 * {
 *   "id": "uuid",
 *   "email": "user@example.com",
 *   "username": "johndoe",
 *   "avatar": "url",
 *   "status": "ONLINE"
 * }
 */
export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: {
        id: true,
        email: true,
        username: true,
        avatar: true,
        bio: true,
        status: true,
        customStatus: true,
        dateOfBirth: true,
        ageVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    logger.error('Failed to get user profile', {
      error,
      correlationId: req.correlationId,
      userId: req.user?.userId,
    });
    res.status(500).json({ error: 'Failed to get user' });
  }
};

/**
 * Refresh an expired access token using a valid refresh token.
 *
 * @route POST /api/auth/refresh
 * @param req - Express request object containing refresh token
 * @param res - Express response object
 * @returns New access token
 *
 * @example
 * Request body:
 * {
 *   "refreshToken": "jwt_refresh_token"
 * }
 *
 * Response (200):
 * {
 *   "accessToken": "new_jwt_token"
 * }
 */
export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = refreshTokenSchema.parse(req.body);
    
    const payload = verifyRefreshToken(refreshToken);
    const accessToken = generateAccessToken({ 
      userId: payload.userId, 
      email: payload.email 
    });
    
    res.json({ accessToken });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    return res.status(401).json({ error: 'Invalid or expired refresh token' });
  }
};
