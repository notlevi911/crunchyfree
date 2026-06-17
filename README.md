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

1. Install Node.js, Google Chrome (for the cookie refresher), Xvfb (virtual display), and `cloudflared`.
2. `npm install` in each of the four folders.
3. `chmod +x start.sh` (the executable bit doesn't survive a Windows→GitHub→Linux round trip).
4. Run `./start.sh` from the repo root. It creates each `.env` from `.env.example` if missing (generating a random `JWT_SECRET` for the backend, and pointing the frontend at relative `/api` paths so it keeps working no matter what hostname the tunnel hands out), builds the frontend if needed, starts all four services, then runs a Cloudflare quick tunnel in the foreground - your public URL prints to the terminal. Ctrl+C stops everything.

If you need a non-default value (e.g. a custom `BASE_URL` in `animepahe-api/.env`), edit the `.env` files after the first run and restart `./start.sh`.
