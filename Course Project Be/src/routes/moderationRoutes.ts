
import express from 'express';
import { reportProduct, getFlaggedProducts, reviewProduct } from '../controllers/moderationController';
import { ensureAuth, ensureAdmin } from '../middleware/auth';

const router = express.Router();

// Report (User)
router.post('/report/:productId', ensureAuth, reportProduct);

// Admin Routes
router.get('/flagged', ensureAuth, ensureAdmin, getFlaggedProducts);
router.post('/review/:productId', ensureAuth, ensureAdmin, reviewProduct);

export default router;
