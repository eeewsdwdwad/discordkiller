# NEXUS - Externe Erreichbarkeit einrichten

## ✅ Was bereits konfiguriert ist:

1. **Backend läuft auf 0.0.0.0:3000**
   - Hört auf allen Netzwerk-Interfaces
   - Lokal erreichbar: ✅

2. **Frontend läuft auf 0.0.0.0:5173**
   - Hört auf allen Netzwerk-Interfaces
   - Lokal erreichbar: ✅

3. **UFW Firewall (Server-Ebene)**
   - Port 3000: OFFEN ✅
   - Port 5173: OFFEN ✅

4. **iptables Regeln**
   - Port 3000: ACCEPT ✅
   - Port 5173: ACCEPT ✅

## ⚠️ Was du noch tun musst:

### Cloud-Provider Firewall öffnen

Die Ports sind auf dem Server offen, aber dein **Cloud-Provider** (Hetzner, AWS, DigitalOcean, etc.) blockiert wahrscheinlich die Verbindungen auf Netzwerk-Ebene.

#### Für Hetzner Cloud:
1. Gehe zu https://console.hetzner.cloud
2. Wähle dein Projekt
3. Klicke auf "Firewalls" im Menü
4. Wähle die Firewall für deinen Server
5. Füge folgende Regeln hinzu:
   - **Eingehend (Inbound):**
     - Port 3000, TCP, Source: 0.0.0.0/0 (oder deine IP)
     - Port 5173, TCP, Source: 0.0.0.0/0 (oder deine IP)

#### Für AWS EC2:
1. Gehe zur EC2 Console
2. Wähle deine Instance
3. Klicke auf "Security Groups"
4. Bearbeite "Inbound Rules"
5. Füge hinzu:
   - Type: Custom TCP, Port: 3000, Source: 0.0.0.0/0
   - Type: Custom TCP, Port: 5173, Source: 0.0.0.0/0

#### Für DigitalOcean:
1. Gehe zu Cloud Firewalls
2. Wähle die Firewall für deinen Droplet
3. Füge Inbound Rules hinzu:
   - TCP, Port 3000, Sources: All IPv4, All IPv6
   - TCP, Port 5173, Sources: All IPv4, All IPv6

## 🧪 Nach der Konfiguration testen:

```bash
# Von deinem lokalen Computer:
curl http://5.206.227.170:3000/health
# Sollte zurückgeben: {"status":"ok","timestamp":"..."}

# Im Browser öffnen:
http://5.206.227.170:5173
```

## 📊 Dienste-Status prüfen:

```bash
# Auf dem Server:
ss -tlnp | grep -E ":(3000|5173)"
# Sollte zeigen: 0.0.0.0:3000 und 0.0.0.0:5173

# UFW Status:
ufw status | grep -E "(3000|5173)"
# Sollte zeigen: ALLOW für beide Ports
```

## 🔧 Dienste neu starten (falls nötig):

```bash
cd /root/discordkiller

# Alle Dienste stoppen:
pkill -f "discordkiller"

# Backend starten:
cd packages/backend
export NVM_DIR="$HOME/.nvm" && source "$NVM_DIR/nvm.sh"
nvm use 20
pnpm dev > /tmp/nexus-backend.log 2>&1 &

# Frontend starten:
cd ../frontend
pnpm dev --host 0.0.0.0 > /tmp/nexus-frontend.log 2>&1 &
```

## 📝 Zusammenfassung:

**Server-Konfiguration:** ✅ KOMPLETT
**Cloud-Provider-Firewall:** ⚠️ MUSS VON DIR KONFIGURIERT WERDEN

Die Anwendung ist bereit, sobald du die Cloud-Provider-Firewall öffnest!
