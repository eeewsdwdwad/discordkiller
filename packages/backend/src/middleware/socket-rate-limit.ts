import { Socket } from 'socket.io';

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

/**
 * Socket.IO rate limiter to prevent event flooding.
 * Tracks events per socket per event type.
 */
export class SocketRateLimiter {
  private limits: Map<string, RateLimitEntry> = new Map();
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig = { windowMs: 1000, maxRequests: 10 }) {
    this.config = config;
    
    // Clean up old entries every minute
    setInterval(() => this.cleanup(), 60000);
  }

  /**
   * Check if a socket event should be rate limited.
   * @param socket - Socket.IO socket instance
   * @param eventName - Name of the event being emitted
   * @returns true if rate limit exceeded, false otherwise
   */
  isRateLimited(socket: Socket, eventName: string): boolean {
    const key = `${socket.id}:${eventName}`;
    const now = Date.now();
    const entry = this.limits.get(key);

    if (!entry || now > entry.resetTime) {
      // Create new entry or reset expired entry
      this.limits.set(key, {
        count: 1,
        resetTime: now + this.config.windowMs,
      });
      return false;
    }

    if (entry.count >= this.config.maxRequests) {
      return true;
    }

    entry.count++;
    return false;
  }

  /**
   * Clean up expired rate limit entries.
   */
  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.limits.entries()) {
      if (now > entry.resetTime) {
        this.limits.delete(key);
      }
    }
  }

  /**
   * Remove all rate limit entries for a socket.
   * @param socket - Socket.IO socket instance
   */
  clearSocket(socket: Socket): void {
    const socketId = socket.id;
    for (const key of this.limits.keys()) {
      if (key.startsWith(socketId + ':')) {
        this.limits.delete(key);
      }
    }
  }
}

/**
 * Create rate limiter middleware for Socket.IO events.
 * @param rateLimiter - SocketRateLimiter instance
 * @param eventName - Name of the event to rate limit
 * @returns Middleware function
 */
export const createSocketRateLimitMiddleware = (
  rateLimiter: SocketRateLimiter,
  eventName: string
) => {
  return (socket: Socket, next: (err?: Error) => void) => {
    if (rateLimiter.isRateLimited(socket, eventName)) {
      return next(new Error('Rate limit exceeded'));
    }
    next();
  };
};
