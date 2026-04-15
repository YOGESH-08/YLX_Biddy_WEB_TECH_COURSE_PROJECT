"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.unbanUser = exports.banUser = exports.warnUser = exports.getAllUsers = void 0;
const User_1 = __importDefault(require("../models/User"));
const getAllUsers = async (req, res) => {
    try {
        const users = await User_1.default.find().select('-password');
        res.json(users);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.getAllUsers = getAllUsers;
const warnUser = async (req, res) => {
    const { userId } = req.params;
    try {
        const user = await User_1.default.findById(userId);
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        user.warnings += 1;
        if (user.warnings >= 4) {
            user.isBanned = true;
        }
        await user.save();
        res.json({
            message: `User warned. Total warnings: ${user.warnings}`,
            user: {
                name: user.name,
                warnings: user.warnings,
                isBanned: user.isBanned
            }
        });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.warnUser = warnUser;
const banUser = async (req, res) => {
    const { userId } = req.params;
    try {
        const user = await User_1.default.findByIdAndUpdate(userId, { isBanned: true }, { new: true });
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'User has been banned', user });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.banUser = banUser;
// Unban User
const unbanUser = async (req, res) => {
    const { userId } = req.params;
    try {
        const user = await User_1.default.findByIdAndUpdate(userId, { isBanned: false, warnings: 0 }, { new: true }); // Reset warnings on unban?
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'User has been unbanned', user });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
};
exports.unbanUser = unbanUser;
