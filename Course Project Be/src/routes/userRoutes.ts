import express from 'express';
import { getProfile, updateProfile, toggleLikeProduct } from '../controllers/userController';
import { ensureAuth } from '../middleware/auth';

const router = express.Router();

// All routes are protected
router.use(ensureAuth);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/like', toggleLikeProduct);

export default router;
