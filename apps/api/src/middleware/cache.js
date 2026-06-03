// Simple in-memory cache for expensive queries
// Replace with Redis in production for multi-instance deployments
const store = new Map();

function cache(ttlSeconds = 60) {
  return (req, res, next) => {
    const key = `${req.user?.id}:${req.originalUrl}`;
    const cached = store.get(key);

    if (cached && Date.now() < cached.expiresAt) {
      return res.json(cached.data);
    }

    const originalJson = res.json.bind(res);
    res.json = (data) => {
      store.set(key, { data, expiresAt: Date.now() + ttlSeconds * 1000 });
      return originalJson(data);
    };

    next();
  };
}

function clearCache(userId) {
  for (const key of store.keys()) {
    if (key.startsWith(`${userId}:`)) store.delete(key);
  }
}

module.exports = { cache, clearCache };
