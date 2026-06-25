const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const QRCode = require('qrcode');
const cors = require('cors');
const os = require('os');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const clients = new Map();
let messageHistory = [];
const MAX_HISTORY = 100;

// Get ALL non-internal IPv4 addresses (show all so user can pick right one)
function getAllIPs() {
  const ips = [];
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        ips.push({ name, address: iface.address });
      }
    }
  }
  return ips;
}

function broadcast(data, excludeWs = null) {
  const msg = JSON.stringify(data);
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN && client !== excludeWs) {
      client.send(msg);
    }
  });
}

function broadcastAll(data) {
  const msg = JSON.stringify(data);
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) client.send(msg);
  });
}

function getUserList() {
  return Array.from(clients.values()).map(c => ({
    id: c.id, name: c.name, avatar: c.avatar, joinedAt: c.joinedAt
  }));
}

function generateId() {
  return Math.random().toString(36).slice(2, 9);
}

wss.on('connection', (ws, req) => {
  const clientId = generateId();
  clients.set(ws, { id: clientId, name: null, avatar: null, joinedAt: Date.now() });

  ws.send(JSON.stringify({ type: 'welcome', clientId, history: messageHistory }));

  ws.on('message', (raw) => {
    let data;
    try { data = JSON.parse(raw); } catch { return; }
    const client = clients.get(ws);

    if (data.type === 'join') {
      client.name = (data.name || 'Anonymous').slice(0, 20);
      client.avatar = data.avatar || '🧑';
      clients.set(ws, client);
      const joinMsg = { type: 'system', text: `${client.name} joined`, timestamp: Date.now() };
      messageHistory.push(joinMsg);
      if (messageHistory.length > MAX_HISTORY) messageHistory.shift();
      broadcastAll({ type: 'user_list', users: getUserList() });
      broadcastAll(joinMsg);
      return;
    }

    if (data.type === 'message') {
      if (!client.name) return;
      const text = (data.text || '').slice(0, 500).trim();
      if (!text) return;
      const msg = {
        type: 'message', id: generateId(),
        senderId: client.id, senderName: client.name,
        senderAvatar: client.avatar, text, timestamp: Date.now()
      };
      messageHistory.push(msg);
      if (messageHistory.length > MAX_HISTORY) messageHistory.shift();
      broadcastAll(msg);
      return;
    }

    if (data.type === 'typing') {
      broadcast({ type: 'typing', senderId: client.id, senderName: client.name, isTyping: data.isTyping }, ws);
    }
  });

  ws.on('close', () => {
    const client = clients.get(ws);
    if (client && client.name) {
      const leaveMsg = { type: 'system', text: `${client.name} left`, timestamp: Date.now() };
      messageHistory.push(leaveMsg);
      if (messageHistory.length > MAX_HISTORY) messageHistory.shift();
      clients.delete(ws);
      broadcastAll({ type: 'user_list', users: getUserList() });
      broadcastAll(leaveMsg);
    } else {
      clients.delete(ws);
    }
  });
});

const PORT = process.env.PORT || 3747;

// QR endpoint — generates QR for a specific IP passed as query param
app.get('/qr', async (req, res) => {
  const ip = req.query.ip || req.hostname;
  const url = `http://${ip}:${PORT}`;
  try {
    const qr = await QRCode.toDataURL(url, {
      width: 300, margin: 2,
      color: { dark: '#00ff88', light: '#0a0a0a' }
    });
    res.json({ qr, url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/status', (req, res) => {
  res.json({ online: true, users: getUserList().length, ips: getAllIPs(), port: PORT });
});

// Serve the client — inject the server's IP list into the page
app.get('/', (req, res) => {
  const clientPath = path.join(__dirname, '../client/dist/index.html');
  res.sendFile(clientPath);
});

app.use(express.static(path.join(__dirname, '../client/dist')));

server.listen(PORT, '0.0.0.0', () => {
  const ips = getAllIPs();

  console.log('\n╔══════════════════════════════════════════════╗');
  console.log('║         🛡️  SHIELD LAN CHAT — RUNNING         ║');
  console.log('╠══════════════════════════════════════════════╣');
  console.log(`║  Port: ${PORT}                                   ║`);
  console.log('║                                              ║');
  console.log('║  Share one of these URLs with other devices: ║');
  ips.forEach(({ name, address }) => {
    const url = `http://${address}:${PORT}`;
    console.log(`║  [${name}]`);
    console.log(`║    ${url}`);
  });
  if (ips.length === 0) {
    console.log('║  ⚠️  No network interfaces found!');
    console.log('║  Make sure your laptop is connected to hotspot');
  }
  console.log('║                                              ║');
  console.log('║  If phones can\'t connect:                   ║');
  console.log('║  Run: sudo ufw allow 3747                   ║');
  console.log('╚══════════════════════════════════════════════╝\n');
});
