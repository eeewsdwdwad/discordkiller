import { Request, Response, NextFunction } from 'express';
import { authenticate, AuthRequest } from '../../middleware/auth.js';
import * as jwtUtils from '../../utils/jwt.js';

jest.mock('../../utils/jwt.js');
const mockVerifyAccessToken = jwtUtils.verifyAccessToken as jest.MockedFunction<typeof jwtUtils.verifyAccessToken>;

describe('Auth Middleware', () => {
  let mockReq: Partial<AuthRequest>;
  let mockRes: Partial<Response>;
  let mockNext: NextFunction;
  let jsonMock: jest.Mock;
  let statusMock: jest.Mock;

  beforeEach(() => {
    jsonMock = jest.fn();
    statusMock = jest.fn().mockReturnValue({ json: jsonMock });
    mockNext = jest.fn();

    mockReq = {
      headers: {},
    };

    mockRes = {
      status: statusMock,
      json: jsonMock,
    };

    jest.clearAllMocks();
  });

  it('should authenticate valid token and call next', () => {
    const payload = {
      userId: 'user-123',
      email: 'test@example.com',
    };

    mockReq.headers = {
      authorization: 'Bearer valid-token',
    };

    mockVerifyAccessToken.mockReturnValue(payload);

    authenticate(mockReq as AuthRequest, mockRes as Response, mockNext);

    expect(mockVerifyAccessToken).toHaveBeenCalledWith('valid-token');
    expect(mockReq.user).toEqual(payload);
    expect(mockNext).toHaveBeenCalled();
    expect(statusMock).not.toHaveBeenCalled();
  });

  it('should return 401 if no authorization header', () => {
    mockReq.headers = {};

    authenticate(mockReq as AuthRequest, mockRes as Response, mockNext);

    expect(statusMock).toHaveBeenCalledWith(401);
    expect(jsonMock).toHaveBeenCalledWith({
      error: 'No token provided',
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('should return 401 if authorization header does not start with Bearer', () => {
    mockReq.headers = {
      authorization: 'Basic some-token',
    };

    authenticate(mockReq as AuthRequest, mockRes as Response, mockNext);

    expect(statusMock).toHaveBeenCalledWith(401);
    expect(jsonMock).toHaveBeenCalledWith({
      error: 'No token provided',
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('should return 401 if token is invalid', () => {
    mockReq.headers = {
      authorization: 'Bearer invalid-token',
    };

    mockVerifyAccessToken.mockImplementation(() => {
      throw new Error('Invalid token');
    });

    authenticate(mockReq as AuthRequest, mockRes as Response, mockNext);

    expect(statusMock).toHaveBeenCalledWith(401);
    expect(jsonMock).toHaveBeenCalledWith({
      error: 'Invalid or expired token',
    });
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('should return 401 if token is expired', () => {
    mockReq.headers = {
      authorization: 'Bearer expired-token',
    };

    mockVerifyAccessToken.mockImplementation(() => {
      const error: any = new Error('Token expired');
      error.name = 'TokenExpiredError';
      throw error;
    });

    authenticate(mockReq as AuthRequest, mockRes as Response, mockNext);

    expect(statusMock).toHaveBeenCalledWith(401);
    expect(jsonMock).toHaveBeenCalledWith({
      error: 'Invalid or expired token',
    });
  });

  it('should extract token correctly from Bearer scheme', () => {
    const payload = {
      userId: 'user-123',
      email: 'test@example.com',
    };

    mockReq.headers = {
      authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
    };

    mockVerifyAccessToken.mockReturnValue(payload);

    authenticate(mockReq as AuthRequest, mockRes as Response, mockNext);

    expect(mockVerifyAccessToken).toHaveBeenCalledWith('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9');
    expect(mockNext).toHaveBeenCalled();
  });
});
