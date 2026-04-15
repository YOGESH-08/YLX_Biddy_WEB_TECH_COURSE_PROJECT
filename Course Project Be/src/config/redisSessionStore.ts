import session from 'express-session';
import redis from './redis';

type SessionData = session.SessionData;

const getTtlSeconds = (sess: SessionData) => {
  const expiresAt = sess.cookie?.expires ? new Date(sess.cookie.expires).getTime() : null;
  if (!expiresAt) {
    return 60 * 60 * 24 * 7;
  }

  const ttlSeconds = Math.ceil((expiresAt - Date.now()) / 1000);
  return Math.max(ttlSeconds, 60);
};

export class RedisSessionStore extends session.Store {
  async get(sid: string, callback: (err?: any, session?: session.SessionData | null) => void) {
    try {
      const raw = await redis.get(`sess:${sid}`);
      if (!raw) {
        return callback(undefined, null);
      }

      const data = JSON.parse(raw);
      return callback(undefined, data);
    } catch (error) {
      return callback(error);
    }
  }

  async set(sid: string, sess: SessionData, callback?: (err?: any) => void) {
    try {
      const ttl = getTtlSeconds(sess);
      await redis.set(`sess:${sid}`, JSON.stringify(sess), 'EX', ttl);
      callback?.();
    } catch (error) {
      callback?.(error);
    }
  }

  async destroy(sid: string, callback?: (err?: any) => void) {
    try {
      await redis.del(`sess:${sid}`);
      callback?.();
    } catch (error) {
      callback?.(error);
    }
  }

  async touch(sid: string, sess: SessionData, callback?: () => void) {
    try {
      const ttl = getTtlSeconds(sess);
      await redis.expire(`sess:${sid}`, ttl);
      callback?.();
    } catch {
      callback?.();
    }
  }
}
