
import express from 'express';
import { startRent, endRent } from '../controllers/rentController';
import { ensureAuth } from '../middleware/auth';

const router = express.Router();

router.post('/start', ensureAuth, startRent);
router.post('/end', ensureAuth, endRent);

export default router;
