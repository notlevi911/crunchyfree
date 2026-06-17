const express = require('express');
const WatchProgress = require('../models/WatchProgress');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// Upsert progress for one episode
router.post('/', (req, res, next) => {
    try {
        const {
            animeSession, animeTitle, animeImage,
            episodeSession, episodeNumber, episodeImage,
            progressSeconds, durationSeconds,
        } = req.body;

        if (!animeSession || !episodeSession) {
            return res.status(400).json({ status: 400, message: 'animeSession and episodeSession are required' });
        }

        const duration = Number(durationSeconds) || 0;
        const progress = Number(progressSeconds) || 0;
        const completed = duration > 0 && progress / duration > 0.9;

        const doc = WatchProgress.upsertProgress({
            userId: req.userId,
            animeSession, animeTitle, animeImage,
            episodeSession, episodeNumber, episodeImage,
            progressSeconds: progress,
            durationSeconds: duration,
            completed,
        });

        return res.json(doc);
    } catch (error) {
        next(error);
    }
});

// Per-anime episode progress (for "watched" badges on the episode list)
router.get('/:animeSession', (req, res, next) => {
    try {
        const entries = WatchProgress.getAnimeProgress(req.userId, req.params.animeSession);
        return res.json({ data: entries });
    } catch (error) {
        next(error);
    }
});

// "Continue watching" - most recent unfinished episode per anime
router.get('/', (req, res, next) => {
    try {
        const items = WatchProgress.getContinueWatching(req.userId);
        return res.json({ data: items });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
