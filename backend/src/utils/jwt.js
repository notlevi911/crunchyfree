const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;

function signToken(userId) {
    return jwt.sign({ sub: Number(userId) }, JWT_SECRET, { expiresIn: '30d' });
}

function verifyToken(token) {
    return jwt.verify(token, JWT_SECRET);
}

module.exports = { signToken, verifyToken };
