#!/usr/bin/env bash
# Starts animepahe-api, backend, frontend, and reverse-proxy, then runs the
# Cloudflare quick tunnel in the foreground. Ctrl+C (or just closing the
# terminal) stops everything - the tunnel is the last thing to start and the
# first thing you'll interrupt, which triggers the cleanup trap below.
set -e
cd "$(dirname "${BASH_SOURCE[0]}")"

LOG_DIR="$(pwd)/logs"
mkdir -p "$LOG_DIR"

PIDS=()

cleanup() {
    echo
    echo "Stopping services..."
    for pid in "${PIDS[@]}"; do
        kill "$pid" 2>/dev/null || true
    done
    # Belt-and-suspenders: xvfb-run doesn't always forward signals cleanly to
    # the node process it wraps, so make sure nothing's left listening.
    pkill -f "node app.js" 2>/dev/null || true
    pkill -f "node src/index.js" 2>/dev/null || true
    pkill -f "node index.js" 2>/dev/null || true
    pkill -f "next-server" 2>/dev/null || true
    pkill -f "next start" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

require_env() {
    if [ ! -f "$1" ]; then
        echo "Missing $1 - copy it from the matching .env.example in that folder and fill it in first."
        exit 1
    fi
}

require_env animepahe-api/.env
require_env backend/.env
require_env frontend/.env.local

if ! command -v cloudflared >/dev/null 2>&1; then
    echo "cloudflared is not installed. Install it first: sudo pacman -S cloudflared"
    exit 1
fi

if [ ! -d frontend/.next ]; then
    echo "No production build found for the frontend - building it now (next start needs this)..."
    (cd frontend && npm run build)
fi

echo "Starting animepahe-api on :3000..."
if [ -z "$DISPLAY" ]; then
    if ! command -v xvfb-run >/dev/null 2>&1; then
        echo "No DISPLAY and xvfb-run is not installed - the cookie refresher needs one or the other. Install it: sudo pacman -S xorg-server-xvfb"
        exit 1
    fi
    (cd animepahe-api && exec xvfb-run -a node app.js) > "$LOG_DIR/animepahe-api.log" 2>&1 &
else
    (cd animepahe-api && exec node app.js) > "$LOG_DIR/animepahe-api.log" 2>&1 &
fi
PIDS+=($!)

echo "Starting backend on :4000..."
(cd backend && exec node src/index.js) > "$LOG_DIR/backend.log" 2>&1 &
PIDS+=($!)

echo "Starting frontend on :3001..."
(cd frontend && exec ./node_modules/.bin/next start) > "$LOG_DIR/frontend.log" 2>&1 &
PIDS+=($!)

echo "Starting reverse-proxy on :8080..."
(cd reverse-proxy && exec node index.js) > "$LOG_DIR/reverse-proxy.log" 2>&1 &
PIDS+=($!)

sleep 3

for i in "${!PIDS[@]}"; do
    if ! kill -0 "${PIDS[$i]}" 2>/dev/null; then
        echo "A service died immediately - check logs/ for details (animepahe-api/backend/frontend/reverse-proxy):"
        tail -n 20 "$LOG_DIR"/*.log
        exit 1
    fi
done

echo "All services up. Logs are in $LOG_DIR/"
echo "Starting Cloudflare quick tunnel - your public URL will appear below (Ctrl+C to stop everything):"
echo
cloudflared tunnel --url http://localhost:8080
