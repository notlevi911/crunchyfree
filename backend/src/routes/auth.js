const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken } = require('../utils/jwt');
const { requireAuth } = require('../middleware/auth');
const { authRateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

const COOKIE_OPTIONS = {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 30 * 24 * 60 * 60 * 1000,
};

router.post('/register', authRateLimiter, async (req, res, next) => {
    try {
        const { email, username, password } = req.body;

        if (!email || !username || !password) {
            return res.status(400).json({ status: 400, message: 'email, username and password are required' });
        }
        if (password.length < 6) {
            return res.status(400).json({ status: 400, message: 'Password must be at least 6 characters' });
        }

        const existing = User.findUserByEmail(email);
        if (existing) {
            return res.status(409).json({ status: 409, message: 'Email already registered' });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const user = User.createUser({ email, username, passwordHash });

        const token = signToken(user.id);
        res.cookie('token', token, COOKIE_OPTIONS);
        return res.status(201).json({ id: user.id, email: user.email, username: user.username });
    } catch (error) {
        next(error);
    }
});

router.post('/login', authRateLimiter, async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ status: 400, message: 'email and password are required' });
        }

        const user = User.findUserByEmail(email);
        if (!user) {
            return res.status(401).json({ status: 401, message: 'Invalid email or password' });
        }

        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) {
            return res.status(401).json({ status: 401, message: 'Invalid email or password' });
        }

        const token = signToken(user.id);
        res.cookie('token', token, COOKIE_OPTIONS);
        return res.json({ id: user.id, email: user.email, username: user.username });
    } catch (error) {
        next(error);
    }
});

router.post('/logout', (req, res) => {
    res.clearCookie('token', COOKIE_OPTIONS);
    return res.json({ message: 'Logged out' });
});

router.get('/me', requireAuth, (req, res) => {
    const user = User.findUserById(req.userId);
    if (!user) {
        return res.status(401).json({ status: 401, message: 'Not authenticated' });
    }
    return res.json({ id: user.id, email: user.email, username: user.username });
});

module.exports = router;
