# Havok Cluster Infrastructure Documentation

Comprehensive documentation, code, and configuration for the Havok-Cluster Proxmox infrastructure.

## Contents

- **CLAUDE.md** - Primary cluster context and infrastructure overview
- **JARVIS_CLI_DOCUMENTATION.md** - Complete Jarvis CLI reference guide
- **JARVIS_CLI_QUICK_START.md** - Quick start and command cheat sheet
- **bin/** - Jarvis CLI tools and scripts
- **jarvis-cli-web/** - Jarvis web interface (Express.js)
- **.jarvis_ai_hub/** - AI services integration and configuration
- **tasks/** - Modular infrastructure optimization task system
- **audit-reports/** - Cluster health audit history
- **archived/** - Session notes and implementation guides

## Quick Links

- Cluster Overview: See CLAUDE.md
- CLI Tools: bin/jarvis, bin/jarvis-ai-hub, bin/jarvis-config, etc.
- Task System: tasks/ directory contains all infrastructure optimization tasks
- AI Services: .jarvis_ai_hub/ contains routing and integration documentation

## Infrastructure Summary

**Proxmox 3-Node Cluster:**
- Node 1 (R740XD01): Docker, Monitoring, AI services (5 containers)
- Node 2 (R740XD02): Media management and streaming (5 containers)
- Node 3 (R740XD03): Core infrastructure and services (5 containers)

**Storage:**
- Ceph distributed storage: 44 TiB (8.3 TiB used)
- VM Windows 11: GPU-accelerated on Node 1

**AI Services:**
- Ollama (GPU-accelerated local LLM)
- Open WebUI (multi-AI interface)
- Jarvis CLI (infrastructure management)
- Claude, Gemini, and local model integration

## Getting Started

1. Read CLAUDE.md for cluster overview
2. Check JARVIS_CLI_QUICK_START.md for CLI commands
3. Review task system in tasks/ for infrastructure work
4. Use .jarvis_ai_hub/ configuration for AI integration

## Last Updated

2025-12-11 - Initial archival and documentation consolidation

