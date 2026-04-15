"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ioredis_1 = __importDefault(require("ioredis"));
const redis = new ioredis_1.default(process.env.REDIS_URI || 'redis://localhost:6379', {
    maxRetriesPerRequest: null,
    enableReadyCheck: true,
    lazyConnect: false,
    tls: process.env.REDIS_URI?.startsWith('rediss://') ? {} : undefined,
});
redis.on('connect', () => {
    console.log('Redis Connected');
});
redis.on('error', (err) => {
    console.error('Redis Connection Error:', err);
});
exports.default = redis;
