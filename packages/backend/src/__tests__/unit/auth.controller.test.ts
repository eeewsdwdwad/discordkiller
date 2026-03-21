import { Request, Response } from 'express';
import { register, login, getMe } from '../../modules/auth/auth.controller.js';
import { prismaMock } from '../mocks/prisma.js';
import { mockUser, mockUserResponse } from '../fixtures/users.js';
import * as passwordUtils from '../../utils/password.js';
import * as jwtUtils from '../../utils/jwt.js';
import { AuthRequest } from '../../middleware/auth.js';

// Mock the database module
jest.mock('../../config/database.js', () => ({
  default: prismaMock,
}));

// Mock password utilities
jest.mock('../../utils/password.js');
const mockHashPassword = passwordUtils.hashPassword as jest.MockedFunction<typeof passwordUtils.hashPassword>;
const mockComparePassword = passwordUtils.comparePassword as jest.MockedFunction<typeof passwordUtils.comparePassword>;

// Mock JWT utilities
jest.mock('../../utils/jwt.js');
const mockGenerateAccessToken = jwtUtils.generateAccessToken as jest.MockedFunction<typeof jwtUtils.generateAccessToken>;
const mockGenerateRefreshToken = jwtUtils.generateRefreshToken as jest.MockedFunction<typeof jwtUtils.generateRefreshToken>;

describe('Auth Controller', () => {
  let mockReq: Partial<AuthRequest>;
  let mockRes: Partial<Response>;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jsonMock = jest.fn();
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });

    mockReq = {
      body: {},
    };

    mockRes = {
      status: statusMock,
      json: jsonMock,
    };

    // Reset mocks
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const registerData = {
        email: 'test@example.com',
        username: 'testuser',
        password: 'password123',
      };

      mockReq.body = registerData;

      // Mock Prisma responses
      prismaMock.user.findFirst.mockResolvedValue(null);
      prismaMock.user.create.mockResolvedValue(mockUser as any);

      // Mock utility functions
      mockHashPassword.mockResolvedValue('hashed_password');
      mockGenerateAccessToken.mockReturnValue('access_token');
      mockGenerateRefreshToken.mockReturnValue('refresh_token');

      await register(mockReq as Request, mockRes as Response);

      expect(prismaMock.user.findFirst).toHaveBeenCalledWith({
        where: {
          OR: [
            { email: registerData.email },
            { username: registerData.username },
          ],
        },
      });

      expect(mockHashPassword).toHaveBeenCalledWith(registerData.password);
      expect(prismaMock.user.create).toHaveBeenCalled();
      expect(statusMock).toHaveBeenCalledWith(201);
      expect(jsonMock).toHaveBeenCalledWith({
        user: expect.objectContaining({
          id: mockUser.id,
          email: mockUser.email,
          username: mockUser.username,
        }),
        accessToken: 'access_token',
        refreshToken: 'refresh_token',
      });
    });

    it('should return 400 if email already exists', async () => {
      mockReq.body = {
        email: 'test@example.com',
        username: 'testuser',
        password: 'password123',
      };

      prismaMock.user.findFirst.mockResolvedValue(mockUser as any);

      await register(mockReq as Request, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Email already registered',
      });
    });

    it('should return 400 if username already exists', async () => {
      mockReq.body = {
        email: 'new@example.com',
        username: 'testuser',
        password: 'password123',
      };

      prismaMock.user.findFirst.mockResolvedValue({
        ...mockUser,
        email: 'different@example.com',
      } as any);

      await register(mockReq as Request, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Username already taken',
      });
    });

    it('should return 400 for invalid input', async () => {
      mockReq.body = {
        email: 'invalid-email',
        username: 'ab', // too short
        password: '123', // too short
      };

      await register(mockReq as Request, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(400);
      expect(jsonMock).toHaveBeenCalledWith({
        error: expect.any(String),
      });
    });
  });

  describe('login', () => {
    it('should login user successfully with valid credentials', async () => {
      mockReq.body = {
        email: 'test@example.com',
        password: 'password123',
      };

      prismaMock.user.findUnique.mockResolvedValue(mockUser as any);
      mockComparePassword.mockResolvedValue(true);
      mockGenerateAccessToken.mockReturnValue('access_token');
      mockGenerateRefreshToken.mockReturnValue('refresh_token');

      await login(mockReq as Request, mockRes as Response);

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(mockComparePassword).toHaveBeenCalledWith('password123', mockUser.passwordHash);
      expect(jsonMock).toHaveBeenCalledWith({
        user: expect.objectContaining({
          id: mockUser.id,
          email: mockUser.email,
          username: mockUser.username,
        }),
        accessToken: 'access_token',
        refreshToken: 'refresh_token',
      });
    });

    it('should return 401 if user not found', async () => {
      mockReq.body = {
        email: 'nonexistent@example.com',
        password: 'password123',
      };

      prismaMock.user.findUnique.mockResolvedValue(null);

      await login(mockReq as Request, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Invalid credentials',
      });
    });

    it('should return 401 if password is incorrect', async () => {
      mockReq.body = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      prismaMock.user.findUnique.mockResolvedValue(mockUser as any);
      mockComparePassword.mockResolvedValue(false);

      await login(mockReq as Request, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(401);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'Invalid credentials',
      });
    });
  });

  describe('getMe', () => {
    it('should return current user data', async () => {
      mockReq.user = {
        userId: mockUser.id,
        email: mockUser.email,
      };

      prismaMock.user.findUnique.mockResolvedValue(mockUser as any);

      await getMe(mockReq as any, mockRes as Response);

      expect(prismaMock.user.findUnique).toHaveBeenCalledWith({
        where: { id: mockUser.id },
        select: expect.any(Object),
      });
      expect(jsonMock).toHaveBeenCalledWith(expect.objectContaining({
        id: mockUser.id,
        email: mockUser.email,
        username: mockUser.username,
      }));
    });

    it('should return 404 if user not found', async () => {
      mockReq.user = {
        userId: 'nonexistent-id',
        email: 'test@example.com',
      };

      prismaMock.user.findUnique.mockResolvedValue(null);

      await getMe(mockReq as any, mockRes as Response);

      expect(statusMock).toHaveBeenCalledWith(404);
      expect(jsonMock).toHaveBeenCalledWith({
        error: 'User not found',
      });
    });
  });
});
