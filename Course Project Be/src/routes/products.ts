import express from 'express';
import { getProducts, getProductById, createProduct, buyProduct, placeBid, replaceProduct, patchProduct, deleteProduct, selectInterestedUser } from '../controllers/productController';
import { ensureAuth } from '../middleware/auth';
import { rateLimiter } from '../middleware/rateLimiter';

const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProductById);

router.post('/', ensureAuth, createProduct);
router.put('/:id', ensureAuth, replaceProduct);
router.patch('/:id', ensureAuth, patchProduct);
router.patch('/:id/select-interest', ensureAuth, selectInterestedUser);
router.delete('/:id', ensureAuth, deleteProduct);
router.post('/:id/buy', ensureAuth, rateLimiter(5, 60), buyProduct);
router.post('/:id/bid', ensureAuth, rateLimiter(10, 60), placeBid);

export default router;
