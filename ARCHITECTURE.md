# Krikbuzz Live - Architecture

## Overview
Real-time cricket match centre with Next.js web client, API and WebSocket server, demo ball simulator, persistent DB, and grounded AI.

## System Diagram
Fan/Admin (apps/web) --> API + WS Hub (apps/api) --> DB + LLM

## Data Model
- Users: id, name, email, passwordHash, role (fan|admin)
- Matches: id (demo), title, status, innings, currentOver, score, wickets, legalBalls
- Balls: id, matchId, seq, innings, over, ballInOver, isLegal, runs, isWicket, commentary
- Predictions: id, matchId, userId, innings, over, bucket, lockedAt, pointsAwarded
- Leaderboard: matchId, userId, points
- ChatMessages: id, matchId, userId, text, moderationStatus

## Contracts and Trade-offs
- Health: GET /api/health
- Auth: POST /api/auth/signup, POST /api/auth/login
- Feed and Replay: GET /api/matches/:id/balls?since=seq, WS /ws?matchId=id&since=seq
- Predictions, Leaderboard, Chat (5/10s, HTTP 422 mod), Ask, Admin Simulate
- Trade-offs: monotonic seq for reconnect replay, async AI commentary, 100k fans bottlenecks (WS memory, DB writes, LLM rate limits).
