require('dotenv').config();

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

require('./db');
const authRoutes = require('./routes/auth');
const progressRoutes = require('./routes/progress');
const historyRoutes = require('./routes/history');
const { errorHandler } = require('./middleware/errorHandler');

if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET environment variable is required.');
    process.exit(1);
}

const app = express();

// Reflects whatever Origin sent the request (rather than a fixed origin or
// '*') so cookie-based auth keeps working no matter which device/host the
// frontend is served from - set ALLOWED_ORIGINS (comma-separated) to lock
// this down to specific origins instead.
app.use(cors({
    origin: (origin, callback) => {
        const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean);
        if (allowed.length === 0 || !origin || allowed.includes(origin)) {
            return callback(null, true);
        }
        callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/history', historyRoutes);

app.get('/health', (req, res) => res.json({ ok: true }));

app.use((req, res) => {
    res.status(404).json({ status: 404, message: 'Route not found' });
});

app.use(errorHandler);

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`anime-tracker backend running on http://localhost:${PORT}`));
