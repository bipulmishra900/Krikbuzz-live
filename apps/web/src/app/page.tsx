'use client';

import { useEffect, useState } from 'react';

type MatchState = {
  matchId: string;
  title: string;
  teamA: { name: string; runs: number; wickets: number; overs: number };
  teamB: { name: string; target: number | null; status: string };
  lastBall: string;
  recentBalls: string[];
  updatedAt: string;
};

export default function HomePage() {
  const [health, setHealth] = useState<string>('checking...');
  const [wsStatus, setWsStatus] = useState<string>('connecting...');
  const [score, setScore] = useState<MatchState | null>(null);

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://krikbuzz-live-v7eu.onrender.com';
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'wss://krikbuzz-live-v7eu.onrender.com/ws';

    fetch(`${apiUrl}/api/health`)
      .then((r) => r.json())
      .then((d) => setHealth(d.status || 'ok'))
      .catch(() => setHealth('offline'));

    fetch(`${apiUrl}/api/score`)
      .then((r) => r.json())
      .then((d) => setScore(d))
      .catch(() => {});

    const ws = new WebSocket(`${wsUrl}?matchId=ind-vs-aus&since=0`);
    ws.onopen = () => setWsStatus('connected');
    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        if (msg.type === 'score_update' && msg.data) {
          setScore(msg.data);
        }
      } catch {}
    };
    ws.onerror = () => setWsStatus('error');
    ws.onclose = () => setWsStatus('closed');

    return () => ws.close();
  }, []);

  const ballColor = (b: string) => {
    if (b === 'W') return 'bg-red-600 text-white';
    if (b === '6') return 'bg-purple-600 text-white';
    if (b === '4') return 'bg-emerald-600 text-white';
    return 'bg-slate-700 text-slate-100';
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10 font-sans">
      <div className="max-w-3xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-3xl font-bold tracking-tight">Krikbuzz Live</h1>
          <div className="flex gap-2 text-xs">
            <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700">
              API: <strong className={health === 'ok' ? 'text-emerald-400' : 'text-amber-400'}>{health}</strong>
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700">
              WS: <strong className={wsStatus === 'connected' ? 'text-emerald-400' : 'text-amber-400'}>{wsStatus}</strong>
            </span>
          </div>
        </header>

        <section className="rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-xl space-y-5">
          {score ? (
            <>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-sm font-medium text-slate-300">{score.title}</span>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-red-400">
                  <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                  LIVE
                </span>
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <p className="text-slate-400 text-sm">{score.teamA.name}</p>
                  <p className="text-5xl font-extrabold tabular-nums">
                    {score.teamA.runs}/{score.teamA.wickets}
                  </p>
                  <p className="text-slate-400 text-sm mt-1">
                    Overs: <span className="text-slate-200 font-medium">{score.teamA.overs.toFixed(1)}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-slate-400 text-sm">{score.teamB.name}</p>
                  <p className="text-slate-300 text-sm mt-1">{score.teamB.status}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 space-y-3">
                <p className="text-sm text-slate-200">
                  <span className="text-slate-400 mr-2">Last ball:</span>
                  {score.lastBall}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 mr-1">Recent:</span>
                  {score.recentBalls.map((b, i) => (
                    <span
                      key={i}
                      className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${ballColor(b)}`}
                    >
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <p className="text-slate-400 text-sm">Loading live scorecard...</p>
          )}
        </section>
      </div>
    </main>
  );
}
