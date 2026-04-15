
import { Request, Response } from 'express';
import User from '../models/User';

export const getAllUsers = async (req: Request, res: Response) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const warnUser = async (req: Request, res: Response) => {
    const { userId } = req.params;

    try {
        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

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

    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const banUser = async (req: Request, res: Response) => {
    const { userId } = req.params;

    try {
        const user = await User.findByIdAndUpdate(userId, { isBanned: true }, { new: true });
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.json({ message: 'User has been banned', user });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

// Unban User
export const unbanUser = async (req: Request, res: Response) => {
    const { userId } = req.params;

    try {
        const user = await User.findByIdAndUpdate(userId, { isBanned: false, warnings: 0 }, { new: true }); // Reset warnings on unban?
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.json({ message: 'User has been unbanned', user });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};
