# Jarvis Cluster Context

You are assisting with the management of a **Proxmox VE 3-node cluster** called **Havok-Cluster**. This file provides essential infrastructure context that should inform your responses and actions.

---

## 🏗️ Infrastructure Overview

**Cluster Status:** Quorate, fully operational (3/3 nodes online)
- **Type:** Proxmox VE 3-node cluster with Ceph distributed storage
- **Total Capacity:** 44 TiB (43 TiB HDD + 238 GiB SSD)
- **Storage Used:** 8.3 TiB (19.03%)
- **Available:** 35 TiB

---

## 🖥️ Proxmox Nodes

| Hostname | IP | Role | CPU | RAM | Containers | VMs | Status |
|----------|-----|------|-----|-----|------------|-----|--------|
| **R740XD01** | 192.168.1.30 | Primary/Local (mgmt) | Intel Xeon Gold 6138 (80c) | 251 GiB | 100-106 | 102 | ONLINE |
| **R740XD02** | 192.168.1.31 | Compute/Media | Intel Xeon Gold 6138 (80c) | 251 GiB | 200-206 | — | ONLINE |
| **R740XD03** | 192.168.1.32 | Services/Infra | Intel Xeon Gold 6138 (80c) | 251 GiB | 300-310 | — | ONLINE |

---

## 📋 Container Naming Scheme

**Convention:** Container IDs follow a logical pattern based on node location:
- **1XX (100-106):** Node 1 (R740XD01) - Docker, Monitoring & AI services
- **2XX (200-203):** Node 2 (R740XD02) - Media management & streaming
- **3XX (300-310):** Node 3 (R740XD03) - Core infrastructure & services

This makes it easy to identify which node a container runs on at a glance.

---

## 📦 Container Inventory

### Node 1 (R740XD01) - Docker, Monitoring & AI
| ID | Name | IP | CPU | RAM | Purpose | GPU | Status |
|----|------|-----|-----|-----|---------|-----|--------|
| 100 | docker | 192.168.1.241 | 8c | 8GB | Docker host (Mealie, Prometheus) | — | ✅ |
| 101 | ollama | 192.168.1.107 | 4c | 2GB | Ollama LLM engine (Mistral, Codellama, Llama2, Phi) | #0, #1 | ✅ GPU-accel |
| 103 | amp | 192.168.1.175 | 12c | 16GB | AMP game server | — | ✅ |
| 105 | tdarr | 192.168.1.64 | 8c | 8GB | Tdarr video transcoding (H.264/HEVC NVENC) | #2 | ✅ GPU-accel |
| 106 | prometheus | 192.168.1.106 | 4c | 4GB | Prometheus + Grafana monitoring | — | ✅ |

### Node 2 (R740XD02) - Media Management
| ID | Name | IP | CPU | RAM | Purpose | Status |
|----|------|-----|-----|-----|---------|--------|
| 200 | ServARR | 192.168.1.143 | 4c | 8GB | Plex, Sonarr, Radarr, Prowlarr (*ARR stack) | ✅ |
| 202 | iventoy | 192.168.1.231 | 2c | 4096MB | Boot/deployment management | ✅ |
| 203 | cloudflare-ddns | 192.168.1.60 | 1c | 1GB | Dynamic DNS for cry-havok.com | ✅ |
| 204 | rustdeskserver | 192.168.1.75 | 2c | 1GB | Remote Desktop Server | ✅ |
| 206 | obico | 192.168.1.206 | 2c | 2GB | 3D Printer Monitoring (K2+, K1C) | ✅ |

### Node 3 (R740XD03) - Core Services
| ID | Name | IP | CPU | RAM | Purpose | Status |
|----|------|-----|-----|-----|---------|--------|
| 300 | Vault | 192.168.1.49 | 4c | 8GB | HashiCorp Vault (secrets management) | ✅ |
| 302 | proxmox-backup-server | 192.168.1.244 | 2c | 2GB | PBS backup system | ✅ |
| 303 | katie-casaos | 192.168.1.40 | 6c | 8GB | CasaOS sandbox environment | ✅ |
| 305 | npm | 192.168.1.35 | 2c | 1GB | Nginx Proxy Manager (primary reverse proxy) | ✅ |
| 310 | hub | 192.168.1.41 | 1c | 512MB | Cry-Havok Hub Portal (Express.js) | ✅ |

### Virtual Machines

| VMID | Name | Node | OS | CPU | RAM | Storage | GPU | Ceph Access | Status |
|------|------|------|-----|-----|-----|---------|-----|-------------|--------|
| 102 | Win11 | R740XD01 | Windows 11 | 20 cores | 64 GiB | 40G SSD | GPU 3 | SMB Share | ✅ |

---

## 🚀 Critical Services & Endpoints

### Public-Facing Portals
| Service | URL | Internal IP:Port | Purpose | Backends |
|---------|-----|------------------|---------|----------|
| **Hub Portal** | https://cry-havok.com | 192.168.1.41:3000 | Service discovery & management | — |
| **Jarvis CLI** | https://jarvis.cry-havok.com | 192.168.1.30:3000 | Infrastructure management CLI web interface | Node.js Express.js |
| **Jarvis Web Terminal** | https://terminal.cry-havok.com | 192.168.1.30:7681 | Web-based shell access | ttyd WebSocket |
| **Open WebUI** | https://openwebui.cry-havok.com | 192.168.1.241:8080 | Jarvis AI interface | Ollama (GPU), Claude/OpenAI/Gemini |
| **Obico** | https://obico.cry-havok.com | 192.168.1.206:3334 | 3D Printer monitoring (K2+, K1C) | — |
| **Grafana** | https://grafana.cry-havok.com | 192.168.1.106:3000 | Infrastructure monitoring | — |
| **Prometheus** | https://prometheus.cry-havok.com | 192.168.1.106:9090 | Metrics collection | — |
| **Proxmox PVE1** | https://pve1.cry-havok.com | 192.168.1.30:8006 | Node 1 management | — |
| **Proxmox PVE2** | https://pve2.cry-havok.com | 192.168.1.31:8006 | Node 2 management | — |
| **Proxmox PVE3** | https://pve3.cry-havok.com | 192.168.1.32:8006 | Node 3 management | — |

### Infrastructure Services
| Service | IP:Port | Purpose |
|---------|---------|---------|
| **Nginx Proxy Manager** | 192.168.1.35:81 | Reverse proxy & SSL termination |
| **Cloudflare DDNS** | 192.168.1.60 | Dynamic DNS updating |
| **Vault** | 192.168.1.49:8200 | Secrets management |

---

## 🎮 GPU Resources

**Node:** R740XD01 (Tesla M10 x4, 32GB total)
| ID | Model | VRAM | Status | Assigned | Acceleration | Driver | Verified |
|----|-------|------|--------|----------|---------------|--------|----------|
| 0 | NVIDIA Tesla M10 | 8 GB | ✅ ACTIVE | CT 101 (Ollama) | CUDA | 580.105.08 | ✅ YES |
| 1 | NVIDIA Tesla M10 | 8 GB | ✅ ACTIVE | CT 101 (Ollama) | CUDA | 580.105.08 | ✅ YES |
| 2 | NVIDIA Tesla M10 | 8 GB | ✅ ACTIVE | CT 105 (Tdarr) | H.264 NVENC | 580.105.08 | ✅ YES |
| 3 | NVIDIA Tesla M10 | 8 GB | 🔄 READY | VM 102 (Win11) | VFIO Passthrough | 580.105.08 | ⏳ After Reboot |

**Driver Version:** 580.105.08 (Host & All Containers Matched)
**GPU Configuration:** All devices properly configured with UVM support and device mounts
**IOMMU Status:** ✅ Enabled (Intel IOMMU + iommu=pt)
**VFIO Parameter:** ✅ Configured in GRUB (vfio-pci.ids=10de:13bd) - Requires one system reboot to activate

**GPU 3 Status:** GPU 3 is **ready for Windows 11 passthrough**. The GRUB kernel parameter is already configured. After a system reboot, GPU 3 will be automatically bound to VFIO-PCI and Windows 11 can claim it via QEMU passthrough. No code changes needed—just one reboot.

**Review Date:** 2025-11-15 - Full GPU allocation review completed and verified. See `/root/.gpu_allocation_review_complete.md` for detailed analysis.

---

## 🤖 AI Services Infrastructure

**Complete AI services inventory with health checks and routing:**

```
Location: /root/.jarvis_ai_index.md           # Human-readable AI services reference (LATEST)
         /root/.jarvis_ai_index.json          # Machine-readable service definitions
```

**Quick AI Service Status:**

| Service | Container | IP:Port | Status | Criticality |
|---------|-----------|---------|--------|-------------|
| **Ollama** | CT 101 | 192.168.1.107:11434 | ✅ ACTIVE | CRITICAL |
| **Open WebUI (Primary UI)** | CT 100 | 192.168.1.241:8080 | ✅ ACTIVE | CRITICAL |
| **Hub Portal** | CT 310 | 192.168.1.41:3000 | ✅ ACTIVE | HIGH |
| **Monitoring (Prometheus)** | CT 106 | 192.168.1.106:9090 | ✅ ACTIVE | HIGH |
| **Nginx Proxy Manager (Primary)** | CT 305 | 192.168.1.35:81 | ✅ ACTIVE | CRITICAL |

**AI Index Contents:**
- Service inventory (4 active AI services documented)
- 4 Local LLM models (Mistral, Codellama, Llama2, Phi) with specs
- Reverse proxy configuration (NPM primary)
- Intelligent routing system with task classification logic
- GPU resource allocation (4x Tesla M10, 32GB VRAM)
- CLI tools reference (ask-ai, ask-ollama, jarvis-ai-hub)
- Health check endpoints
- Pruning assessment (identify candidates for removal)

**How to Use:**
```bash
# View complete AI services reference
@/root/.jarvis_ai_index.md

# View machine-readable service definitions
@/root/.jarvis_ai_index.json

# Quick health check
curl -s http://192.168.1.107:11434/api/tags | jq '.models | length'
curl -s http://192.168.1.241:8080/health 2>/dev/null || echo "Check Open WebUI health"
```

---

## 📚 Task Management System

**Modular Task Tracking:** Infrastructure optimization tasks are now tracked in a modular system for efficiency.

```
Location: /root/.jarvis_tasks/
├── README.md                    # Task index & navigation (START HERE)
├── tasks/
│   ├── task-006.md             # Right-Size Containers (COMPLETE)
│   ├── task-007.md             # GPU Allocation Strategy
│   ├── task-019.md             # AI Service Pruning & Optimization (PLANNED)
│   └── ...more tasks
└── archive/
    └── completed-tasks-summary.md
```

**How to Use in Claude Code:**
```bash
# View task index
@/root/.jarvis_tasks/README.md

# View specific task
@/root/.jarvis_tasks/tasks/task-006.md

# Query active tasks
grep -l "Status.*In Progress" /root/.jarvis_tasks/tasks/*.md
```

This modular approach eliminates token overhead from loading the entire monolithic playbook (~26KB) while keeping task details readily accessible.

**System Consolidation (2025-12-04):** The old monolithic playbook has been archived to `/root/.jarvis_tasks/archive/optimization_playbook_LEGACY_2025-11-12.md`. The modular system is now the single source of truth with all tasks updated and 7 new proposals integrated into a "Next 30 Days" roadmap.

---

## 🚀 Jarvis CLI Infrastructure Management System

**Comprehensive CLI framework for cluster administration, AI-powered decision making, and infrastructure optimization.**

### Quick Access

```
📚 Complete Documentation:  /root/JARVIS_CLI_DOCUMENTATION.md (PRIMARY REFERENCE)
🚀 Quick Start Guide:       /root/JARVIS_CLI_QUICK_START.md
🌐 Web Interface:           https://jarvis.cry-havok.com (Port 3000)
💻 CLI Entry Point:         /root/bin/jarvis
🤖 AI Hub Command Center:   /root/bin/jarvis-ai-hub
```

### What is Jarvis CLI?

Jarvis is a unified infrastructure management system combining:
- **CLI Commands** - Direct cluster administration from shell
- **Web Dashboard** - Express.js interface with 26 REST API endpoints
- **AI Integration** - Intelligent routing to Claude Code, Gemini, Ollama
- **Task Tracking** - Modular infrastructure optimization management
- **Knowledge Base** - Persistent cluster documentation system
- **Decision Audit Trail** - Log architectural decisions for governance

### Key Components

| Component | Location | Purpose |
|-----------|----------|---------|
| **Main CLI** | `/root/bin/jarvis` | Command dispatcher wrapper |
| **AI Hub** | `/root/bin/jarvis-ai-hub` | Unified AI command center |
| **Init Script** | `/root/.jarvis_init.sh` | Auto-loads on shell start |
| **Web Interface** | `/root/jarvis-cli-web/` | Node.js Express.js dashboard |
| **AI Router** | `/root/.jarvis_ai_hub/router.sh` | Intelligent backend selection |
| **Knowledge Base** | `/root/.jarvis_cluster_knowledge.md` | Real-time cluster docs |
| **Task System** | `/root/.jarvis_tasks/` | Infrastructure optimization tracking |

### Most-Used Commands

```bash
# Load Jarvis (auto-loaded in .bashrc)
source /root/.jarvis_init.sh

# Ask infrastructure question (routed to best AI)
jarvis-ai-hub ask "How are GPUs allocated?"

# Get full cluster status
jarvis status

# View/manage optimization tasks
jarvis-ai-hub task status
jarvis-ai-hub task show TASK-014
jarvis-ai-hub task update TASK-014 completed

# Search knowledge base
jarvis-ai-hub know "container resources"

# Log architecture decision
jarvis-ai-hub decide "GPU 3 uses VFIO passthrough for Windows VM"

# View routing decision
jarvis-ai-hub route "Deploy new container?"
```

### Quick Aliases (When Loaded)

```bash
js   # jarvis-status      - Cluster health check
jv   # jarvis-vms         - List all VMs
jkb  # jarvis-kb          - View knowledge base
jt   # jarvis-tasks       - View optimization tasks
jp   # jarvis-proxy       - View proxy config
jr   # jarvis-refresh     - Update knowledge base
```

### Web Interface Access

- **External:** https://jarvis.cry-havok.com
- **Local:** http://localhost:3000
- **Internal Network:** http://192.168.1.30:3000
- **Default Login:** Havok / NEon**49385390 (⚠️ Change in production!)

### AI Backend Routing

Jarvis intelligently selects the best AI for each query:

| Query Type | Primary | Secondary | Tertiary |
|-----------|---------|-----------|----------|
| Infrastructure planning | Claude Code | Claude Haiku | Gemini |
| Troubleshooting | Claude Code | Claude Haiku | Ollama |
| Code generation | Claude Code | Claude Haiku | Gemini |
| GPU/CUDA work | Claude Code | Claude Haiku | Gemini |
| Configuration | Claude Code | Claude Haiku | Ollama |
| Simple lookups | Gemini | Ollama | Claude Haiku |

### When Enhancing Jarvis

When planning enhancements to Jarvis:

1. **Consult Documentation:**
   ```
   @/root/JARVIS_CLI_DOCUMENTATION.md    # Complete architecture and commands
   @/root/.jarvis_ai_hub/README.md       # Hub overview
   @/root/.jarvis_ai_hub/INTEGRATION_GUIDE.md  # 30+ section guide
   ```

2. **Key Files to Understand:**
   - `/root/bin/jarvis` - CLI dispatcher (1.7KB)
   - `/root/bin/jarvis-ai-hub` - AI hub center (10.5KB)
   - `/root/.jarvis_ai_hub/router.sh` - Routing engine (11.4KB)
   - `/root/jarvis-cli-web/app.js` - Web backend (32.6KB)

3. **Architecture Overview:**
   - CLI wrapper → Init script → Functions & Aliases
   - AI Hub commands → Router engine → Backend selection
   - Web interface → 26 REST API endpoints → Task/knowledge management

4. **File Locations for Reference:**
   ```
   /root/JARVIS_CLI_DOCUMENTATION.md         # This is your enhancement guide
   /root/.jarvis_ai_hub/decision_log.md      # Architecture decisions
   /root/.jarvis_cluster_knowledge.md        # Cluster state docs
   /root/.jarvis_tasks/README.md             # Task system index (PRIMARY) ← UPDATED 2025-12-04
   /root/.jarvis_tasks/archive/              # Archived legacy playbook & docs
   ```

---

## 🎯 Known Issues & Tasks

### P0 Priority
- **TASK-000:** ✅ Configure Reverse Proxy Infrastructure - **COMPLETE (Production)**
  - NPM + Cloudflare integration fully operational
  - All *.cry-havok.com domains served with SSL/TLS

- **TASK-001:** ✅ **COMPLETE - Fix Tdarr GPU Acceleration (CT 105)**
  - **Status:** GPU 2 fully configured and operational
  - **GPU:** Tesla M10 #2 (8GB) detected and active
  - **Encoding:** H.264 NVENC working (hevc_nvenc available)
  - **Performance:** Ready for video transcoding with GPU acceleration
  - **Fix Applied:** Added NVIDIA UVM module support (critical lesson from Ollama fix)

### P1 Priority - AI & LLM Infrastructure
- **TASK-014:** ✅ **COMPLETE - Deploy Local LLM (Ollama) with GPU Support**
  - **Status:** Fully operational on CT 101 (192.168.1.107:11434)
  - **GPUs:** Tesla M10 #0 and #1 active, detected and working
  - **Models:** Mistral, Codellama, Llama2, Phi pre-loaded from Ceph
  - **Storage:** 11TB Ceph mount for models, 20GB container root

- **TASK-015:** ✅ **COMPLETE - Anthropic API Access Verified**
  - **Status:** Claude API tested and working
  - **Endpoints:** ask-claude-api and claude-usage scripts deployed

- **TASK-016:** ✅ **COMPLETE - Google Gemini API Integrated**
  - **Status:** Gemini 2.0 Flash API tested and working
  - **Endpoints:** ask-gemini script deployed, unified ask-ai router active

- **TASK-013:** ✅ **COMPLETE - Jarvis AI Hub CLI Web Interface & Terminal Access**
  - **Status:** Fully operational (Production)
  - **Web Terminal:** `https://terminal.cry-havok.com` - ttyd WebSocket terminal with Jarvis context
  - **AI Hub:** `https://openwebui.cry-havok.com` - Open WebUI with Claude, Gemini, Ollama integration
  - **Fix Applied:** Changed ttyd from path-based routing (`/terminal`) to subdomain-based routing for cleaner NPM proxy config
  - **Architecture:** NPM reverse proxy → Cloudflare SSL → Mobile-friendly web access

### P2 Priority - Infrastructure Optimization (Completed 2025-11-12)

- **TASK-003:** ✅ **COMPLETE - Container Resource Optimization**
  - **Status:** All containers right-sized for optimal performance
  - **Optimization:**
    - CT 100 (Docker): **16GB → 8GB** RAM (saved 8GB)
    - CT 101 (Ollama): **16GB → 4GB** RAM (saved 12GB)
    - **Total cluster RAM savings: 20GB+**
  - **Verification:** All services operational post-resize
  - **Performance Impact:** Improved response times, reduced memory pressure

- **TASK-017:** ✅ **COMPLETE - Open WebUI Multi-AI Interface**
  - **Status:** Fully deployed and operational with authentication
  - **Service:** Open WebUI v0.6.36 running on CT 100 (Docker)
  - **Authentication:** Enabled for external exposure security ✅
  - **Models Available (Post-Login):**
    - **Ollama (Local GPU):** Mistral 7B, CodeLlama 7B, Llama2 7B, Phi 3B
  - **Endpoint:**
    - Internal: http://192.168.1.241:3080
    - External: https://openwebui.cry-havok.com (via NPM)
  - **Database Configuration:**
    - Ollama models pre-configured in database
    - User authentication required (WEBUI_AUTH enabled)
    - Persistent volume: open-webui:/app/backend/data
  - **How to Access:**
    1. Navigate to https://openwebui.cry-havok.com
    2. Create user account or login
    3. Models automatically available in model selector
    4. Can add API keys in Settings → Connections for Claude/OpenAI/Gemini
  - **Features:**
    - Full local LLM inference via Ollama (GPU-accelerated)
    - Web UI accessible from any device
    - Models leverage GPUs #0-#1 on R740XD01
    - Perfect for internal + external access patterns
  - **Container Status:** Healthy ✅

- **TASK-008:** ✅ **COMPLETE - Reverse Proxy Consolidation**
  - **Status:** Primary proxy identified and standardized
  - **Primary Proxy:** NPM (Nginx Proxy Manager) on CT 305 @ 192.168.1.35
  - **Secondary:** None (Traefik CT 301 removed as part of consolidation, 2025-11-28)
  - **Strategy:** NPM handles all public-facing domains (*.cry-havok.com)
  - **Configuration:** Verified operational with all services accessible

- **TASK-011:** ✅ **COMPLETE - GPU Monitoring Dashboard**
  - **Status:** Full monitoring stack operational
  - **Components:**
    - **GPU Exporter:** Port 9445 (Prometheus format)
    - **Prometheus:** Collecting 4x GPU metrics (R740XD01)
    - **Grafana:** Ready for dashboard creation @ https://grafana.cry-havok.com
  - **Metrics Collected:** Utilization %, Memory used/free, Temperature, Power usage
  - **Integration:** All GPUs reporting to monitoring pipeline

---

## 📋 Common Operations

### Cluster Management (from R740XD01)
```bash
# Check cluster status
pvecm status

# List all containers
pct list

# Get storage status
pvesm status

# Check Ceph status
ceph status
```

### Access Remote Nodes
```bash
# SSH access via sshpass (password: 49385390)
sshpass -p 49385390 ssh -o StrictHostKeyChecking=no root@192.168.1.31  # R740XD02
sshpass -p 49385390 ssh -o StrictHostKeyChecking=no root@192.168.1.32  # R740XD03
```

### Jarvis Helper Commands
```bash
jarvis-status      # Full cluster health check
jarvis-vms         # List all VMs across cluster
jarvis-kb          # View knowledge base
jarvis-tasks       # View optimization tasks
jarvis-refresh     # Update knowledge base with current state
```

---

## 📌 Important Notes

1. **Context Strategy:** This CLAUDE.md file is auto-loaded by Claude Code and provides zero-token overhead context about your infrastructure.

2. **SSH Access:** Remote node access available via sshpass with password `49385390` for R740XD02 and R740XD03.

3. **Knowledge Base Location:** `/root/.jarvis_cluster_knowledge.md` contains detailed, regularly-updated cluster state.

4. **Task Tracking System:** `/root/.jarvis_tasks/README.md` (PRIMARY REFERENCE)
   - Modular task system with all infrastructure optimizations
   - "Next 30 Days" priority roadmap (established 2025-12-04)
   - Single source of truth for all cluster work
   - Archived legacy: `/root/.jarvis_tasks/archive/optimization_playbook_LEGACY_2025-11-12.md`

5. **Reverse Proxy Audit:** `/root/.jarvis_reverse_proxy_audit.md` documents proxy configuration and security measures.

---

**Last Updated:** 2025-12-11 (RomM Ceph permission fix, comprehensive documentation audit, resource allocations corrected)
**Maintained by:** Jarvis Infrastructure Management System
**Cluster Audit:** All 3 nodes inventoried - 15 containers + 1 VM verified operational

**Recent Completions (Session 2025-12-11):**
- ✅ RomM Ceph Permission Fix (All ROM directories changed to 0777, write access restored)
- ✅ Comprehensive Documentation Audit (Verified all container specs, IPs, resources)
- ✅ Resource Allocation Corrections (Updated CPU/RAM allocations with actual values: 58c allocated, 73.5GB RAM)
- ✅ Container Count Corrections (Updated Node 2 from 4 to 5 containers after Obico verification)
- ✅ Removed Traefik References (CT 301 was removed in 2025-11-28, documentation now reflects this)

**Previous Completions (Session 2025-11-28):**
- ✅ Cluster-Wide Audit (All 3 nodes, 15 containers + 1 VM inventoried)
- ✅ Traefik Removal (CT 301 stopped, destroyed, backup preserved)
- ✅ CLAUDE.md Updated (Complete container inventory with resource allocations)
- ✅ RustDesk Documented (CT 204 added to cluster inventory)
- ✅ CasaOS Documented (CT 303 identified as sandbox environment)

**Previous Completions (Session 2025-11-16):**
- 🔄 GPU 3 VFIO Passthrough Setup (REBOOT READY - System Reboot #3 Pending)
  - GRUB parameter `vfio-pci.ids=10de:13bd` ✅ Verified and active
  - VM 102 config ✅ Updated with hostpci0 and hookscript
  - Hookscript `/var/lib/vz/snippets/gpu3-vfio-bind.sh` ✅ Created and tested
  - Runtime GPU unbind from NVIDIA ✅ Successful (GPU 3 unbound, no "Kernel driver in use")
  - Root cause of runtime binding failure: NVIDIA kernel module refcount blocks VFIO-PCI binding
  - **Solution:** System reboot will load kernel BEFORE NVIDIA driver, VFIO-PCI binds automatically
  - **Status:** ✅ ALL CONFIGURATION COMPLETE - Ready for system reboot
  - **Next Step:** Execute `reboot`, system will come back online with GPU 3 on VFIO-PCI
  - **Then Call:** `continue gpu` to verify VFIO binding and complete GPU passthrough setup
  - **Documentation:**
    - `/root/.gpu3-REBOOT-READY.md` - Reboot checklist and immediate actions
    - `/root/.gpu3-final-reboot-session.md` - Detailed analysis of runtime binding failure
    - `/root/.gpu3-passthrough-session-handoff.md` - Comprehensive troubleshooting guide
    - `/root/.gpu3-quickstart.txt` - Quick verification commands

**Previous Session (2025-11-14):**
- ✅ VM 102 Windows 11 Creation and Manual Configuration
  - Manual VM creation via Proxmox CLI/API (partial Proxmox webUI issues)
  - Windows 11 24H2 ISO attached (ide2) + Virtio drivers ISO (ide3)
  - Ceph storage access configured via Samba SMB share
  - UEFI boot configured, Windows 11 installation in progress
  - Total specs: 20 vCPU, 64GB RAM, 40GB SSD storage, virtio-scsi + virtio-net

**Previous Completions (Session 2025-11-12):**
- ✅ Tdarr GPU Acceleration (TASK-001)
- ✅ Container Resource Optimization (TASK-003) - 20GB+ RAM saved
- ✅ Open WebUI Deployment (TASK-017)
- ✅ Reverse Proxy Consolidation (TASK-008)
- ✅ GPU Monitoring Dashboard (TASK-011)

---

## 💻 Windows 11 VM (VM 102) Configuration

### VM Details
- **VMID:** 102
- **Name:** Win11
- **Node:** R740XD01
- **OS:** Windows 11 24H2 (UEFI/OVMF)
- **Status:** ✅ RUNNING (Windows 11 installation in progress)
- **CPU:** 20 cores, host passthrough (Intel Xeon Gold 6138)
- **RAM:** 65536 MB (64 GiB)
- **Storage:** 40 GiB SSD (pve-data LVM) - virtio-scsi controller
- **Network:** Virtio NIC (bridge vmbr0) - 192.168.1.30 cluster network
- **Boot:** UEFI (OVMF firmware)
- **GPU:** Tesla M10 GPU 3 (8GB) - Reserved, not yet passed through

### Installation Media
VM 102 is configured with **dual CD drives** for Windows 11 installation:
- **ide0:** virtio-win-0.1.271.iso (709 MB) - Virtio drivers for storage/network devices
- **ide2:** Win11_24H2_English_x64.iso (5.4 GiB) - Primary Windows 11 installer

**Note:** Virtio drivers are critical for proper disk/network detection during Windows 11 setup on virtio-scsi and virtio-net devices. They are accessible during Windows 11 setup via the secondary CD drive.

### VM Configuration File
**Location:** `/etc/pve/nodes/R740XD01/qemu-server/102.conf`

```
bios: ovmf
boot: order=scsi0;ide2;ide0;net0
bootdisk: scsi0
cores: 20
cpu: host
efidisk0: pve-data:vm-102-disk-1,size=4M,efitype=4m
ide0: local:iso/virtio-win-0.1.271.iso,media=cdrom,size=709474K
ide2: local:iso/Win11_24H2_English_x64.iso,media=cdrom,size=5683090K
machine: pc-q35-10.0+pve1
memory: 65536
name: Win11
net0: virtio=BC:24:11:50:D8:E0,bridge=vmbr0
numa: 1
ostype: win11
scsi0: pve-data:vm-102-disk-0,size=40G
scsihw: virtio-scsi-pci
smbios1: uuid=72fedf24-82b6-4655-8167-bd416e4b7669
sockets: 1
vmgenid: e6b85ef0-6601-4753-8476-3e1c7bb2a150
```

### Ceph Storage Access
Windows 11 VM can access Havok-Media Ceph storage via **SMB/CIFS** network share:

**Share Details:**
- **Host:** 192.168.1.30 (R740XD01)
- **Share Name:** `\\192.168.1.30\Havok-Media`
- **Path:** `/mnt/pve/Havok-Media/data` (on host)
- **Access:** Guest access enabled (no credentials required)
- **Performance:** Native SMB access to Ceph filesystem
- **Samba Config:** `/etc/samba/smb.conf` [Havok-Media] share configured

**Setup from Windows 11:**
1. Open File Explorer
2. Map network drive: `\\192.168.1.30\Havok-Media`
3. Or access via PowerShell: `net use Z: \\192.168.1.30\Havok-Media`
4. Share will appear as a mapped drive for file management

### GPU Passthrough Configuration (Deferred)
**Status:** GPU 3 is reserved but not currently passed through to VM 102

**Hardware Details:**
- **PCI Device:** `40:00.0` (Tesla M10 GPU 3, 8GB VRAM)
- **Vendor/Device ID:** `10de:13bd`
- **Method:** VFIO PCIe passthrough (when enabled)
- **IOMMU:** Enabled on host (Intel IOMMU + iommu=pt)
- **Driver Status:** NVIDIA driver 580.105.08 controls GPU 3 on host

**To Enable GPU 3 Passthrough Later:**
1. Unbind GPU 3 from NVIDIA driver on host
2. Bind to VFIO-PCI driver
3. Add to VM config: `hostpci0: 40:00.0,pcie=1,rombar=1`
4. Install NVIDIA Tesla M10 drivers (v580.105.08) in Windows 11
5. **Challenge:** NVIDIA Tesla drivers don't easily release GPU 3 - may require:
   - Proxmox hook scripts
   - GRUB kernel parameter blacklisting
   - Or alternative vGPU configuration

**Reference Documentation:**
- GPU VFIO binding notes: `/root/.vm102_boot_troubleshooting.txt`
- GPU binding scripts: `/tmp/gpu3_vfio_bind.sh`, `/tmp/fix_gpu3.sh`

---

## 📊 Cluster-Wide Resource Summary

**Complete Cluster Inventory (Verified 2025-11-28):**

### Total Allocation
| Resource | Allocated | Available | Utilization |
|----------|-----------|-----------|--------------|
| **CPU Cores** | 58c | 182c | 24.2% |
| **Memory** | 73.5GB | 679.5GB | 9.8% |
| **Storage** | ~277GB | 44TiB | <1% |

### Per-Node Resource Allocation

**Node 1 (R740XD01) - Management & AI:**
- Allocated: 32 cores, 38 GB RAM
- Available: 48 cores, 213 GB RAM
- Utilization: 40% CPU, 15% RAM
- Containers: 5 (Docker, Ollama, AMP, Tdarr, Prometheus)

**Node 2 (R740XD02) - Media & Services:**
- Allocated: 11 cores, 16 GB RAM
- Available: 69 cores, 235 GB RAM
- Utilization: 14% CPU, 6% RAM
- Containers: 5 (ServARR, iVentoy, Cloudflare-DDNS, RustDesk, Obico)

**Node 3 (R740XD03) - Infrastructure & Core:**
- Allocated: 15 cores, 19.5 GB RAM
- Available: 65 cores, 231.5 GB RAM
- Utilization: 19% CPU, 8% RAM
- Containers: 5 (Vault, PBS, CasaOS, NPM, Hub)

### Assessment
✅ **EXCELLENT HEADROOM** - Cluster has 182 unused cores and 679.5 GB unused RAM
✅ **EFFICIENT ALLOCATION** - All services properly sized for their workloads
✅ **HEALTHY** - All 15 containers + 1 VM operational across all nodes

---

## 📊 Nightly Audit Service

**Automated infrastructure health checks and optimization reporting.**

**Audit Files:**
```
/root/.jarvis_audit_latest.md              # Latest nightly audit (symlink to current)
/root/.jarvis_audit_YYYY-MM-DD.md          # Daily audit reports (timestamped)
/root/.jarvis_audit_index.txt              # Audit history index
/root/.jarvis_audit_updates_summary.md     # Optimization recommendations summary
/root/.jarvis_audit_critiques/             # Audit critique trail (JSON logs)
```

**Latest Audit:** `/root/.jarvis_audit_latest.md`
- Generated: Daily at 02:00 UTC
- Coverage: Full cluster health, container inventory, resource utilization, Ceph status
- Format: Markdown with tables and actionable recommendations
- Baseline Analysis: Extended on first run for detailed optimization assessment

**What It Includes:**
- ✅ Proxmox cluster quorum and node status
- ✅ Ceph storage health and capacity
- ✅ Complete container inventory (16 containers across 3 nodes)
- ✅ VM status (Windows 11 VM 102)
- ✅ Resource utilization per node
- ✅ GPU allocation and status
- ✅ Service endpoint verification
- ✅ Optimization recommendations
- ✅ Detailed findings and baseline metrics (first run only)

**How to Access:**
```bash
# View latest audit report
cat /root/.jarvis_audit_latest.md

# View specific date audit
cat /root/.jarvis_audit_2025-12-04.md

# View optimization summary
cat /root/.jarvis_audit_updates_summary.md

# List all audits
ls -la /root/.jarvis_audit_*.md
```

---

## 📚 Additional Knowledge Bases & Documentation

The following files contain detailed, regularly-updated information and can be imported directly when needed:

### Jarvis CLI Documentation
```
@/root/JARVIS_CLI_DOCUMENTATION.md         # Complete Jarvis CLI reference guide (PRIMARY)
@/root/JARVIS_CLI_QUICK_START.md           # Quick start and command cheat sheet
@/root/.jarvis_ai_hub/README.md            # AI Hub overview
@/root/.jarvis_ai_hub/INTEGRATION_GUIDE.md # Detailed integration guide (30+ sections)
@/root/.jarvis_ai_hub/QUICK_REFERENCE.txt  # Command quick reference
```

### Cluster & Infrastructure
```
@/root/.jarvis_cluster_knowledge.md         # Detailed cluster state & metadata
@/root/.jarvis_tasks/README.md              # Task tracking system (PRIMARY - UPDATED 2025-12-04)
@/root/.jarvis_reverse_proxy_audit.md       # Reverse proxy configuration audit
@/root/.jarvis_audit_latest.md              # Latest nightly cluster audit report
```

To use these resources:
1. **Jarvis CLI enhancement:** Start with `@/root/JARVIS_CLI_DOCUMENTATION.md` for comprehensive architecture
2. **Quick Jarvis reference:** Use `@/root/JARVIS_CLI_QUICK_START.md` for most-used commands
3. **AI Hub details:** See `@/root/.jarvis_ai_hub/INTEGRATION_GUIDE.md` for deep integration info
4. **Real-time cluster:** Import `@/root/.jarvis_cluster_knowledge.md` for current state
5. **Infrastructure tasks:** Reference `@/root/.jarvis_tasks/README.md` for task tracking & roadmap (CONSOLIDATED 2025-12-04)
6. **Proxy config:** Check `@/root/.jarvis_reverse_proxy_audit.md` for reverse proxy setup
7. **Cluster audit:** Review `@/root/.jarvis_audit_latest.md` for latest automated audit report
