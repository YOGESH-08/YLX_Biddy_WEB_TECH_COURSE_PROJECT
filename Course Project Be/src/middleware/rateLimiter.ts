import { Request, Response, NextFunction } from 'express';
import redis from '../config/redis';

export const rateLimiter = (limit: number, windowSeconds: number) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req.user as any)?._id?.toString() || req.ip;
      const key = `ratelimit:${userId}:${req.originalUrl}`;

      const current = await redis.incr(key);

      if (current === 1) {
        await redis.expire(key, windowSeconds);
      }

      if (current > limit) {
        return res.status(429).json({ message: 'Too many requests, please try again later.' });
      }

      next();
    } catch (err) {
      console.error('Rate Limiter Error:', err);
      next(); // Fail open if Redis is down, or close? Fail open for now.
    }
  };
};
