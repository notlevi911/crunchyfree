const { verifyToken } = require('../utils/jwt');

function requireAuth(req, res, next) {
    const token = req.cookies?.token;

    if (!token) {
        return res.status(401).json({ status: 401, message: 'Not authenticated' });
    }

    try {
        const payload = verifyToken(token);
        req.userId = Number(payload.sub);
        next();
    } catch (error) {
        return res.status(401).json({ status: 401, message: 'Invalid or expired session' });
    }
}

module.exports = { requireAuth };
