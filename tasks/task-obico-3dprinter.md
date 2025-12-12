# TASK-Obico: 3D Printer Management System

**Status:** 📋 Planning (Ready for implementation after RomM enumeration)
**Priority:** P2 - Medium (Feature enhancement)
**Created:** 2025-12-06
**Target Node:** R740XD02 (CT 205)
**Effort Estimate:** 2-3 hours

---

## 📌 Overview

Deploy Obico instance to monitor and manage Creality K2 Plus and K1C 3D printers with full integration into the Havok-Cluster reverse proxy infrastructure.

**Printers to Monitor:**
1. **Creality K2 Plus** - Running Fluidd + Moonraker
2. **Creality K1C** - Running Fluidd + Moonraker
3. **Network:** Same LAN as cluster (192.168.1.x)

---

## 🎯 Deployment Architecture

### Container Specifications

| Attribute | Value |
|-----------|-------|
| **Container ID** | 205 |
| **Node** | R740XD02 (Media Management) |
| **Image** | `obico/server:latest` |
| **Internal IP** | 192.168.1.XXX (TBD - static) |
| **Port** | 3334 (Obico web UI) |
| **CPU** | 2 cores |
| **RAM** | 2 GB |
| **Storage** | 10 GB (Ceph mount for DB, media, logs) |
| **Network** | bridge vmbr0 (cluster network) |

### Network Architecture

```
Internet (Cloudflare)
    ↓
Nginx Proxy Manager (CT 305)
    ↓
obico.cry-havok.com → 192.168.1.XXX:3334 (CT 205)
    ↓
Obico Server (Database, API, WebUI)
    ↓
    ├─ Reverse SSH Tunnel ← K2 Plus (192.168.1.XXX)
    ├─ Reverse SSH Tunnel ← K1C (192.168.1.XXX)
    ├─ Webcam Streaming (H.264/JPEG)
    └─ API Polling (Moonraker status)
```

### Reverse Proxy Configuration (NPM)

**Domain:** `obico.cry-havok.com`
- **Forward Hostname/IP:** 192.168.1.XXX (CT 205)
- **Forward Port:** 3334
- **SSL:** Let's Encrypt (auto-renew)
- **Authentication:** Built-in Obico auth
- **WebSocket:** Enable (for real-time updates)

---

## 🔧 Implementation Steps (Deferred)

### Phase 1: Container Creation (When RomM Ready)

**Prerequisites:**
- ✅ RomM enumeration complete
- ✅ CT 205 ID confirmed available
- ✅ Static IP assigned to CT 205
- ✅ Ceph storage mounted

**Commands (Run on R740XD02 / Node 2):**

```bash
# Create LXC container
pct create 205 \
  /mnt/pve/local/vztmpl/debian-12-standard.tar.zst \
  -hostname obico \
  -cores 2 \
  -memory 2048 \
  -storage local \
  -net0 name=eth0,bridge=vmbr0,hwaddr=02:XX:XX:XX:XX:XX \
  -rootfs 10

# Start container
pct start 205

# Configure static IP (inside container)
# Edit /etc/network/interfaces:
# auto eth0
# iface eth0 inet static
#     address 192.168.1.XXX
#     netmask 255.255.255.0
#     gateway 192.168.1.1

# Restart networking
systemctl restart networking
```

### Phase 2: Obico Installation

**Inside CT 205:**

```bash
# Update system
apt-get update && apt-get upgrade -y

# Install dependencies
apt-get install -y \
  python3-pip \
  python3-venv \
  postgresql-15 \
  postgresql-contrib-15 \
  redis-server \
  curl \
  git \
  nginx

# Create obico user
useradd -m -s /bin/bash obico

# Clone Obico repo (or use docker)
cd /opt
git clone https://github.com/TheSpaghettiDetective/obico-server.git
cd obico-server

# Alternative: Use Docker (simpler)
docker run -d \
  --name obico \
  --restart=always \
  -p 3334:3334 \
  -e DEBUG=false \
  -e ALLOWED_HOSTS='obico.cry-havok.com' \
  -e NOTIFICATION_HANDLERS='email_handler' \
  -v obico-db:/app/data \
  -v obico-logs:/app/logs \
  obico/server:latest
```

### Phase 3: Printer Integration

**For Each Printer (K2 Plus & K1C):**

1. **SSH Access Setup:**
   ```bash
   # On printer (via Fluidd terminal)
   # Generate SSH key pair (if not exists)
   ssh-keygen -t rsa -b 4096 -f ~/.ssh/id_rsa -N ""
   ```

2. **Add Obico Public Key:**
   ```bash
   # Obico generates a public key pair
   # Add to printer's ~/.ssh/authorized_keys
   ```

3. **Moonraker Configuration:**
   Edit `/home/pi/klipper_config/moonraker.conf` (via Fluidd)
   ```ini
   [power default_printer_shutdown]
   type: gpio
   pin: gpio4

   [power camera]
   type: gpio
   pin: gpio18
   ```

4. **Register in Obico:**
   - Log into Obico web UI
   - Add printer: Settings → Add Printer
   - Enter printer hostname/IP
   - Select "Reverse SSH Tunnel" mode
   - Paste printer's public SSH key
   - Select Fluidd as frontend

### Phase 4: Webcam Configuration

**Setup Option 1: USB Webcam (Recommended)**
- Connect USB camera to printer (via USB hub if needed)
- Configure in Fluidd: Settings → Camera
- Obico auto-detects and streams

**Setup Option 2: RPi Camera Module**
- If printers have RPi camera modules
- Configure via Fluidd → mjpeg-streamer or camera_device settings
- Obico integrates with MJPEG stream

**Obico Webcam Settings:**
```
Resolution: 1920x1080 (if available) or 1280x720
FPS: 15-30
Bitrate: Auto
Format: H.264 or MJPEG
```

### Phase 5: Notifications & Alerts

**Email Alerts Setup:**
1. Configure SMTP in Obico:
   - Server: `192.168.1.49` (Vault container, can relay)
   - Port: 25 (unencrypted local relay)
   - From: `obico@cry-havok.com`

2. Alert Rules:
   - Print job completion
   - Error detection (filament jam, temperature)
   - Timelapse ready
   - Maintenance reminders

**Mobile App Integration:**
- Download Obico mobile app (iOS/Android)
- Connect with Obico account
- Enable remote print start/stop
- Get push notifications

---

## 🔐 Security Considerations

### Access Control
- ✅ Reverse proxy (NPM) handles public HTTPS
- ✅ Cloudflare DNS protection
- ✅ Obico built-in authentication (local users)
- ✅ SSH keys for printer access (no passwords)

### Network Isolation
- Printers on same LAN (trusted network)
- Reverse SSH tunnels are inbound-only (safer)
- Database credentials stored in container secrets (Vault integration optional)

### Firewall Rules (Check existing)
```bash
# From Obico container to printers (TCP 22, 5030)
# Allow outbound to 192.168.1.XXX:22 (SSH)
# Allow outbound to 192.168.1.XXX:5030 (Moonraker)
```

---

## 📊 Monitoring Integration

### Prometheus Metrics (Optional)
Obico can expose metrics on `/metrics` endpoint:
```
obico_print_jobs_total
obico_print_jobs_failed
obico_printer_online
obico_printer_temperature
```

**Add to Prometheus (CT 106):**
```yaml
- job_name: 'obico'
  static_configs:
    - targets: ['192.168.1.XXX:3334']
```

**Grafana Dashboard:**
- Printer status (online/offline)
- Temperature history
- Job statistics
- Failure rates

---

## 🧪 Verification Steps

**After Deployment:**

1. **Web UI Access:**
   ```bash
   curl https://obico.cry-havok.com
   # Should return Obico login page
   ```

2. **Printer Connection:**
   - Both printers show "Online" in Obico dashboard
   - Webcam feeds loading
   - Temperature graphs updating

3. **Reverse Tunnel Status:**
   ```bash
   # In Obico container
   netstat -an | grep -i established
   # Should show connections to printer IPs on port 22
   ```

4. **API Health:**
   ```bash
   curl https://obico.cry-havok.com/api/v1/system/status
   # Should return JSON with system status
   ```

5. **Mobile App:**
   - Login works
   - See both printers
   - Can view webcam
   - Can start/stop test print

---

## 📝 Post-Deployment Tasks

1. **Create User Accounts:**
   - Admin account (for you)
   - Optional: Shared accounts for other users

2. **Configure Timelapse:**
   - Enable on both printers
   - Set resolution/FPS
   - Auto-upload to cloud (optional)

3. **AI Detection Setup:**
   - Enable AI-powered failure detection (if available in your Obico version)
   - Configure sensitivity

4. **Backup Configuration:**
   - Export Obico settings to GitHub (via jarvis-sync)
   - Database backups to Proxmox Backup Server (CT 302)

---

## 📚 Printer-Specific Notes

### Creality K2 Plus
- **Fluidd URL:** `http://192.168.1.XXX/fluidd`
- **Moonraker API:** `http://192.168.1.XXX:7125`
- **User:** `root` (default)
- **SSH:** Enabled by default, recommend key-based auth
- **Camera:** Built-in (usually /dev/video0)

### Creality K1C
- **Fluidd URL:** `http://192.168.1.XXX/fluidd`
- **Moonraker API:** `http://192.168.1.XXX:7125`
- **User:** `root` (default)
- **SSH:** Enabled by default
- **Camera:** Built-in or USB option
- **Note:** K1C has WiFi - ensure on 2.4GHz band for stability

---

## 🔗 Integration with Cluster

### Add to CLAUDE.md Container Inventory
Once deployed, add to CT inventory:

```markdown
| 205 | obico | 192.168.1.XXX | 2c | 2GB | 3D Printer Management (K2+, K1C) | — | ✅ |
```

### Add to Service Endpoints
```markdown
| **Obico** | https://obico.cry-havok.com | 192.168.1.XXX:3334 | 3D Printer monitoring | — |
```

### Update Task System
- Mark this task as ✅ COMPLETE when deployed
- Document final IP and any configuration notes
- Add to `/root/.jarvis_cluster_knowledge.md` real-time inventory

---

## 🚀 Dependencies

**Blocking:**
- ✅ RomM enumeration complete (user preference)
- ✅ CT 205 ID available
- ✅ Network reachability to both printers

**Optional Enhancements:**
- Vault integration for secrets management
- GitHub backup automation
- Prometheus monitoring integration
- Email alert relay via Vault container

---

## 📋 Checklist

- [ ] RomM enumeration complete
- [ ] CT 205 created and provisioned
- [ ] Static IP assigned and DNS configured
- [ ] Obico server running and accessible
- [ ] K2 Plus connected via reverse SSH tunnel
- [ ] K1C connected via reverse SSH tunnel
- [ ] Webcams configured and streaming
- [ ] Notifications/alerts configured
- [ ] Mobile app tested
- [ ] Prometheus monitoring integrated (optional)
- [ ] CLAUDE.md updated with CT 205
- [ ] Task marked complete

---

**Implementation Ready:** Yes ✅
**Blocker Status:** Waiting for RomM enumeration
**Est. Time:** 2-3 hours (after RomM complete)
**Complexity:** Medium (straightforward Docker deployment + SSH integration)
