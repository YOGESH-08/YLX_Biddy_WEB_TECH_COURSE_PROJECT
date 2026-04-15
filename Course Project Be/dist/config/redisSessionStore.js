"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RedisSessionStore = void 0;
const express_session_1 = __importDefault(require("express-session"));
const redis_1 = __importDefault(require("./redis"));
const getTtlSeconds = (sess) => {
    const expiresAt = sess.cookie?.expires ? new Date(sess.cookie.expires).getTime() : null;
    if (!expiresAt) {
        return 60 * 60 * 24 * 7;
    }
    const ttlSeconds = Math.ceil((expiresAt - Date.now()) / 1000);
    return Math.max(ttlSeconds, 60);
};
class RedisSessionStore extends express_session_1.default.Store {
    async get(sid, callback) {
        try {
            const raw = await redis_1.default.get(`sess:${sid}`);
            if (!raw) {
                return callback(undefined, null);
            }
            const data = JSON.parse(raw);
            return callback(undefined, data);
        }
        catch (error) {
            return callback(error);
        }
    }
    async set(sid, sess, callback) {
        try {
            const ttl = getTtlSeconds(sess);
            await redis_1.default.set(`sess:${sid}`, JSON.stringify(sess), 'EX', ttl);
            callback?.();
        }
        catch (error) {
            callback?.(error);
        }
    }
    async destroy(sid, callback) {
        try {
            await redis_1.default.del(`sess:${sid}`);
            callback?.();
        }
        catch (error) {
            callback?.(error);
        }
    }
    async touch(sid, sess, callback) {
        try {
            const ttl = getTtlSeconds(sess);
            await redis_1.default.expire(`sess:${sid}`, ttl);
            callback?.();
        }
        catch {
            callback?.();
        }
    }
}
exports.RedisSessionStore = RedisSessionStore;
