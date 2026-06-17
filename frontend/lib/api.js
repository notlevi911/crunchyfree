const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000/api';
const BACKEND_BASE = process.env.NEXT_PUBLIC_BACKEND_BASE || 'http://localhost:4000/api';

async function request(url, options = {}) {
    const res = await fetch(url, options);
    let body = null;
    try {
        body = await res.json();
    } catch {
        body = null;
    }

    if (!res.ok) {
        const message = body?.message || `Request failed with status ${res.status}`;
        const error = new Error(message);
        error.status = res.status;
        throw error;
    }

    return body;
}

// --- Content API (animepahe-api) ---

export function getAiring(page = 1) {
    return request(`${API_BASE}/airing?page=${page}`);
}

export function searchAnime(query, page = 1) {
    return request(`${API_BASE}/search?q=${encodeURIComponent(query)}&page=${page}`);
}

export function getAnimeInfo(session) {
    return request(`${API_BASE}/${session}`);
}

export function getAnimeReleases(session, sort = 'episode_asc', page = 1) {
    return request(`${API_BASE}/${session}/releases?sort=${sort}&page=${page}`);
}

export function getStreamingLinks(session, episodeId, downloads = false) {
    return request(`${API_BASE}/play/${session}?episodeId=${episodeId}&downloads=${downloads}`);
}

// animepahe's image CDN and the video CDN both block cross-origin browser
// requests (CORP / no CORS headers), so images and the HLS stream are routed
// through animepahe-api's own proxy endpoints, which fetch them server-side.
export function proxyImage(url) {
    return url ? `${API_BASE}/proxy/image?url=${encodeURIComponent(url)}` : null;
}

export function proxyM3u8(url) {
    return url ? `${API_BASE}/proxy/m3u8?url=${encodeURIComponent(url)}` : null;
}

// --- Backend API (auth / progress) ---

function backendRequest(path, options = {}) {
    return request(`${BACKEND_BASE}${path}`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        ...options,
    });
}

export function register(data) {
    return backendRequest('/auth/register', { method: 'POST', body: JSON.stringify(data) });
}

export function login(data) {
    return backendRequest('/auth/login', { method: 'POST', body: JSON.stringify(data) });
}

export function logout() {
    return backendRequest('/auth/logout', { method: 'POST' });
}

export function getMe() {
    return backendRequest('/auth/me');
}

export function postProgress(data) {
    return backendRequest('/progress', { method: 'POST', body: JSON.stringify(data) });
}

export function getContinueWatching() {
    return backendRequest('/progress');
}

export function getAnimeProgress(animeSession) {
    return backendRequest(`/progress/${animeSession}`);
}

export function getHistory() {
    return backendRequest('/history');
}
