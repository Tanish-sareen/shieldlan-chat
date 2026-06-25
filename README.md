# ⬡ SHIELD LAN Chat
### Zero Internet · Zero Third-Party · Pure Local Network Messaging

---

## What Is This?

SHIELD LAN Chat lets any devices on the **same Wi-Fi hotspot** message each other in real time — no internet connection needed, no cloud server, no accounts, no data ever leaving your local network.

**Use cases:**
- Messaging teammates at a venue/event with no internet
- Classroom chat without internet access
- Private LAN communication during field operations
- Offline gaming sessions with chat

---

## Requirements

- **Node.js** v16 or higher → [Download](https://nodejs.org)
- One device to act as the **host** (runs the server)
- All other devices connect via the same hotspot

---

## Quick Start

### Step 1 — Host Device (runs the server)

**Windows:**
```
Double-click START_WINDOWS.bat
```

**Linux / Mac / Termux (Android):**
```bash
chmod +x start.sh
./start.sh
```

**Manually:**
```bash
cd server
npm install
node server.js
```

### Step 2 — Connect Other Devices

Once the server starts, you'll see output like:
```
║  Network: http://192.168.x.x:3747  ║
```

On any other device connected to the **same hotspot**:
- Open a browser
- Go to the Network URL shown above
- OR scan the QR code shown inside the app

---

## How It Works

```
┌─────────────────────────────────────────┐
│           YOUR HOTSPOT NETWORK          │
│                                         │
│  📱 Phone A ──┐                         │
│  💻 Laptop  ──┼──► 🖥️ HOST SERVER ◄──── │
│  📱 Phone B ──┘   (Node.js + WS)        │
│                                         │
│  All traffic stays inside this bubble   │
└─────────────────────────────────────────┘
```

- Host device runs a **Node.js WebSocket server** on port 3747
- The server also serves the **chat web app** (HTML/JS)
- All messages route through the host device only
- No DNS, no cloud, no logging beyond session memory

---

## Features

- ✅ Real-time messaging via WebSocket
- ✅ Typing indicators
- ✅ Online user list with avatars
- ✅ QR code for quick device joining
- ✅ Message history (last 100 messages for new joiners)
- ✅ System join/leave notifications
- ✅ Dark cyberpunk UI — works on mobile browsers
- ✅ Zero internet dependency

---

## Port & Firewall

Default port: **3747**

If other devices can't connect:
- Allow port 3747 in your firewall/antivirus
- Windows: `netsh advfirewall firewall add rule name="SHIELD Chat" dir=in action=allow protocol=TCP localport=3747`
- Linux: `sudo ufw allow 3747`

---

## File Structure

```
lan-chat/
├── server/
│   ├── server.js        ← WebSocket + HTTP server
│   └── package.json
├── client/
│   ├── index.html       ← Full chat UI (source)
│   └── dist/
│       └── index.html   ← Served by the server
├── START_WINDOWS.bat    ← Windows launcher
├── start.sh             ← Linux/Mac launcher
└── README.md
```

---

## Running on Android (Termux)

```bash
pkg install nodejs
cd lan-chat
chmod +x start.sh
./start.sh
```

Then share the IP with devices on the same hotspot.

---

Built by Tanish · SHIELD Security Suite
