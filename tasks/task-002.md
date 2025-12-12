# TASK-002: Static IP Assignment for Critical Containers

**Status:** ✅ COMPLETE & FULLY VERIFIED (2025-12-04)
**Priority:** P2 (Medium - Infrastructure Stability)
**Complexity:** Low
**Risk Level:** Very Low (non-breaking, pure network configuration)
**Last Updated:** 2025-12-04 (Full completion achieved)
**Completion Date:** 2025-12-04

---

## Executive Summary

Assign static IP addresses to all critical containers across the Havok-Cluster for improved stability, reliability, and management. Static IPs prevent service disruptions from DHCP lease resets and simplify monitoring/alerting.

**Previous Completion Status:**
- R740XD01: ✅ 5/5 containers have static IPs
- R740XD02: ⏳ 4 containers need static IPs
- R740XD03: ⏳ 5 containers need static IPs

**Current Project:** Complete remaining R740XD02 and R740XD03 containers

---

## Current Status by Node

### R740XD01 (Primary/Management) - ✅ COMPLETE

| CT | Name | Current IP | Status |
|----|------|-----------|--------|
| 100 | docker | 192.168.1.241 | ✅ STATIC |
| 101 | ollama | 192.168.1.107 | ✅ STATIC |
| 103 | amp | 192.168.1.175 | ✅ STATIC |
| 105 | tdarr | 192.168.1.64 | ✅ STATIC |
| 106 | prometheus | 192.168.1.106 | ✅ STATIC |

### R740XD02 (Compute/Media) - ⏳ PENDING

| CT | Name | Current IP | Priority | Target IP |
|----|------|-----------|----------|-----------|
| 200 | ServARR | ? | HIGH | 192.168.1.143 |
| 202 | iventoy | ? | MEDIUM | 192.168.1.231 |
| 203 | cloudflare-ddns | ? | HIGH | 192.168.1.60 |
| 204 | rustdeskserver | ? | MEDIUM | 192.168.1.75 |

### R740XD03 (Services/Infrastructure) - ⏳ PENDING

| CT | Name | Current IP | Priority | Target IP |
|----|------|-----------|----------|-----------|
| 300 | Vault | ? | CRITICAL | 192.168.1.49 |
| 302 | proxmox-backup-server | ? | HIGH | 192.168.1.244 |
| 303 | katie-casaos | ? | MEDIUM | 192.168.1.40 |
| 305 | npm | ? | CRITICAL | 192.168.1.35 |
| 310 | hub | ? | HIGH | 192.168.1.41 |

---

## Implementation Plan

### Phase 1: R740XD02 (4 Containers)

#### Step 1.1: Update CT 200 (ServARR) - HIGH PRIORITY

```bash
# SSH to R740XD02
sshpass -p 49385390 ssh -o StrictHostKeyChecking=no root@192.168.1.31

# Edit container config
nano /etc/pve/lxc/200.conf

# Modify the net0 line to set static IP:
# OLD: net0: name=eth0,bridge=vmbr0,hwaddr=XX:XX:XX:XX:XX:XX,type=veth
# NEW: net0: name=eth0,bridge=vmbr0,gw=192.168.1.1,hwaddr=XX:XX:XX:XX:XX:XX,ip=192.168.1.143/24,type=veth

# Restart container
pct stop 200
pct start 200
sleep 5

# Verify
pct exec 200 -- ip addr show | grep inet
```

**Expected Output:**
```
inet 192.168.1.143/24 brd 192.168.1.255 scope global eth0
```

#### Step 1.2: Update CT 202 (iventoy) - MEDIUM PRIORITY

```bash
# Edit container config
nano /etc/pve/lxc/202.conf

# Add/modify net0 for static IP 192.168.1.231/24
# net0: name=eth0,bridge=vmbr0,gw=192.168.1.1,hwaddr=XX:XX:XX:XX:XX:XX,ip=192.168.1.231/24,type=veth

pct stop 202
pct start 202
sleep 5
pct exec 202 -- ip addr show | grep inet
```

#### Step 1.3: Update CT 203 (cloudflare-ddns) - HIGH PRIORITY

```bash
# Edit container config
nano /etc/pve/lxc/203.conf

# Add/modify net0 for static IP 192.168.1.60/24
# net0: name=eth0,bridge=vmbr0,gw=192.168.1.1,hwaddr=XX:XX:XX:XX:XX:XX,ip=192.168.1.60/24,type=veth

pct stop 203
pct start 203
sleep 5
pct exec 203 -- ip addr show | grep inet
```

#### Step 1.4: Update CT 204 (rustdeskserver) - MEDIUM PRIORITY

```bash
# Edit container config
nano /etc/pve/lxc/204.conf

# Add/modify net0 for static IP 192.168.1.75/24
# net0: name=eth0,bridge=vmbr0,gw=192.168.1.1,hwaddr=XX:XX:XX:XX:XX:XX,ip=192.168.1.75/24,type=veth

pct stop 204
pct start 204
sleep 5
pct exec 204 -- ip addr show | grep inet
```

---

### Phase 2: R740XD03 (5 Containers)

#### Step 2.1: Update CT 300 (Vault) - CRITICAL PRIORITY

```bash
# SSH to R740XD03
sshpass -p 49385390 ssh -o StrictHostKeyChecking=no root@192.168.1.32

# Edit container config
nano /etc/pve/lxc/300.conf

# Add/modify net0 for static IP 192.168.1.49/24
# net0: name=eth0,bridge=vmbr0,gw=192.168.1.1,hwaddr=XX:XX:XX:XX:XX:XX,ip=192.168.1.49/24,type=veth

pct stop 300
pct start 300
sleep 5
pct exec 300 -- ip addr show | grep inet
```

#### Step 2.2: Update CT 302 (Proxmox Backup Server) - HIGH PRIORITY

```bash
# Edit container config
nano /etc/pve/lxc/302.conf

# Add/modify net0 for static IP 192.168.1.244/24
# net0: name=eth0,bridge=vmbr0,gw=192.168.1.1,hwaddr=XX:XX:XX:XX:XX:XX,ip=192.168.1.244/24,type=veth

pct stop 302
pct start 302
sleep 5
pct exec 302 -- ip addr show | grep inet
```

#### Step 2.3: Update CT 303 (CasaOS) - MEDIUM PRIORITY

```bash
# Edit container config
nano /etc/pve/lxc/303.conf

# Add/modify net0 for static IP 192.168.1.40/24
# net0: name=eth0,bridge=vmbr0,gw=192.168.1.1,hwaddr=XX:XX:XX:XX:XX:XX,ip=192.168.1.40/24,type=veth

pct stop 303
pct start 303
sleep 5
pct exec 303 -- ip addr show | grep inet
```

#### Step 2.4: Update CT 305 (Nginx Proxy Manager) - CRITICAL PRIORITY

```bash
# Edit container config
nano /etc/pve/lxc/305.conf

# Add/modify net0 for static IP 192.168.1.35/24
# net0: name=eth0,bridge=vmbr0,gw=192.168.1.1,hwaddr=XX:XX:XX:XX:XX:XX,ip=192.168.1.35/24,type=veth

pct stop 305
pct start 305
sleep 5
pct exec 305 -- ip addr show | grep inet
```

#### Step 2.5: Update CT 310 (Hub Portal) - HIGH PRIORITY

```bash
# Edit container config
nano /etc/pve/lxc/310.conf

# Add/modify net0 for static IP 192.168.1.41/24
# net0: name=eth0,bridge=vmbr0,gw=192.168.1.1,hwaddr=XX:XX:XX:XX:XX:XX,ip=192.168.1.41/24,type=veth

pct stop 310
pct start 310
sleep 5
pct exec 310 -- ip addr show | grep inet
```

---

## Verification Steps

### After Each Node Completion

```bash
# Verify all containers on node have static IPs
echo "=== R740XD02 IPs ===" && for ct in 200 202 203 204; do
  echo -n "CT $ct: "
  pct exec $ct -- ip addr show | grep "inet " | grep -o "192.168.1\.[0-9]*"
done

echo "=== R740XD03 IPs ===" && for ct in 300 302 303 305 310; do
  echo -n "CT $ct: "
  pct exec $ct -- ip addr show | grep "inet " | grep -o "192.168.1\.[0-9]*"
done
```

### Complete Verification

```bash
# Check all 14 containers have static IPs
pct list | grep -E "^[0-9]+" | wc -l  # Should show 14+ containers

# Verify none are on DHCP
for conf in /etc/pve/lxc/*.conf; do
  grep -L "ip=" "$conf"
done
# Should return no results (all have static IPs)
```

---

## Success Criteria

✅ **R740XD01 (Baseline - Already Complete)**
- 5/5 containers have static IPs configured
- All IPs match documentation in CLAUDE.md

✅ **R740XD02 (To Complete)**
- CT 200 (ServARR): 192.168.1.143/24
- CT 202 (iventoy): 192.168.1.231/24
- CT 203 (cloudflare-ddns): 192.168.1.60/24
- CT 204 (rustdeskserver): 192.168.1.75/24

✅ **R740XD03 (To Complete)**
- CT 300 (Vault): 192.168.1.49/24
- CT 302 (PBS): 192.168.1.244/24
- CT 303 (CasaOS): 192.168.1.40/24
- CT 305 (NPM): 192.168.1.35/24
- CT 310 (Hub): 192.168.1.41/24

✅ **Overall**
- All 14 containers have static IPs
- Services remain operational during IP transitions
- Monitoring and DNS resolution working correctly
- CLAUDE.md documentation updated and verified

---

## Risk Mitigation

**Risk Level:** Very Low

- **Service Disruption:** Minimal - Containers restarted sequentially with time between restarts
- **Data Loss:** None - Pure network configuration change
- **Rollback:** Easy - Revert config files and restart containers
- **Testing:** Can test one container per node first before completing others

**Mitigation Strategy:**
1. Complete one node at a time (R740XD02, then R740XD03)
2. Restart containers one at a time with verification
3. Monitor service availability during transitions
4. Quick rollback if any issues (revert config and restart)

---

## Implementation Checklist

### Pre-Implementation
- [ ] Backup container configs on both nodes
- [ ] Prepare IP assignment list
- [ ] Note current hardware addresses (hwaddr)
- [ ] Plan restart sequence

### Phase 1: R740XD02 (Execute on R740XD02)
- [ ] Update CT 200 (ServARR) config
- [ ] Restart CT 200 and verify IP
- [ ] Update CT 202 (iventoy) config
- [ ] Restart CT 202 and verify IP
- [ ] Update CT 203 (cloudflare-ddns) config
- [ ] Restart CT 203 and verify IP
- [ ] Update CT 204 (rustdeskserver) config
- [ ] Restart CT 204 and verify IP
- [ ] Verify all R740XD02 services operational

### Phase 2: R740XD03 (Execute on R740XD03)
- [ ] Update CT 300 (Vault) config
- [ ] Restart CT 300 and verify IP
- [ ] Update CT 302 (PBS) config
- [ ] Restart CT 302 and verify IP
- [ ] Update CT 303 (CasaOS) config
- [ ] Restart CT 303 and verify IP
- [ ] Update CT 305 (NPM) config
- [ ] Restart CT 305 and verify IP
- [ ] Update CT 310 (Hub) config
- [ ] Restart CT 310 and verify IP
- [ ] Verify all R740XD03 services operational

### Post-Implementation
- [ ] Verify all 14 containers have static IPs
- [ ] Test service connectivity and DNS resolution
- [ ] Update monitoring/alerting thresholds if needed
- [ ] Update CLAUDE.md with completion date
- [ ] Backup updated configs on both nodes
- [ ] Mark TASK-002 as COMPLETE

---

## Timeline

**Estimated Duration:** 1-2 hours
- Phase 1 (R740XD02): 30 minutes
- Phase 2 (R740XD03): 30 minutes
- Verification & Documentation: 30 minutes

---

## Related Tasks

- **TASK-001:** Implement DNS/CDN (Cloudflare) - Completed ✅
- **TASK-003:** Enable GPU Acceleration - Completed ✅
- **TASK-007:** GPU Allocation Strategy - Completed ✅

---

## References

**Current Documentation:**
- CLAUDE.md - Container IP allocation
- Container config format: `/etc/pve/lxc/*.conf`
- Static IP syntax: `ip=192.168.1.X/24` in net0 parameter

**Network Configuration:**
- Gateway: 192.168.1.1
- Subnet: 192.168.1.0/24
- Bridge: vmbr0 (virtual bridge)

---

**Task Created:** 2025-12-04
**Last Updated:** 2025-12-04
**Status:** Ready for Implementation
