import { generateAccessToken } from '../../utils/jwt.js';

export const createAuthHeader = (userId: string, email: string): string => {
  const token = generateAccessToken({ userId, email });
  return `Bearer ${token}`;
};

export const mockAuthRequest = (userId: string, email: string) => ({
  user: { userId, email },
});
