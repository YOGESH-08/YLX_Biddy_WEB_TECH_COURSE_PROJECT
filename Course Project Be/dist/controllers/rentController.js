"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.endRent = exports.startRent = void 0;
const redis_1 = __importDefault(require("../config/redis"));
const startRent = async (req, res) => {
    const { productId } = req.body;
    const userId = req.user._id;
    if (!productId) {
        return res.status(400).json({ message: 'Product ID is required' });
    }
    try {
        const key = `rent:${productId}:${userId}`;
        const startTime = Date.now();
        const existingStart = await redis_1.default.get(key);
        if (existingStart) {
            return res.status(400).json({ message: 'Rent already started for this product.' });
        }
        await redis_1.default.set(key, startTime.toString());
        res.json({ message: 'Rent timer started', startTime });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.startRent = startRent;
const endRent = async (req, res) => {
    const { productId } = req.body;
    const userId = req.user._id;
    if (!productId) {
        return res.status(400).json({ message: 'Product ID is required' });
    }
    try {
        const key = `rent:${productId}:${userId}`;
        const startTimeStr = await redis_1.default.get(key);
        if (!startTimeStr) {
            return res.status(404).json({ message: 'Rent session not found.' });
        }
        const startTime = parseInt(startTimeStr);
        const endTime = Date.now();
        const durationSeconds = (endTime - startTime) / 1000;
        await redis_1.default.del(key);
        res.json({
            message: 'Rent timer stopped',
            startTime,
            endTime,
            durationSeconds
        });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.endRent = endRent;
