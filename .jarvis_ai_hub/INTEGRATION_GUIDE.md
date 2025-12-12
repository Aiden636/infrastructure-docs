# Jarvis AI Hub - Complete Integration Guide

## Overview

The Jarvis AI Hub is a unified command center for managing your Proxmox infrastructure through multiple AI backends. It provides intelligent routing, persistent knowledge management, and decision audit trails.

```
                    You (Admin)
                        │
                        ▼
        ┌───────────────────────────────┐
        │   jarvis-ai-hub (CLI)         │
        │   Single Entry Point          │
        └───────────────┬───────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
    ┌────────┐    ┌─────────┐   ┌──────────┐
    │Knowledge│   │Router   │   │Logging   │
    │  Base   │   │Engine   │   │System    │
    └────────┘    └─────────┘   └──────────┘
        │               │            │
        └───────────────┼────────────┘
                        │
            ┌───────────┼───────────────────┬──────────┐
            │           │                   │          │
            ▼           ▼                   ▼          ▼
        ┌────────┐  ┌────────┐         ┌──────────┐ ┌──────┐
        │Jarvis  │  │Ollama  │         │  Claude  │ │Claude│
        │  CLI   │  │Local   │         │   API    │ │Code  │
        │Status  │  │LLM     │         │ (Haiku)  │ │(You) │
        └────────┘  └────────┘         └──────────┘ └──────┘
           FREE      FREE (local)      CHEAP API    LIVE SESSION
```

---

## Quick Start (5 minutes)

### 1. View Your Infrastructure Status
```bash
jarvis-ai-hub status
```
Shows cluster health, storage, and available AI backends.

### 2. Ask a Question
```bash
jarvis-ai-hub ask "How do I configure static IP on NPM?"
```
Hub analyzes your question, routes to the best AI, and shows reasoning.

### 3. See What AI Was Selected
```bash
jarvis-ai-hub route-verbose "Write a backup script for my VMs"
```
Shows which AI was selected and why.

### 4. Check Your Knowledge Base
```bash
jarvis-ai-hub know "GPU allocation"
```
Searches the centralized infrastructure knowledge base.

### 5. Manage Tasks
```bash
jarvis-ai-hub task status    # List all tasks
jarvis-ai-hub task show TASK-000  # Show specific task
jarvis-ai-hub task note TASK-000 "Insight from Claude"  # Save discoveries
```

---

## Core Concepts

### 1. Knowledge Base (`knowledge_base.md`)
A single source of truth for:
- Cluster architecture and components
- Running VMs/containers and their specs
- GPU allocation and workload mapping
- Architectural decisions and rationale
- Performance baselines
- Troubleshooting guides
- Future roadmap

**Location:** `/root/.jarvis_ai_hub/knowledge_base.md`

**How to Update:**
```bash
jarvis-ai-hub kb edit        # Edit in nano
jarvis-ai-hub kb show        # View (paged)
jarvis-ai-hub kb search gpu  # Search for term
```

### 2. Intelligent Router
Automatically selects the best AI for each task type:

| Task Type | Preferred AI | Why |
|-----------|--------------|-----|
| Simple lookups | Gemini Flash | Free tier, fast |
| Command syntax | Gemini/Ollama | Quick reference |
| Troubleshooting | Claude Code | Deep reasoning |
| Code generation | Claude Code | Best at infrastructure code |
| GPU work | Claude Code | Detailed technical guidance |
| Configuration | Claude Code | Step-by-step accuracy |
| Infrastructure planning | Claude Code | Strategic thinking |
| Automation | Claude Code | Complex logic |
| Cluster analysis | Claude Code | Pattern recognition |

**How it works:**
1. You ask a question
2. Router classifies it (simple-lookup, troubleshooting, etc.)
3. Router checks AI availability
4. Router selects primary AI or falls back to secondary
5. Router logs the decision

### 3. Decision Audit Trail
Every major decision is logged with:
- What was decided
- Why it was decided
- Which AI provided guidance
- Implementation status
- Date and timestamp

**View decisions:**
```bash
jarvis-ai-hub history decisions
```

### 4. Multi-AI Backend Integration

**Currently Available:**
- **Gemini Flash API** - Free tier (1500/day), fast, good for simple tasks
- **Claude Haiku API** - Cheap ($0.25/MTok), good reasoning
- **Claude Code** - This current session, premium reasoning
- **Jarvis CLI** - Quick cluster status commands
- **Ollama** - Local LLM (TASK-014, free, offline capable)

**Future:**
- **OpenCode** - When integrated, specialized for infrastructure automation

---

## Detailed Workflows

### Workflow 1: Implementing a Task from Your Playbook

```bash
# 1. See what you need to do
jarvis-ai-hub task show TASK-001
# Shows full task details (problem, steps, validation)

# 2. Ask Claude Code for help
jarvis-ai-hub ask "Walk me through TASK-001 step by step"
# Routes to Claude Code (complex infrastructure work)
# Gets detailed implementation guidance

# 3. As you implement, save insights
jarvis-ai-hub task note TASK-001 "GPU driver installation: used version 580.82.02 to match host"

# 4. After successful implementation
jarvis-ai-hub task update TASK-001 completed

# 5. Knowledge base is now enriched with real-world experience
```

### Workflow 2: Troubleshooting a Problem

```bash
# 1. Search knowledge base for similar issues
jarvis-ai-hub know "GPU not detected"
# Shows troubleshooting guides from KB

# 2. If KB doesn't help, ask your AI
jarvis-ai-hub ask "GPU shows in nvidia-smi on host but not in container"
# Routes to Claude Code (complex troubleshooting)

# 3. Follow the steps and save what worked
jarvis-ai-hub task note TASK-001 "Fixed GPU: missing lxc.cgroup2.devices.allow rules"

# 4. Later, edit KB to add this solution
jarvis-ai-hub kb edit
# Add under "Troubleshooting & Lessons Learned"
```

### Workflow 3: Making an Architectural Decision

```bash
# 1. Ask for analysis
jarvis-ai-hub ask "Should we use Traefik or NPM as primary reverse proxy?"
# Routes to Claude Code (decision-making)

# 2. Log the decision
jarvis-ai-hub decide "Using NPM as primary, Traefik for container auto-discovery"

# 3. Edit the decision log to add full context
nano /root/.jarvis_ai_hub/decision_log.md
# Fill in AI System, Context, Rationale, Implementation status

# 4. Update knowledge base with architectural decision
jarvis-ai-hub kb edit
# Add section under "ARCHITECTURAL DECISIONS"

# 5. Future you has full reasoning trail
```

### Workflow 4: Monitoring Cluster Health

```bash
# Quick status check (uses Jarvis CLI)
jarvis-ai-hub status

# More details
jarvis-ai-hub know "performance baselines"

# Ask for optimization recommendations
jarvis-ai-hub ask "Based on my cluster, what optimizations should I prioritize?"
# Routes to Claude Code for strategic analysis
```

---

## File Structure

```
/root/.jarvis_ai_hub/
├── knowledge_base.md          ← Unified infrastructure KB (main reference)
├── router.sh                  ← Intelligent routing engine
├── decision_log.md            ← Architecture decisions audit trail
├── router_decisions.log       ← Routing decisions log (auto-generated)
├── context.json               ← Context database (machine-readable)
├── INTEGRATION_GUIDE.md       ← This file
└── README.md                  ← Quick reference

/root/bin/
├── jarvis-ai-hub              ← Main CLI tool
├── jarvis-claude-bridge       ← Task playbook integration
└── jarvis                     ← Original Jarvis CLI
```

---

## AI Backend Configuration

### Gemini API (Free Tier)
**Status:** Ready if configured in `.bashrc`

```bash
# Check if configured
echo $GOOGLE_AI_API_KEY

# Get free API key at: https://aistudio.google.com/app/apikey

# Add to ~/.bashrc
export GOOGLE_AI_API_KEY="your-key-here"
source ~/.bashrc

# Test
curl https://generativelanguage.googleapis.com/v1beta/models?key=$GOOGLE_AI_API_KEY
```

### Claude Haiku API (Cheap)
**Status:** Ready if configured in `.bashrc`

```bash
# Check if configured
echo $ANTHROPIC_API_KEY

# Requires funds added to Anthropic account at: https://console.anthropic.com

# Add to ~/.bashrc (if not already there)
export ANTHROPIC_API_KEY="sk-ant-XXXXXXXXX"
source ~/.bashrc

# Test
test-anthropic-api
```

### Claude Code (Current Session)
**Status:** Always available (you, right now!)

Just ask me questions directly in this session.

### Ollama (Local LLM)
**Status:** Not deployed yet (TASK-014)

Will be available after:
```bash
# TASK-014 implementation
# Deploys on VM 107 with GPU #3
# Will be accessible at: http://192.168.1.107:11434
```

---

## Advanced: Router Configuration

The router automatically classifies queries. Customize classifications:

Edit `/root/.jarvis_ai_hub/router.sh` and modify the `TASK_WEIGHTS` array:

```bash
declare -A TASK_WEIGHTS=(
    ["simple-lookup"]="gemini|ollama|claude-haiku"
    ["troubleshooting"]="claude-code|claude-haiku|ollama"
    # ... add custom classifications
)
```

**Syntax:** `"task-type"="primary-ai|secondary-ai|tertiary-ai"`

Each AI tried in order until one succeeds. Add your own task types!

---

## Advanced: Knowledge Base Management

### Adding New Knowledge

```bash
# Edit directly
jarvis-ai-hub kb edit

# Structure sections with headers:
## New Section Title
Content here with [links and references]

### Subsection
More details
```

### Searching the KB

```bash
# Simple search
jarvis-ai-hub know "search term"

# View entire section (in paged viewer)
jarvis-ai-hub kb show
```

### Keeping KB Current

**Monthly maintenance:**
```bash
# 1. Review what changed this month
jarvis-ai-hub history

# 2. Update KB with lessons learned
jarvis-ai-hub kb edit

# 3. Log any new decisions
jarvis-ai-hub decide "Decision title"

# 4. Validate structure
jarvis-ai-hub kb validate
```

---

## Scenario Examples

### Example 1: Fix GPU Not Working
```bash
# 1. Search for similar issues
jarvis-ai-hub know "GPU not detected container"

# 2. If KB has solution, try it
# 3. If not, ask Claude
jarvis-ai-hub ask "GPU showing in host but not container"
# → Routes to Claude Code for troubleshooting

# 4. Follow steps, verify nvidia-smi works
# 5. Save the solution
jarvis-ai-hub task note TASK-001 "Fixed: Added lxc.cgroup2.devices.allow rules"

# 6. If this is new knowledge, update KB
jarvis-ai-hub kb edit
# Add to "Troubleshooting & Lessons Learned"

# For next person (or future you), it's in the KB!
```

### Example 2: Implement TASK-002 (Create Plex)
```bash
# 1. Show the task
jarvis-ai-hub task show TASK-002

# 2. Ask for implementation help
jarvis-ai-hub ask "Walk me through TASK-002 implementation, but I want to use a full VM not LXC"
# → Routes to Claude Code (complex infrastructure decision)

# 3. Get detailed guidance, ask follow-up questions

# 4. Save architectural decision
jarvis-ai-hub decide "Using full Proxmox VM for Plex instead of LXC for better compatibility"

# 5. Implement and log progress
jarvis-ai-hub task note TASK-002 "VM 106 created with 4c, 8GB RAM, GPU #0 passthrough"

# 6. After completion
jarvis-ai-hub task update TASK-002 completed

# 7. KB now has real implementation details, not just theory
```

### Example 3: Right-Size VMs (TASK-006)
```bash
# 1. Understand the problem
jarvis-ai-hub task show TASK-006

# 2. Ask for guidance
jarvis-ai-hub ask "Create a monitoring approach for right-sizing TASK-006"
# → Routes to Claude Code (planning, optimization)

# 3. Implement monitoring scripts, collect 7 days data

# 4. Ask for recommendations
jarvis-ai-hub ask "Based on these metrics, what should I right-size each container to?"
# Provide your collected metrics

# 5. Implement one change at a time
jarvis-ai-hub task note TASK-006 "Reduced tdarr from 20c to 4c, monitoring for 48h"

# 6. Confirm stable performance
jarvis-ai-hub task note TASK-006 "Tdarr stable at 4c/4GB. Freeing 16c/12GB cluster-wide"

# 7. Document the methodology
jarvis-ai-hub kb edit
# Add right-sizing procedures to KB
```

---

## Integration with Existing Tools

### With jarvis-claude-bridge (Task Playbook)
The hub commands `task show`, `task note`, `task update` all proxy to jarvis-claude-bridge:

```bash
jarvis-ai-hub task show TASK-000
# Same as: jarvis-claude show TASK-000

jarvis-ai-hub task note TASK-000 "insight"
# Same as: jarvis-claude note TASK-000 "insight"
```

### With Jarvis CLI
Hub status calls Jarvis CLI commands:

```bash
jarvis-ai-hub status
# Uses: pvecm status, pvesm status (from Jarvis)
```

### With Claude Code (This Session)
Ask me anything:
```bash
jarvis-ai-hub ask "How do I X?"
# Shows routing recommendation, then you ask me directly
```

---

## Cost Optimization Strategy

```
Monthly AI Budget: $0-5

Allocation (by task type):
  Simple queries (40%)     → Gemini Flash (FREE)
  Medium complexity (40%)  → Claude Haiku ($0.25/MTok) = ~$1-2
  Complex work (20%)       → Claude Code (this session) = $0
  Offline work (optional)  → Ollama (FREE)

Result: Full AI coverage for ~$1-3/month
```

---

## Next Steps

### 1. Immediate (Today)
- ✅ Hub is ready to use
- Start using `jarvis-ai-hub ask` for questions
- Save insights with `jarvis-ai-hub task note`
- Review KB with `jarvis-ai-hub kb show`

### 2. This Week
- Update KB with your infrastructure details
- Log architectural decisions
- Test router with various query types
- Start implementing playbook tasks with hub guidance

### 3. This Month
- Complete TASK-014 (Ollama deployment)
- Complete TASK-015 (Anthropic API)
- Complete TASK-016 (Gemini API)
- Add all AI backends to routing
- Enrich KB with real experiences

### 4. Future: OpenCode Integration
When ready to add OpenCode:
```bash
jarvis-ai-hub config add-backend opencode
# Will integrate into router and weighting system
```

---

## Troubleshooting

### Hub command not found
```bash
# Ensure it's in PATH
ls -l /root/bin/jarvis-ai-hub

# Add to PATH if needed
echo 'export PATH="/root/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

### Router not finding AI
```bash
# Check backend status
jarvis-ai-hub status

# Verify environment variables
echo $GOOGLE_AI_API_KEY
echo $ANTHROPIC_API_KEY

# If missing, add to ~/.bashrc and reload
source ~/.bashrc
```

### Knowledge base corrupted
```bash
# Backup and validate
cp /root/.jarvis_ai_hub/knowledge_base.md ~/knowledge_base.backup

# Check structure
jarvis-ai-hub kb validate
```

---

## Support

For issues with the hub, ask Claude Code directly:
```bash
jarvis-ai-hub ask "I'm having trouble with [issue]"
```

For infrastructure questions:
```bash
jarvis-ai-hub ask "How do I [task]?"
```

For knowledge base updates:
```bash
jarvis-ai-hub kb edit
```

---

**Last Updated:** 2025-11-03
**Hub Version:** 1.0
**Maintained By:** Jarvis AI Hub + Claude Code
