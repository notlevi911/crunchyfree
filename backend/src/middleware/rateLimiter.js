// In-memory per-IP limiter for auth routes - good enough for a single
// home-server instance (no Redis needed). Resets if the process restarts.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;

const hits = new Map();

setInterval(() => {
    const cutoff = Date.now() - WINDOW_MS;
    for (const [ip, timestamps] of hits) {
        const recent = timestamps.filter((t) => t > cutoff);
        if (recent.length === 0) hits.delete(ip);
        else hits.set(ip, recent);
    }
}, WINDOW_MS).unref();

function authRateLimiter(req, res, next) {
    const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket.remoteAddress || 'unknown';
    const cutoff = Date.now() - WINDOW_MS;
    const recent = (hits.get(ip) || []).filter((t) => t > cutoff);

    if (recent.length >= MAX_ATTEMPTS) {
        return res.status(429).json({ status: 429, message: 'Too many attempts, try again later' });
    }

    recent.push(Date.now());
    hits.set(ip, recent);
    next();
}

module.exports = { authRateLimiter };
