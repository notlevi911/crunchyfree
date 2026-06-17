// AnimePahe durations come back as "00:24:30" (hh:mm:ss) - render as "24m" / "1h 24m".
export function formatDuration(duration) {
    if (!duration) return null;
    const parts = duration.split(':').map(Number);
    if (parts.some(Number.isNaN)) return null;
    const [h, m] = parts.length === 3 ? parts : [0, ...parts];
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
}

export function progressPercent(progressSeconds, durationSeconds) {
    if (!durationSeconds) return 0;
    return Math.min(100, Math.round((progressSeconds / durationSeconds) * 100));
}
