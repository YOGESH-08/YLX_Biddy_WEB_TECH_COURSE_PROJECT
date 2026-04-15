
import express from 'express';
import { getAllUsers, warnUser, banUser, unbanUser } from '../controllers/adminController';
import { ensureAuth, ensureAdmin } from '../middleware/auth';

const router = express.Router();

// Apply middleware to all admin routes
router.use(ensureAuth);
router.use(ensureAdmin);

router.get('/users', getAllUsers);
router.put('/warn/:userId', warnUser);
router.put('/ban/:userId', banUser);
router.put('/unban/:userId', unbanUser);

export default router;
