const crypto = require('crypto');
const { cache } = require('../lib/getCache');

/**
 * Simple user accounts + per-user addon configuration storage.
 * Uses the shared cache (Redis when REDIS_URL is set, otherwise cache-manager memory)
 * with an in-memory Map fallback when caching is disabled (NO_CACHE=true).
 */

const USER_KEY_PREFIX = 'tmdb-addon|user';
const SESSION_KEY_PREFIX = 'tmdb-addon|session';
const CONFIG_KEY_PREFIX = 'tmdb-addon|user-config';

const STORAGE_TTL = 10 * 365 * 24 * 60 * 60; // 10 years (users/configs)
const SESSION_TTL = 30 * 24 * 60 * 60; // 30 days

const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,32}$/;
const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_LENGTH = 128;
const MAX_CONFIG_BYTES = 200 * 1024;

// Fallback in-memory store (only used when cache is disabled or unreachable)
const memoryStore = new Map();
const STORE_TIMEOUT_MS = 2000;

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Cache operation timed out')), ms);
    Promise.resolve(promise).then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      }
    );
  });
}

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function storeGet(key) {
  if (cache) {
    try {
      return await withTimeout(cache.get(key), STORE_TIMEOUT_MS);
    } catch (error) {
      console.error(`User store get error for ${key}:`, error.message);
    }
  }

  const entry = memoryStore.get(key);
  if (!entry) return null;
  if (entry.expiresAt && entry.expiresAt < Date.now()) {
    memoryStore.delete(key);
    return null;
  }
  return entry.value;
}

async function storeSet(key, value, ttlSeconds = STORAGE_TTL) {
  if (cache) {
    try {
      await withTimeout(cache.set(key, value, { ttl: ttlSeconds }), STORE_TIMEOUT_MS);
      return;
    } catch (error) {
      console.error(`User store set error for ${key}:`, error.message);
    }
  }

  memoryStore.set(key, {
    value,
    expiresAt: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null
  });
}

async function storeDel(key) {
  if (cache) {
    try {
      await withTimeout(cache.del(key), STORE_TIMEOUT_MS);
    } catch (error) {
      console.error(`User store del error for ${key}:`, error.message);
    }
  }
  memoryStore.delete(key);
}

function normalizeUsername(username) {
  return String(username || '').trim();
}

function validateCredentials(username, password) {
  const normalized = normalizeUsername(username);

  if (!USERNAME_REGEX.test(normalized)) {
    throw createHttpError('Username must be 3-32 characters and contain only letters, numbers, dots, dashes or underscores', 400);
  }

  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    throw createHttpError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters long`, 400);
  }

  if (password.length > MAX_PASSWORD_LENGTH) {
    throw createHttpError(`Password must be at most ${MAX_PASSWORD_LENGTH} characters long`, 400);
  }

  return normalized;
}

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function userKey(username) {
  return `${USER_KEY_PREFIX}:${username.toLowerCase()}`;
}

function configKey(username) {
  return `${CONFIG_KEY_PREFIX}:${username.toLowerCase()}`;
}

async function registerUser(username, password) {
  const normalized = validateCredentials(username, password);
  const key = userKey(normalized);

  const existing = await storeGet(key);
  if (existing) {
    throw createHttpError('Username is already taken', 409);
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const user = {
    username: normalized,
    salt,
    passwordHash: hashPassword(password, salt),
    createdAt: new Date().toISOString()
  };

  await storeSet(key, user);
  return { username: normalized };
}

async function authenticateUser(username, password) {
  const normalized = normalizeUsername(username);
  if (!normalized || typeof password !== 'string') return null;

  const user = await storeGet(userKey(normalized));
  if (!user || !user.passwordHash || !user.salt) return null;

  const expected = Buffer.from(user.passwordHash, 'hex');
  const actual = Buffer.from(hashPassword(password, user.salt), 'hex');

  if (expected.length !== actual.length) return null;
  if (!crypto.timingSafeEqual(expected, actual)) return null;

  return { username: user.username };
}

async function createSession(username) {
  const token = crypto.randomBytes(32).toString('hex');
  await storeSet(
    `${SESSION_KEY_PREFIX}:${token}`,
    { username, createdAt: new Date().toISOString() },
    SESSION_TTL
  );
  return token;
}

async function getSessionUser(token) {
  if (!token) return null;
  const session = await storeGet(`${SESSION_KEY_PREFIX}:${token}`);
  if (!session || !session.username) return null;
  return { username: session.username };
}

async function deleteSession(token) {
  if (!token) return;
  await storeDel(`${SESSION_KEY_PREFIX}:${token}`);
}

async function getUserConfig(username) {
  const record = await storeGet(configKey(username));
  return record && record.config && typeof record.config === 'object' ? record.config : null;
}

async function saveUserConfig(username, config) {
  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    throw createHttpError('Invalid config payload', 400);
  }

  let serialized;
  try {
    serialized = JSON.stringify(config);
  } catch {
    throw createHttpError('Invalid config payload', 400);
  }

  if (serialized.length > MAX_CONFIG_BYTES) {
    throw createHttpError('Config payload is too large', 413);
  }

  // Basic prototype pollution guard
  if (serialized.includes('"__proto__"') || serialized.includes('"constructor"')) {
    throw createHttpError('Invalid config payload', 400);
  }

  await storeSet(configKey(username), {
    config,
    updatedAt: new Date().toISOString()
  });

  return true;
}

module.exports = {
  registerUser,
  authenticateUser,
  createSession,
  getSessionUser,
  deleteSession,
  getUserConfig,
  saveUserConfig
};
