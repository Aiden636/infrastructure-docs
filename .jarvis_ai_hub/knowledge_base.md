# Havok-Cluster Unified Knowledge Base
## Proxmox Infrastructure Management & Evolution Log

**Purpose:** Consolidated, authoritative reference for cluster administration decisions, configurations, and lessons learned
**Owner:** Jarvis AI Hub (Multi-AI System)
**Last Updated:** 2025-11-03
**Knowledge Version:** 1.0

---

## 1. CLUSTER ARCHITECTURE

### Physical Infrastructure

**Nodes:**
- **R740XD01** (Primary compute)
  - CPU: 2x 16-core Xeon (32 cores total)
  - RAM: 256 GB
  - Storage: Local NVMe
  - GPUs: 4x Tesla M10 (3d:00.0, 3e:00.0, 3f:00.0, 40:00.0)
  - Role: Main VM/container host, GPU workloads

- **R740XD02** (Secondary)
  - CPU: 2x 16-core Xeon (32 cores total)
  - RAM: 256 GB
  - Storage: Local NVMe (85% full - TASK-005)
  - Role: Secondary host, failover capability

- **R740XD03** (Tertiary)
  - CPU: 2x 16-core Xeon (32 cores total)
  - RAM: 256 GB
  - Storage: Local NVMe
  - Role: Secondary host, isolated workloads

**Cluster Status:**
- Name: Havok-Cluster
- Type: Proxmox Quorate (3-node)
- Network: 192.168.1.0/24
- Quorum: Stable (3/3 online as of last check)

### Storage Infrastructure

**Ceph Storage:**
- **Pool Name:** Havok-Media
- **Capacity:** Large (precise size from `pvesm status`)
- **Current Usage:** 25.03% capacity
- **Mount Point:** /mnt/pve/Havok-Media/data
- **Availability:** All nodes

### Network Configuration

**Network Segments:**
- **Management**: 192.168.1.0/24
- **VM/Container Bridge**: vmbr0 (all VMs/containers)
- **Reverse Proxy**: NPM (VM 305) at 192.168.1.35 (currently DHCP, needs static IP - TASK-000)
- **Secondary Proxy**: None (Traefik removed 2025-11-28)

**DNS/Domain:**
- Primary: cry-havok.com
- Registrar: Cloudflare
- Reverse Proxy: Nginx Proxy Manager (VM 305)
- Mail: N/A documented

---

## 2. RUNNING CONTAINERS & VMs

### Production Services

| VMID | Name | Host | Type | Status | CPU | RAM | Storage | Notes |
|------|------|------|------|--------|-----|-----|---------|-------|
| 100 | docker | R740XD01 | LXC | Running | 4 | 16GB | varies | Docker host, Homarr, etc. |
| 101 | pelican-panel | R740XD01 | LXC | Running | 12 | 8GB | unknown | Game server panel (over-allocated) |
| 102 | pelican-wings | R740XD01 | LXC | Running | 12 | 8GB | unknown | Wings daemon (over-allocated, low usage) |
| 103 | amp | R740XD01 | LXC | Running | 12 | 16GB | unknown | Game server manager (partially allocated) |
| 105 | tdarr | R740XD01 | LXC | Running | 20 | 16GB | unknown | Media transcoding (GPU needs driver - TASK-001) |
| 106 | plex | TBD | TBD | Not Created | TBD | TBD | TBD | Plex Media Server (planned - TASK-002) |
| 107 | ollama | R740XD01 | LXC | Not Created | 8 | 16GB | 100GB | Local LLM fallback (planned - TASK-014) |
| 200 | servarr | R740XD01 | LXC | Running | 16 | 8GB (need 12GB) | unknown | Radarr/Sonarr/Prowlarr (swap usage indicates RAM pressure) |
| 201 | cosmos | R740XD01 | LXC | Running | unknown | unknown | 8GB (need 16GB) | Media organizer (77% disk, needs expansion - TASK-003) |
| 300 | backup-vm | ? | ? | Running | ? | ? | ? | Backup destination |
| 301 | traefik | R740XD03 | LXC | Running | ? | ? | ? | Reverse proxy (under evaluation - consolidation in TASK-008) |
| 303 | katie-casaos | R740XD03 | LXC | Running | ? | ? | ? | Personal media/projects (no Ceph mount - TASK-009) |
| 305 | nginx-proxy-mgr | R740XD03 | LXC | Running | ? | ? | ? | Reverse proxy (DHCP IP, primary proxy as of TASK-000 decision) |

**Legend:**
- TBD = To Be Determined
- Ceph = Mounted Havok-Media storage
- Swap usage = Memory pressure indicator

---

## 3. GPU ALLOCATION & WORKLOADS

### Physical GPUs (Tesla M10)

| GPU ID | Bus ID | Status | Assigned To | Workload | Notes |
|--------|--------|--------|-------------|----------|-------|
| #0 | 3d:00.0 | Planned | Plex (TASK-002) | Hardware transcoding | 8GB VRAM |
| #1 | 3e:00.0 | Reserved | Future | TBD | 8GB VRAM |
| #2 | 3f:00.0 | Allocated | Tdarr (VM 105) | NVENC transcoding | 8GB VRAM, drivers pending (TASK-001) |
| #3 | 40:00.0 | Planned | Ollama (VM 107) | Local LLM inference | 8GB VRAM, for TASK-014 |

**GPU Driver Version:** 580.82.02 (host)

**Implementation Notes:**
- GPU passthrough requires privileged LXC containers
- Drivers must match host version within containers
- NVIDIA passthrough: `/dev/nvidia*` device binding required
- CUDA toolkit installation for GPU libraries

---

## 4. ARCHITECTURAL DECISIONS

### Decision Log

#### DEC-001: Primary Reverse Proxy Selection
**Date:** 2025-11-03
**Status:** DECIDED
**Context:** Evaluated Traefik vs Nginx Proxy Manager
**Decision:** Use Nginx Proxy Manager (VM 305) as primary
**Reasoning:**
- Easier web UI for management
- Simpler SSL/certificate handling
- Better suited for manual configuration
- Traefik good for container-based auto-discovery but adds complexity

**Traefik Status:** ✅ REMOVED (2025-11-28) - All routing consolidated to NPM
**Dependencies:** TASK-000 completion required (static IP configuration)

#### DEC-002: Local LLM Deployment
**Date:** 2025-11-03
**Status:** DECIDED (implementation pending)
**Context:** Need AI fallback when Claude limits reached
**Decision:** Deploy Ollama on dedicated LXC (VM 107)
**Reasoning:**
- Free local inference capability
- Preserves Claude Code quota for complex tasks
- GPU #3 available and underutilized
- Easy deployment and model management

**Models Planned:** Mistral 7B, CodeLlama 13B, Llama 3 8B, Phi-3 Mini

#### DEC-003: Multiple AI Integration
**Date:** 2025-11-03
**Status:** DECIDED
**Context:** Maximize AI capabilities while optimizing costs
**Decision:** Integrate Gemini API + Claude API + Local Ollama + Claude Code
**Reasoning:**
- Gemini Flash: Free tier (1500/day), best for simple queries
- Claude Haiku: Cheap API (~$0.25/MTok), good for medium tasks
- Local Ollama: Free unlimited, for offline work
- Claude Code: Premium for complex infrastructure work

**Cost Projection:** $0-3/month (within free/cheap tiers)

---

## 5. INFRASTRUCTURE STANDARDS

### Container Allocation Standards

**Over-Allocation Analysis:**

Current cluster: ~54 cores and ~50GB RAM wasted on over-allocation

**Recommended Right-Sizing (TASK-006):**

| Container | Current | Recommended | Justification |
|-----------|---------|-------------|----------------|
| tdarr (105) | 20c, 16GB | 4c, 4GB | GPU does work, low CPU usage |
| pelican-wings (102) | 12c, 8GB | 2c, 2GB | Daemon, minimal usage (84MB RAM) |
| pelican-panel (101) | 12c, 8GB | 4c, 4GB | Web UI, moderate demand |
| amp (103) | 12c, 16GB | 6c, 8GB | Game servers, load variable |
| docker (100) | 4c, 16GB | 4c, 4GB | Containers, RAM high but 4c sufficient |

**Process:**
1. Monitor for 7 days before right-sizing
2. Adjust one container at a time
3. Test workload for 24-48 hours post-change
4. Document performance impact

### Storage Management

**Ceph Strategy:**
- Maintain <80% capacity utilization
- Current: 25.03% - Good headroom
- Monitor growth trajectory quarterly

**Local Storage:**
- Clean old ISOs and images quarterly
- Target: Keep below 70% on all nodes
- R740XD02 at 85% - Needs cleanup (TASK-005)

### GPU Workload Strategy

**Current Allocation:**
- Tdarr: GPU #2 (transcoding)
- Plex: GPU #0 (hardware decode/encode) - TASK-002
- Ollama: GPU #3 (LLM inference) - TASK-014
- Reserved: GPU #1 (future use)

**Performance Targets:**
- Tdarr: 150-300 fps at 1080p H.264
- Plex: 4K HDR streaming with transcode
- Ollama: 20-40 tokens/sec inference

---

## 6. TROUBLESHOOTING & LESSONS LEARNED

### Common Issues & Resolutions

#### Issue: Container Swap Usage
**Symptom:** High swap, slow performance
**Root Cause:** Insufficient allocated RAM
**Solution:** Increase container memory allocation
**Examples:** ServeARR (200) needs 12GB RAM instead of 8GB
**Prevention:** Monitor swap:RAM ratio, alert if >20%

#### Issue: GPU Not Available in Container
**Symptom:** nvidia-smi returns no GPU inside container
**Root Cause:** Missing device passthrough or drivers
**Resolution:**
1. Verify bus ID correct in container config
2. Install nvidia-driver matching host version
3. Check device permissions at /dev/nvidia*
4. Restart container

#### Issue: Disk Space Running Low
**Symptom:** Operations slow, unpredictable failures
**Prevention:** Monthly disk usage review
**Cleanup Targets:**
- Old ISOs in `/var/lib/vz/template/iso/`
- Old templates in `/var/lib/vz/template/cache/`
- Old logs in `/var/log/`
- APT cache: `apt clean && apt autoclean`

### Performance Baselines

**Ceph Storage:**
- Read latency: <2ms (typical)
- Write latency: <5ms (typical)
- Current capacity: 25.03%
- Growth rate: TBD (to be documented)

**Network:**
- Management network: 1Gbps
- Cluster network: 1Gbps
- Latency: <1ms intra-cluster
- No documented bottlenecks

---

## 7. ROADMAP & FUTURE STATE

### Immediate Priorities (P0-P1)
1. **TASK-000**: Configure NPM static IP (foundational)
2. **TASK-001**: Fix Tdarr GPU acceleration
3. **TASK-002**: Create Plex with GPU
4. **TASK-003**: Expand Cosmos storage
5. **TASK-004**: Increase ServeARR RAM
6. **TASK-014**: Deploy Ollama (AI fallback)
7. **TASK-015**: Verify Anthropic API setup
8. **TASK-016**: Integrate Gemini API
9. **TASK-017**: Deploy Open WebUI

### Medium Priority (P1-P2)
- Right-size over-allocated containers
- Clean local storage on all nodes
- GPU allocation for remaining GPUs
- Consolidate reverse proxies

### Future Enhancements
- High availability setup for critical services
- Enhanced backup/restore procedures
- Kubernetes migration evaluation
- Enhanced security hardening

---

## 8. CONTACT & ESCALATION

### Admin
- **Name:** Cry-Havok Inc. Administrator
- **Primary Interface:** Claude Code + Jarvis AI Hub
- **Escalation:** Complex problems → Claude Code, Quick queries → Jarvis CLI

### Knowledge Maintainers
- **Architecture Decisions:** Jarvis AI Hub + Claude Code
- **Playbook Updates:** jarvis-claude-bridge
- **Knowledge Evolution:** Automatic via AI Hub logging

---

## 9. REVISION HISTORY

| Date | Version | Changes | Author |
|------|---------|---------|--------|
| 2025-11-03 | 1.0 | Initial consolidated KB | Claude + Jarvis |
| TBD | 1.1 | Will add as decisions made | Jarvis AI Hub |

---

**Last Reviewed:** 2025-11-03
**Next Review:** 2025-11-10
**Maintenance Cycle:** Weekly review, monthly deep-dive
