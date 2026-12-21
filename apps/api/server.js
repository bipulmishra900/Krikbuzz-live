const express = require('express');
const cors = require('cors');
const http = require('http');
const { WebSocketServer } = require('ws');

const app = express();
app.use(cors());
app.use(express.json());

let matchState = {
  matchId: 'ind-vs-aus',
  title: 'IND vs AUS - Live T20',
  teamA: { name: 'IND', runs: 142, wickets: 3, overs: 15.2 },
  teamB: { name: 'AUS', target: null, status: 'Yet to bat' },
  lastBall: '4 runs - Cover drive through the gap!',
  recentBalls: ['1', '0', '6', 'W', '2', '4'],
  updatedAt: new Date().toISOString(),
};

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.get('/api/score', (req, res) => res.json(matchState));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

function broadcast(data) {
  const payload = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === 1) client.send(payload);
  });
}

const outcomes = [
  { runs: 0, wicket: 0, label: '0', text: 'Dot ball - good length delivery.' },
  { runs: 1, wicket: 0, label: '1', text: 'Single taken towards mid-on.' },
  { runs: 2, wicket: 0, label: '2', text: 'Two runs pushed into the deep.' },
  { runs: 4, wicket: 0, label: '4', text: 'FOUR! Cracked past point!' },
  { runs: 6, wicket: 0, label: '6', text: 'SIX! Massive hit over long-on!' },
  { runs: 0, wicket: 1, label: 'W', text: 'WICKET! Clean bowled!' },
];

function advanceOver(overs) {
  const whole = Math.floor(overs);
  const balls = Math.round((overs - whole) * 10);
  if (balls >= 5) return Number((whole + 1).toFixed(1));
  return Number((whole + (balls + 1) / 10).toFixed(1));
}

setInterval(() => {
  if (matchState.teamA.wickets >= 10 || matchState.teamA.overs >= 20) {
    matchState.teamA = { name: 'IND', runs: 0, wickets: 0, overs: 0.0 };
    matchState.recentBalls = [];
  }

  const pick = outcomes[Math.floor(Math.random() * outcomes.length)];
  matchState.teamA.runs += pick.runs;
  matchState.teamA.wickets += pick.wicket;
  matchState.teamA.overs = advanceOver(matchState.teamA.overs);
  matchState.lastBall = pick.text;
  matchState.recentBalls = [...matchState.recentBalls.slice(-5), pick.label];
  matchState.updatedAt = new Date().toISOString();

  broadcast({ type: 'score_update', data: matchState });
}, 3000);

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, 'http://localhost');
  const matchId = url.searchParams.get('matchId') || 'ind-vs-aus';
  const since = Number(url.searchParams.get('since')) || 0;
  ws.send(JSON.stringify({ type: 'hello', matchId, since }));
  ws.send(JSON.stringify({ type: 'score_update', data: matchState }));
});

const port = process.env.PORT || 4000;
server.listen(port, () => {
  console.log(`API & WS server running on port ${port}`);
});
