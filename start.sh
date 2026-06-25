#!/bin/bash
echo ""
echo " ╔══════════════════════════════════════╗"
echo " ║      🛡️  SHIELD LAN CHAT             ║"
echo " ╚══════════════════════════════════════╝"
echo ""

cd "$(dirname "$0")/server"

if ! command -v node &> /dev/null; then
    echo " ❌ Node.js not found. Install: sudo apt install nodejs npm"
    exit 1
fi

if [ ! -d "node_modules" ]; then
    echo " Installing dependencies..."
    npm install
fi

# Open firewall port automatically
echo " Opening firewall port 3747..."
sudo ufw allow 3747/tcp 2>/dev/null && echo " ✅ Firewall port opened" || echo " ⚠️  Could not auto-open firewall. Run manually: sudo ufw allow 3747"

echo ""
echo " Starting server..."
echo ""
node server.js
