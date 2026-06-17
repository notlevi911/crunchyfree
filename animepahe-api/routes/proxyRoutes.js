const express = require('express');
const cloudscraper = require('cloudscraper');
const Config = require('../utils/config');

const router = express.Router();

// Some CDN hosts (owocdn/uwucdn) sit behind their own Cloudflare check and can
// issue a session cookie once solved - remember it per-hostname so later
// segment/key requests in the same playback session ride on it too.
const cdnCookieJar = new Map();

function refererFor(url) {
    if (url.hostname.includes('animepahe')) {
        return Config.baseUrl.endsWith('/') ? Config.baseUrl : `${Config.baseUrl}/`;
    }
    return 'https://kwik.cx/';
}

function buildHeaders(url, req, extra = {}) {
    const referer = refererFor(url);
    const headers = {
        'User-Agent': Config.userAgent,
        'Accept': '*/*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Connection': 'keep-alive',
        'Referer': referer,
    };

    try {
        headers['Origin'] = new URL(referer).origin;
    } catch {
        // referer wasn't a full URL - skip Origin
    }

    if (url.hostname.includes('owocdn') || url.hostname.includes('uwucdn')) {
        headers['Sec-Fetch-Dest'] = 'iframe';
        headers['Sec-Fetch-Mode'] = 'navigate';
        headers['Sec-Fetch-Site'] = 'cross-site';
    } else {
        headers['Sec-Fetch-Dest'] = 'empty';
        headers['Sec-Fetch-Mode'] = 'cors';
        headers['Sec-Fetch-Site'] = 'cross-site';
    }

    if (req?.headers?.range) {
        headers['Range'] = req.headers.range;
    }

    const cookieParts = [Config.cookies, cdnCookieJar.get(url.hostname)].filter(Boolean);
    if (cookieParts.length) {
        headers['Cookie'] = cookieParts.join('; ');
    }

    return { ...headers, ...extra };
}

function rememberCdnCookies(hostname, upstreamHeaders) {
    const setCookie = upstreamHeaders['set-cookie'];
    if (!setCookie) return;

    const list = Array.isArray(setCookie) ? setCookie : [setCookie];
    const current = cdnCookieJar.get(hostname) || '';
    const merged = [...new Set([
        ...current.split('; ').filter(Boolean),
        ...list.map((c) => c.split(';')[0]),
    ])].join('; ');

    cdnCookieJar.set(hostname, merged);
}

// cloudscraper buffers the full response (it has to, in order to detect and
// solve Cloudflare's JS challenge before handing back real content), so
// there's no true streaming here - acceptable for segment-sized payloads.
function fetch(url, headers, encoding) {
    return cloudscraper({
        method: 'GET',
        uri: url.href,
        headers,
        encoding,
        resolveWithFullResponse: true,
        simple: false,
        timeout: 25000,
    });
}

router.get('/proxy/image', async (req, res) => {
    const { url: urlStr } = req.query;
    if (!urlStr) return res.status(400).json({ status: 400, message: 'url is required' });

    try {
        const url = new URL(urlStr);
        const response = await fetch(url, buildHeaders(url, req, { Referer: Config.baseUrl }), null);
        rememberCdnCookies(url.hostname, response.headers);

        if (response.statusCode >= 400) {
            throw new Error(`upstream status ${response.statusCode}`);
        }

        res.set('Content-Type', response.headers['content-type'] || 'image/webp');
        res.set('Cache-Control', 'public, max-age=86400');
        res.set('Access-Control-Allow-Origin', '*');
        res.send(response.body);
    } catch (error) {
        console.error('[proxy/image] FAILED:', urlStr, error.message);
        res.status(502).json({ status: 502, message: 'Failed to fetch image' });
    }
});

router.get('/proxy/m3u8', async (req, res) => {
    const { url: urlStr } = req.query;
    if (!urlStr) return res.status(400).json({ status: 400, message: 'url is required' });
    console.log('[proxy/m3u8] request:', urlStr);

    try {
        const url = new URL(urlStr);
        const response = await fetch(url, buildHeaders(url, req), 'utf8');
        rememberCdnCookies(url.hostname, response.headers);

        if (response.statusCode >= 400) {
            throw new Error(`upstream status ${response.statusCode}`);
        }
        console.log('[proxy/m3u8] upstream OK:', urlStr);

        const proxyUrl = (raw) => {
            const resolved = new URL(raw, url).toString();
            const proxyType = raw.endsWith('.m3u8') ? 'm3u8' : 'segment';
            return `/api/proxy/${proxyType}?url=${encodeURIComponent(resolved)}`;
        };

        const rewritten = response.body.split('\n').map((line) => {
            const trimmed = line.trim();
            if (!trimmed) return line;

            // Tag lines (#EXT-X-KEY, #EXT-X-MAP, ...) carry the URL inside a URI="..." attribute
            if (trimmed.startsWith('#')) {
                return line.replace(/URI="([^"]+)"/, (m, raw) => `URI="${proxyUrl(raw)}"`);
            }

            return proxyUrl(trimmed);
        }).join('\n');

        res.set('Content-Type', 'application/vnd.apple.mpegurl');
        res.set('Access-Control-Allow-Origin', '*');
        res.send(rewritten);
    } catch (error) {
        console.error('[proxy/m3u8] FAILED:', urlStr, error.message);
        res.status(502).json({ status: 502, message: 'Failed to fetch playlist' });
    }
});

router.get('/proxy/segment', async (req, res) => {
    const { url: urlStr } = req.query;
    if (!urlStr) return res.status(400).json({ status: 400, message: 'url is required' });
    console.log('[proxy/segment] request:', urlStr);

    try {
        const url = new URL(urlStr);
        const response = await fetch(url, buildHeaders(url, req), null);
        rememberCdnCookies(url.hostname, response.headers);

        if (response.statusCode >= 400) {
            throw new Error(`upstream status ${response.statusCode}`);
        }
        console.log('[proxy/segment] upstream OK:', urlStr, response.body.length, 'bytes');

        res.status(response.statusCode);
        res.set('Content-Type', response.headers['content-type'] || 'video/mp2t');
        if (response.headers['content-range']) res.set('Content-Range', response.headers['content-range']);
        if (response.headers['accept-ranges']) res.set('Accept-Ranges', response.headers['accept-ranges']);
        res.set('Access-Control-Allow-Origin', '*');
        res.send(response.body);
    } catch (error) {
        console.error('[proxy/segment] FAILED:', urlStr, error.message);
        res.status(502).json({ status: 502, message: 'Failed to fetch segment' });
    }
});

module.exports = router;
