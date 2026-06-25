#!/bin/bash
echo ""
echo " 🔍 SHIELD LAN Chat — Network Diagnostics"
echo " ─────────────────────────────────────────"
echo ""

echo " Your network interfaces:"
ip addr show | grep -E "inet |^[0-9]" | grep -v "::1" | grep "inet " | awk '{print "   " $2 " on " $NF}'

echo ""
echo " Hotspot IP (usually your phone assigns you one like 192.168.43.x):"
ip route | grep default | awk '{print "   Gateway: " $3 "  →  Use the IP on that subnet"}'

echo ""
echo " Is port 3747 open?"
ss -tlnp | grep 3747 && echo "   ✅ Server is listening" || echo "   ❌ Server not running on port 3747"

echo ""
echo " Firewall status:"
sudo ufw status 2>/dev/null | grep -E "3747|Status" || echo "   ufw not available or inactive"

echo ""
echo " ─────────────────────────────────────────"
echo " To fix: run ./start.sh (it opens the port)"
echo " Then open this URL on your phones:"
ip addr show | grep "inet " | grep -v "127.0.0.1" | awk '{print "   http://" $2 ":3747"}' | sed 's|/[0-9]*||'
echo ""
