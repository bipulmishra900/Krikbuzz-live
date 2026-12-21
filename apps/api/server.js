const express = require('express');
const cors = require('cors');
const http = require('http');
const { WebSocketServer } = require('ws');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws, req) => {
  const url = new URL(req.url, 'http://localhost');
  const matchId = url.searchParams.get('matchId') || 'demo';
  const since = Number(url.searchParams.get('since') || 0);
  ws.send(JSON.stringify({ type: 'hello', matchId, since }));
});

const port = process.env.PORT || 4000;
server.listen(port, () => console.log('API listening on ' + port));