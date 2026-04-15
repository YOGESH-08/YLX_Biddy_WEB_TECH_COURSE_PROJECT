import Redis from 'ioredis';

const redis = new Redis(process.env.REDIS_URI || 'redis://localhost:6379', {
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

export default redis;
