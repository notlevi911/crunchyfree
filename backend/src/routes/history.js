const express = require('express');
const WatchProgress = require('../models/WatchProgress');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.get('/', (req, res, next) => {
    try {
        const items = WatchProgress.getHistory(req.userId);
        return res.json({ data: items });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
