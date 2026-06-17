const http = require('http');
const httpProxy = require('http-proxy');

// Single entry point so the whole app (frontend + both APIs) is reachable
// through one origin/port - this is what lets the frontend use relative
// fetch paths (/api/...) instead of hardcoded localhost URLs, which is the
// only way it can work for anyone other than the machine it's running on
// (e.g. through a Cloudflare quick tunnel, where the public hostname changes
// every time you restart it).
const ANIMEPAHE_API = process.env.ANIMEPAHE_API_TARGET || 'http://localhost:3000';
const BACKEND = process.env.BACKEND_TARGET || 'http://localhost:4000';
const FRONTEND = process.env.FRONTEND_TARGET || 'http://localhost:3001';
const PORT = process.env.PORT || 8080;

const proxy = httpProxy.createProxyServer({ changeOrigin: true });

// anime-tracker's backend only ever mounts these three prefixes under /api -
// everything else under /api belongs to the animepahe scraper API.
function targetFor(url) {
    if (url.startsWith('/api/auth') || url.startsWith('/api/progress') || url.startsWith('/api/history')) {
        return BACKEND;
    }
    if (url.startsWith('/api/')) {
        return ANIMEPAHE_API;
    }
    return FRONTEND;
}

const server = http.createServer((req, res) => {
    proxy.web(req, res, { target: targetFor(req.url) }, (err) => {
        console.error('[reverse-proxy] error:', err.message);
        if (!res.headersSent) res.writeHead(502);
        res.end('Bad gateway');
    });
});

// Next.js uses a websocket for HMR in dev mode - harmless to forward in prod too.
server.on('upgrade', (req, socket, head) => {
    proxy.ws(req, socket, head, { target: FRONTEND });
});

server.listen(PORT, () => console.log(`[reverse-proxy] listening on http://localhost:${PORT}`));
