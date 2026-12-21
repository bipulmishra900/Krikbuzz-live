# Krikbuzz Live

Real-time cricket match centre with Next.js web client (apps/web), API and WebSocket hub (apps/api), demo ball simulator, and AI commentary.

## Setup
1. Copy .env.example to .env and fill placeholders (no real secrets in repo).
2. Install dependencies and start apps/api and apps/web.

## Test Logins and Roles
- fan: standard user role (predictions, chat, ask)
- admin: elevated role (demo ball simulation)

## Feature Status
- Health: GET /api/health
- Live feed and replay: GET /api/matches/:id/balls?since=seq and WS /ws
- Predictions, leaderboard, moderated chat, ask, simulator

## AI Usage Log
- Used AI assistance for architecture drafting, README structure, and CLI workflow.
