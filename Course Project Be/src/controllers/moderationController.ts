
import { Request, Response } from 'express';
import Product from '../models/Product';
import User from '../models/User';

// Report a Product
export const reportProduct = async (req: Request, res: Response) => {
    const { productId } = req.params;
    const { reason } = req.body;

    try {
        const product = await Product.findById(productId);
        if (!product) return res.status(404).json({ message: 'Product not found' });

        product.contentStatus = 'flagged';
        product.flagReason = reason || 'Marked as inappropriate by user';
        await product.save();

        res.json({ message: 'Product reported successfully', product });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

// Get All Flagged Products (Admin)
export const getFlaggedProducts = async (req: Request, res: Response) => {
    try {
        const products = await Product.find({ contentStatus: 'flagged' }).populate('owner', 'name email');
        res.json(products);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

// Review Product (Admin)
export const reviewProduct = async (req: Request, res: Response) => {
    const { productId } = req.params;
    const { action, reason } = req.body; // action: 'approve' | 'reject'

    if (!['approve', 'reject'].includes(action)) {
        return res.status(400).json({ message: 'Invalid action. Use "approve" or "reject".' });
    }

    try {
        const product = await Product.findById(productId).populate('owner');
        if (!product) return res.status(404).json({ message: 'Product not found' });

        if (action === 'approve') {
            product.contentStatus = 'approved';
            product.flagReason = undefined; // Clear reason
            await product.save();
            return res.json({ message: 'Product approved', product });
        }

        if (action === 'reject') {
            product.contentStatus = 'rejected';
            product.flagReason = reason || 'Violated content policy';
            await product.save();

            // Penalize User
            const user = await User.findById(product.owner._id);
            if (user) {
                user.warnings += 1;
                if (user.warnings >= 4) {
                    user.isBanned = true;
                }
                await user.save();
            
                return res.json({ 
                    message: `Product rejected and user warned. Total warnings: ${user.warnings}`, 
                    product,
                    userBanned: user.isBanned
                });
            }
        }
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};
