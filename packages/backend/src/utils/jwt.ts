import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * JWT payload structure containing user identification information.
 */
export interface JwtPayload {
  userId: string;
  email: string;
}

/**
 * Generate a JWT access token for user authentication.
 * Access tokens are short-lived (default: 15 minutes).
 *
 * @param payload - User identification data
 * @returns Signed JWT access token
 *
 * @example
 * const token = generateAccessToken({
 *   userId: 'user-uuid',
 *   email: 'user@example.com'
 * });
 */
export const generateAccessToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  } as jwt.SignOptions);
};

/**
 * Generate a JWT refresh token for obtaining new access tokens.
 * Refresh tokens are long-lived (default: 7 days).
 *
 * @param payload - User identification data
 * @returns Signed JWT refresh token
 *
 * @example
 * const refreshToken = generateRefreshToken({
 *   userId: 'user-uuid',
 *   email: 'user@example.com'
 * });
 */
export const generateRefreshToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  } as jwt.SignOptions);
};

/**
 * Verify and decode a JWT access token.
 *
 * @param token - JWT access token to verify
 * @returns Decoded JWT payload
 * @throws Error if token is invalid or expired
 *
 * @example
 * try {
 *   const payload = verifyAccessToken(token);
 *   console.log('User ID:', payload.userId);
 * } catch (error) {
 *   console.error('Invalid token');
 * }
 */
export const verifyAccessToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
};

/**
 * Verify and decode a JWT refresh token.
 *
 * @param token - JWT refresh token to verify
 * @returns Decoded JWT payload
 * @throws Error if token is invalid or expired
 *
 * @example
 * try {
 *   const payload = verifyRefreshToken(refreshToken);
 *   const newAccessToken = generateAccessToken(payload);
 * } catch (error) {
 *   console.error('Invalid refresh token');
 * }
 */
export const verifyRefreshToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtPayload;
};
