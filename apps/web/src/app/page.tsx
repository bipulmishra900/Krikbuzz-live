'use client';

import { useEffect, useState } from 'react';

export default function HomePage() {
  const [health, setHealth] = useState<string>('checking...');
  const [wsStatus, setWsStatus] = useState<string>('connecting...');
  const [lastMsg, setLastMsg] = useState<string>('none');

  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://krikbuzz-live-v7eu.onrender.com';
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'wss://krikbuzz-live-v7eu.onrender.com/ws';

    fetch(`${apiUrl}/api/health`)
      .then((r) => r.json())
      .then((d) => setHealth(d.status || 'ok'))
      .catch(() => setHealth('offline'));

    const ws = new WebSocket(`${wsUrl}?matchId=demo&since=0`);
    ws.onopen = () => setWsStatus('connected');
    ws.onmessage = (e) => setLastMsg(e.data);
    ws.onerror = () => setWsStatus('error');
    ws.onclose = () => setWsStatus('closed');

    return () => ws.close();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-8 font-sans">
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Krikbuzz Live</h1>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <div className="text-xs uppercase text-slate-400">API Health</div>
            <div className="text-xl font-semibold mt-1">{health}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <div className="text-xs uppercase text-slate-400">WebSocket</div>
            <div className="text-xl font-semibold mt-1">{wsStatus}</div>
          </div>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <div className="text-xs uppercase text-slate-400">Last WS Message</div>
          <pre className="text-sm mt-2 text-emerald-400 overflow-x-auto">{lastMsg}</pre>
        </div>
      </div>
    </main>
  );
}
