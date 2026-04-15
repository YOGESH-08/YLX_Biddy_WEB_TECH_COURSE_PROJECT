"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimiter = void 0;
const redis_1 = __importDefault(require("../config/redis"));
const rateLimiter = (limit, windowSeconds) => {
    return async (req, res, next) => {
        try {
            const userId = req.user?._id?.toString() || req.ip;
            const key = `ratelimit:${userId}:${req.originalUrl}`;
            const current = await redis_1.default.incr(key);
            if (current === 1) {
                await redis_1.default.expire(key, windowSeconds);
            }
            if (current > limit) {
                return res.status(429).json({ message: 'Too many requests, please try again later.' });
            }
            next();
        }
        catch (err) {
            console.error('Rate Limiter Error:', err);
            next(); // Fail open if Redis is down, or close? Fail open for now.
        }
    };
};
exports.rateLimiter = rateLimiter;
