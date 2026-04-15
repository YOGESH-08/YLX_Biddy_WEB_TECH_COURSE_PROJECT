
import { Request, Response } from 'express';
import redis from '../config/redis';

export const startRent = async (req: Request, res: Response) => {
    const { productId } = req.body;
    const userId = (req.user as any)._id;

    if (!productId) {
        return res.status(400).json({ message: 'Product ID is required' });
    }

    try {
        const key = `rent:${productId}:${userId}`;
        const startTime = Date.now();
        const existingStart = await redis.get(key);
        if (existingStart) {
            return res.status(400).json({ message: 'Rent already started for this product.' });
        }
        await redis.set(key, startTime.toString());

        res.json({ message: 'Rent timer started', startTime });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const endRent = async (req: Request, res: Response) => {
    const { productId } = req.body;
    const userId = (req.user as any)._id;

    if (!productId) {
        return res.status(400).json({ message: 'Product ID is required' });
    }

    try {
        const key = `rent:${productId}:${userId}`;
        const startTimeStr = await redis.get(key);

        if (!startTimeStr) {
            return res.status(404).json({ message: 'Rent session not found.' });
        }

        const startTime = parseInt(startTimeStr);
        const endTime = Date.now();
        const durationSeconds = (endTime - startTime) / 1000;
        await redis.del(key);

        res.json({ 
            message: 'Rent timer stopped', 
            startTime, 
            endTime, 
            durationSeconds 
        });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};
