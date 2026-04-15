import express from 'express';
import passport from 'passport';
import { register, login, logout, getCurrentUser } from '../controllers/authController';

const router = express.Router();

// @route POST /auth/register
router.post('/register', register);

// @route POST /auth/login
router.post('/login', login);

// Auth with Google
// @route GET /auth/google
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// Google auth callback
// @route GET /auth/google/callback
router.get(
  '/google/callback',
  passport.authenticate('google', {
    failureRedirect: `${process.env.CLIENT_URL || 'http://localhost:3000'}/auth/error?reason=invalid_domain`,
  }),
  (req, res) => {
    // Successful authentication, redirect to client.
    res.redirect(process.env.CLIENT_URL || 'http://localhost:3000');
  }
);

// Logout User
// @route GET /auth/logout
router.get('/logout', logout);

// Get Current User
// @route GET /auth/current_user
router.get('/current_user', getCurrentUser);

export default router;
