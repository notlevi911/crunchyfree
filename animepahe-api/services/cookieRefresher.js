const { chromium } = require('patchright');
const fs = require('fs').promises;
const path = require('path');

const COOKIES_PATH = path.join('/tmp', 'cookies.json');
const TARGET_URL = process.env.BASE_URL || 'https://animepahe.pw';

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

// Quadratic-bezier mouse path with randomized per-step delay - a straight-line
// jump to the Turnstile checkbox reads as a bot to Cloudflare's behavioral checks.
async function humanMove(page, fromX, fromY, toX, toY) {
    const steps = 25 + Math.floor(Math.random() * 15);
    const cp1x = fromX + (toX - fromX) * 0.3 + (Math.random() * 60 - 30);
    const cp1y = fromY + (toY - fromY) * 0.3 + (Math.random() * 60 - 30);
    const cp2x = fromX + (toX - fromX) * 0.7 + (Math.random() * 60 - 30);
    const cp2y = fromY + (toY - fromY) * 0.7 + (Math.random() * 60 - 30);

    for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const x = (1 - t) ** 3 * fromX + 3 * (1 - t) ** 2 * t * cp1x + 3 * (1 - t) * t ** 2 * cp2x + t ** 3 * toX;
        const y = (1 - t) ** 3 * fromY + 3 * (1 - t) ** 2 * t * cp1y + 3 * (1 - t) * t ** 2 * cp2y + t ** 3 * toY;
        await page.mouse.move(x, y);
        await sleep(5 + Math.random() * 15);
    }
}

// Headless Chrome still gets served the Cloudflare challenge page even through
// patchright's CDP-leak patches, so this must run with a real (visible) window.
// We park the window off-screen so it doesn't steal focus on the user's desktop.
async function refreshCookies() {
    const browser = await chromium.launch({
        channel: 'chrome',
        headless: false,
        args: ['--window-position=-2400,0', '--window-size=1280,900'],
    });

    try {
        const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
        const page = await context.newPage();

        await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
        await sleep(2000 + Math.random() * 1500);

        for (const frame of page.frames()) {
            if (frame.url().includes('challenges.cloudflare.com')) {
                try {
                    const box = await frame.frameElement().then((el) => el.boundingBox());
                    if (box) {
                        const targetX = box.x + 30 + Math.random() * 10;
                        const targetY = box.y + box.height / 2 + (Math.random() * 6 - 3);
                        await humanMove(page, 100, 100, targetX, targetY);
                        await sleep(300 + Math.random() * 700);
                        await page.mouse.click(targetX, targetY);
                    }
                } catch {
                    // Iframe could vanish mid-click if the challenge auto-resolved; not fatal.
                }
            }
        }

        await sleep(8000);

        const cookies = await context.cookies();
        const hasClearance = cookies.some((c) => c.name === 'cf_clearance');
        if (!hasClearance) {
            throw new Error('cf_clearance cookie not obtained - challenge may not have resolved');
        }

        await fs.mkdir(path.dirname(COOKIES_PATH), { recursive: true });
        await fs.writeFile(
            COOKIES_PATH,
            JSON.stringify({ timestamp: Date.now(), cookies: cookies.map((c) => ({ name: c.name, value: c.value })) }, null, 2)
        );
        console.log(`[cookieRefresher] Refreshed ${cookies.length} cookies (${cookies.map((c) => c.name).join(', ')})`);
        return true;
    } finally {
        await browser.close();
    }
}

let refreshing = null;
function refreshCookiesOnce() {
    if (!refreshing) {
        refreshing = refreshCookies()
            .catch((err) => {
                console.error('[cookieRefresher] Refresh failed:', err.message);
                return false;
            })
            .finally(() => {
                refreshing = null;
            });
    }
    return refreshing;
}

function startAutoRefresh(intervalMs = 20 * 60 * 1000) {
    refreshCookiesOnce();
    setInterval(refreshCookiesOnce, intervalMs);
}

module.exports = { refreshCookies, refreshCookiesOnce, startAutoRefresh };
