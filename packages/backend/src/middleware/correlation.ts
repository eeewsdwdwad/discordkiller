import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

// Extend Express Request type to include correlationId
declare global {
  namespace Express {
    interface Request {
      correlationId: string;
    }
  }
}

/**
 * Middleware to add correlation ID to each request
 * Uses existing x-correlation-id header or generates a new UUID
 */
export const correlationIdMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Get correlation ID from header or generate new one
  const correlationId = (req.headers['x-correlation-id'] as string) || uuidv4();

  // Attach to request object
  req.correlationId = correlationId;

  // Set response header
  res.setHeader('x-correlation-id', correlationId);

  next();
};
