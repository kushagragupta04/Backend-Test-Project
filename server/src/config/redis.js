const redis = require('redis');

let redisClient;

const connectRedis = async () => {
    try {
        if (!process.env.REDIS_URL) {
            console.log('Redis URL not provided, skipping Redis connection');
            return;
        }

        redisClient = redis.createClient({
            url: process.env.REDIS_URL || 'redis://localhost:6379',
        });

        redisClient.on('error', (err) => console.error('Redis Client Error', err));
        redisClient.on('connect', () => console.log('Redis Client Connected'));

        await redisClient.connect();
    } catch (error) {
        console.error('Redis connection error:', error);
        // Continue without Redis if connection fails
    }
};

const getCache = async (key) => {
    try {
        if (!redisClient || !redisClient.isOpen) return null;
        const data = await redisClient.get(key);
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Redis get error:', error);
        return null;
    }
};

const setCache = async (key, value, expiration = 3600) => {
    try {
        if (!redisClient || !redisClient.isOpen) return;
        await redisClient.setEx(key, expiration, JSON.stringify(value));
    } catch (error) {
        console.error('Redis set error:', error);
    }
};

const deleteCache = async (pattern) => {
    try {
        if (!redisClient || !redisClient.isOpen) return;
        const keys = await redisClient.keys(pattern);
        if (keys.length > 0) {
            await redisClient.del(keys);
        }
    } catch (error) {
        console.error('Redis delete error:', error);
    }
};

const closeRedis = async () => {
    try {
        if (redisClient && redisClient.isOpen) {
            await redisClient.quit();
        }
    } catch (error) {
        console.error('Redis close error:', error);
    }
};

module.exports = { connectRedis, getCache, setCache, deleteCache, closeRedis };

