"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.toggleLikeProduct = exports.updateProfile = exports.getProfile = void 0;
const User_1 = __importDefault(require("../models/User"));
const getProfile = async (req, res) => {
    try {
        const user = await User_1.default.findById(req.user._id).populate('likedProducts');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getProfile = getProfile;
// Update User Profile
const updateProfile = async (req, res) => {
    try {
        const { name, regNo, roomNo, block, phone, campus, upiId, showUpiId } = req.body;
        const user = await User_1.default.findByIdAndUpdate(req.user._id, { name, regNo, roomNo, block, phone, campus, upiId, showUpiId }, { new: true, runValidators: true });
        res.json(user);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.updateProfile = updateProfile;
// Toggle Like Product
const toggleLikeProduct = async (req, res) => {
    const { productId } = req.body;
    const userId = req.user._id;
    try {
        const user = await User_1.default.findById(userId);
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        if (!productId)
            return res.status(400).json({ message: 'Product ID is required' });
        const index = user.likedProducts.findIndex((id) => id.toString() === productId);
        if (index === -1) {
            user.likedProducts.push(productId);
            await user.save();
            return res.json({ message: 'Product liked', liked: true, likedProducts: user.likedProducts });
        }
        user.likedProducts.splice(index, 1);
        await user.save();
        return res.json({ message: 'Product unliked', liked: false, likedProducts: user.likedProducts });
    }
    catch (err) {
        return res.status(500).json({ error: err.message });
    }
};
exports.toggleLikeProduct = toggleLikeProduct;
