"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reviewProduct = exports.getFlaggedProducts = exports.reportProduct = void 0;
const Product_1 = __importDefault(require("../models/Product"));
const User_1 = __importDefault(require("../models/User"));
// Report a Product
const reportProduct = async (req, res) => {
    const { productId } = req.params;
    const { reason } = req.body;
    try {
        const product = await Product_1.default.findById(productId);
        if (!product)
            return res.status(404).json({ message: 'Product not found' });
        product.contentStatus = 'flagged';
        product.flagReason = reason || 'Marked as inappropriate by user';
        await product.save();
        res.json({ message: 'Product reported successfully', product });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.reportProduct = reportProduct;
// Get All Flagged Products (Admin)
const getFlaggedProducts = async (req, res) => {
    try {
        const products = await Product_1.default.find({ contentStatus: 'flagged' }).populate('owner', 'name email');
        res.json(products);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getFlaggedProducts = getFlaggedProducts;
// Review Product (Admin)
const reviewProduct = async (req, res) => {
    const { productId } = req.params;
    const { action, reason } = req.body; // action: 'approve' | 'reject'
    if (!['approve', 'reject'].includes(action)) {
        return res.status(400).json({ message: 'Invalid action. Use "approve" or "reject".' });
    }
    try {
        const product = await Product_1.default.findById(productId).populate('owner');
        if (!product)
            return res.status(404).json({ message: 'Product not found' });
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
            const user = await User_1.default.findById(product.owner._id);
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
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.reviewProduct = reviewProduct;
