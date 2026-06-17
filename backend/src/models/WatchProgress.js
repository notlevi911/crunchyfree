const db = require('../db');

function toPublic(row) {
    if (!row) return null;
    return {
        _id: row.id,
        animeSession: row.anime_session,
        animeTitle: row.anime_title,
        animeImage: row.anime_image,
        episodeImage: row.episode_image,
        episodeSession: row.episode_session,
        episodeNumber: row.episode_number,
        progressSeconds: row.progress_seconds,
        durationSeconds: row.duration_seconds,
        completed: !!row.completed,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}

function upsertProgress({
    userId, animeSession, animeTitle, animeImage,
    episodeSession, episodeNumber, episodeImage, progressSeconds, durationSeconds, completed,
}) {
    db.prepare(`
        INSERT INTO watch_progress
            (user_id, anime_session, anime_title, anime_image, episode_session, episode_number, episode_image, progress_seconds, duration_seconds, completed, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
        ON CONFLICT(user_id, anime_session, episode_session) DO UPDATE SET
            anime_title = excluded.anime_title,
            anime_image = excluded.anime_image,
            episode_number = excluded.episode_number,
            episode_image = excluded.episode_image,
            progress_seconds = excluded.progress_seconds,
            duration_seconds = excluded.duration_seconds,
            completed = excluded.completed,
            updated_at = datetime('now')
    `).run(
        userId, animeSession, animeTitle ?? null, animeImage ?? null,
        episodeSession, episodeNumber ?? null, episodeImage ?? null, progressSeconds, durationSeconds, completed ? 1 : 0
    );

    const row = db.prepare(
        'SELECT * FROM watch_progress WHERE user_id = ? AND anime_session = ? AND episode_session = ?'
    ).get(userId, animeSession, episodeSession);

    return toPublic(row);
}

function getAnimeProgress(userId, animeSession) {
    const rows = db.prepare(
        'SELECT * FROM watch_progress WHERE user_id = ? AND anime_session = ? ORDER BY updated_at DESC'
    ).all(userId, animeSession);
    return rows.map(toPublic);
}

function getContinueWatching(userId) {
    const rows = db.prepare(`
        SELECT * FROM watch_progress
        WHERE id IN (
            SELECT MAX(id) FROM watch_progress
            WHERE user_id = ? AND completed = 0 AND duration_seconds > 0
            GROUP BY anime_session
        )
        ORDER BY updated_at DESC
        LIMIT 20
    `).all(userId);
    return rows.map(toPublic);
}

function getHistory(userId) {
    const rows = db.prepare(
        'SELECT * FROM watch_progress WHERE user_id = ? ORDER BY updated_at DESC'
    ).all(userId);

    const grouped = new Map();
    for (const row of rows) {
        if (!grouped.has(row.anime_session)) {
            grouped.set(row.anime_session, {
                animeSession: row.anime_session,
                animeTitle: row.anime_title,
                animeImage: row.anime_image,
                lastWatchedAt: row.updated_at,
                episodesWatched: 0,
                episodes: [],
            });
        }
        const group = grouped.get(row.anime_session);
        if (row.completed) group.episodesWatched += 1;
        group.episodes.push({
            episodeSession: row.episode_session,
            episodeNumber: row.episode_number,
            progressSeconds: row.progress_seconds,
            durationSeconds: row.duration_seconds,
            completed: !!row.completed,
            updatedAt: row.updated_at,
        });
    }
    return Array.from(grouped.values());
}

module.exports = { upsertProgress, getAnimeProgress, getContinueWatching, getHistory };
