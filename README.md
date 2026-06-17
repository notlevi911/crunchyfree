# CrunchyFree

Self-hosted anime browsing/streaming app with accounts and watch-progress tracking, built on top of an AnimePahe scraper API.

**Not affiliated with AnimePahe or Crunchyroll. For personal use only.**

## Structure

- `animepahe-api/` - scraper API for AnimePahe (search, anime info, episode lists, streaming sources, image/HLS proxy). Runs on port `3000`. Automatically keeps itself past Cloudflare's challenge via `services/cookieRefresher.js` (needs a real, visible Chrome window - see caveats below).
- `backend/` - accounts, JWT auth, and watch-progress/history API (Express + SQLite). Runs on port `4000`.
- `frontend/` - Next.js UI. Runs on port `3001`.
- `reverse-proxy/` - optional single entry point that fans requests out to the three services above by path, so the whole app can sit behind one origin/port (`8080`). Needed for any deployment where the frontend isn't reached as `localhost` (LAN, tunnels, etc).

## Local development (Windows/Mac/Linux with a desktop)

```bash
cd animepahe-api && npm install && npx patchright install chrome && npm start
cd backend && npm install && npm start
cd frontend && npm install && npm run dev
```

Copy each `.env.example` to `.env` (or `.env.local` for the frontend) first.

## Cookie auto-refresh caveat

`animepahe-api`'s cookie refresher launches a real (non-headless) Chrome window to solve Cloudflare's challenge - headless Chrome gets served the challenge page even with `patchright`'s anti-detection patches. This means it needs an actual display. On a desktop machine this just works. On a headless server, you need a virtual display (Xvfb) - see the home-server steps below.

## Running on a headless home server

See the deployment walkthrough this repo was set up for - in short:

1. Install Node.js and (for the cookie refresher) Google Chrome.
2. Install Xvfb for a virtual display.
3. Set the frontend's env to relative paths (`NEXT_PUBLIC_API_BASE=/api`, `NEXT_PUBLIC_BACKEND_BASE=/api`) and build it.
4. Run all four services (`animepahe-api`, `backend`, `frontend`, `reverse-proxy`).
5. Put `reverse-proxy` (port `8080`) behind a tunnel (e.g. `cloudflared tunnel --url http://localhost:8080`) or your router, depending on how you want to reach it.
