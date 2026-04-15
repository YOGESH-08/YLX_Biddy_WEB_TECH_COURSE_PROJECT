import { Request, Response, NextFunction } from 'express';

export const ensureAuth = (req: Request, res: Response, next: NextFunction) => {
  if (req.isAuthenticated()) {
    return next();
  }
  return res.status(401).json({ message: 'Authentication required' });
};

export const ensureGuest = (req: Request, res: Response, next: NextFunction) => {
  if (req.isAuthenticated()) {
    return res.status(400).json({ message: 'You are already authenticated' });
  }
  return next();
};

export const ensureAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (req.isAuthenticated() && (req.user as any).role === 'admin') {
    return next();
  }
  return res.status(403).json({ message: 'Access denied. Admins only.' });
};

export const checkBanned = (req: Request, res: Response, next: NextFunction) => {
  if (req.isAuthenticated() && (req.user as any).isBanned) {
    return res.status(403).json({ message: 'Your account has been banned due to policy violations.' });
  }
  return next();
};
