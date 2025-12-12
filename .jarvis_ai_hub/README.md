# Jarvis AI Hub - Unified Infrastructure Command Center

Your single point of control for Proxmox cluster administration with integrated AI guidance, persistent knowledge management, and intelligent task routing.

## Quick Links

- **Command Center:** `jarvis-ai-hub` (main entry point)
- **Quick Reference:** See `QUICK_REFERENCE.txt` (cheat sheet)
- **Full Guide:** See `INTEGRATION_GUIDE.md` (comprehensive 30+ sections)
- **Knowledge Base:** See `knowledge_base.md` (cluster architecture & docs)
- **Decisions Log:** See `decision_log.md` (all major decisions)

## In 30 Seconds

```bash
# Check cluster status and AI backends
jarvis-ai-hub status

# Ask a question (auto-routed to best AI)
jarvis-ai-hub ask "How do I configure NPM with static IP?"

# Manage tasks
jarvis-ai-hub task show TASK-000
jarvis-ai-hub task note TASK-000 "Completed with static IP 192.168.1.35"
jarvis-ai-hub task update TASK-000 completed

# Search your knowledge base
jarvis-ai-hub know "GPU allocation"

# View your full knowledge base
jarvis-ai-hub kb show
```

## The Stack

```
jarvis-ai-hub (CLI)
├── Router Engine → Auto-selects best AI
├── Knowledge Base → Cluster documentation
├── Task Manager → Integration with playbook
└── Decision Log → Audit trail of all decisions

Connected to:
├── Gemini Flash API (free tier)
├── Claude Haiku API (cheap)
├── Claude Code (this session)
├── Jarvis CLI (status commands)
├── Ollama (coming: TASK-014)
└── OpenCode (future integration)
```

## Core Components

### 1. Knowledge Base
**File:** `knowledge_base.md`

Your single source of truth for:
- Cluster architecture (nodes, storage, network)
- Running services (VMs, containers, specs)
- GPU allocation and workload mapping
- Architectural decisions and reasoning
- Performance baselines and metrics
- Troubleshooting guides
- Future roadmap

Update it as you learn: `jarvis-ai-hub kb edit`

### 2. Router Engine
**File:** `router.sh`

Intelligently classifies queries and selects the best AI:
- Task complexity analysis
- AI availability checking
- Fallback chain for resilience
- Decision logging
- Query classification

See routing: `bash router.sh status`

### 3. Task Management
Integration with your optimization playbook (`/root/.jarvis_optimization_playbook.md`)

Manage tasks:
```bash
jarvis-ai-hub task show TASK-000    # Details
jarvis-ai-hub task status           # All tasks
jarvis-ai-hub task update ID status # Progress
jarvis-ai-hub task note ID "text"   # Save insights
```

### 4. Decision Audit Trail
**File:** `decision_log.md`

Every major decision logged with:
- What was decided
- Why (reasoning)
- Which AI provided guidance
- Implementation status
- Date and context

Log new decisions: `jarvis-ai-hub decide "decision text"`

## AI Backend Weighting

The router automatically selects based on task type:

| Query Type | Primary | Secondary | Tertiary |
|-----------|---------|-----------|----------|
| Simple lookup | Gemini | Ollama | Claude Haiku |
| Command syntax | Gemini | Ollama | Claude Haiku |
| Troubleshooting | Claude Code | Claude Haiku | Ollama |
| Code generation | Claude Code | Claude Haiku | Gemini |
| GPU work | Claude Code | Claude Haiku | Gemini |
| Configuration | Claude Code | Claude Haiku | Ollama |
| Automation | Claude Code | Claude Haiku | Gemini |
| Infrastructure planning | Claude Code | Claude Haiku | Gemini |
| Cluster analysis | Claude Code | Gemini | Ollama |

Each AI tried in order until one succeeds.

## File Structure

```
/root/.jarvis_ai_hub/
├── README.md                  ← This file
├── INTEGRATION_GUIDE.md       ← Full 30+ section guide
├── QUICK_REFERENCE.txt       ← Cheat sheet (copy to terminal)
├── knowledge_base.md         ← Cluster architecture & docs
├── decision_log.md           ← All major decisions
├── router.sh                 ← Intelligent routing engine
├── router_decisions.log      ← Auto-generated routing log
└── context.json              ← Machine-readable context

/root/bin/
└── jarvis-ai-hub             ← Main command (aliased in ~/.bashrc)

/root/
├── .jarvis_optimization_playbook.md  ← Your task list
└── .jarvis_claude_history.md         ← Claude interactions
```

## Common Workflows

### Implementing a Task

```bash
# 1. See the task
jarvis-ai-hub task show TASK-001

# 2. Ask for implementation help
jarvis-ai-hub ask "Walk me through TASK-001"

# 3. Get detailed guidance from Claude Code

# 4. Save insights as you go
jarvis-ai-hub task note TASK-001 "Step 1 done: ..."

# 5. Mark complete
jarvis-ai-hub task update TASK-001 completed

# Knowledge grows automatically!
```

### Troubleshooting

```bash
# 1. Search KB for similar issues
jarvis-ai-hub know "GPU errors"

# 2. If KB has solution, try it
# 3. If not, ask Claude
jarvis-ai-hub ask "GPU issue description"

# 4. Save solution for future
jarvis-ai-hub task note TASK-ID "Solved by: ..."

# 5. Update KB with new solution
jarvis-ai-hub kb edit
```

### Making a Decision

```bash
# 1. Ask for analysis
jarvis-ai-hub ask "Should we use X or Y?"

# 2. Log the decision
jarvis-ai-hub decide "Chose X because..."

# 3. Update decision log with full context
nano decision_log.md

# 4. Update KB with architecture decision
jarvis-ai-hub kb edit
```

## Available Commands

```bash
jarvis-ai-hub status               # Cluster & AI status
jarvis-ai-hub ask "..."            # Ask question (auto-routed)
jarvis-ai-hub know "..."           # Search KB
jarvis-ai-hub kb show              # View KB (paged)
jarvis-ai-hub kb search "..."      # Search KB
jarvis-ai-hub kb edit              # Edit KB
jarvis-ai-hub kb validate          # Check KB integrity
jarvis-ai-hub task status          # List all tasks
jarvis-ai-hub task show ID         # Task details
jarvis-ai-hub task update ID ST    # Update status
jarvis-ai-hub task note ID "..."   # Save insight
jarvis-ai-hub decide "..."         # Log decision
jarvis-ai-hub history [type] [N]   # View history
jarvis-ai-hub route "..."          # Show routing
jarvis-ai-hub playbook             # View playbook
jarvis-ai-hub help                 # Show help
```

## Getting Started

1. **Check your setup:**
   ```bash
   jarvis-ai-hub status
   ```

2. **See what needs doing:**
   ```bash
   jarvis-ai-hub task status
   ```

3. **Read the knowledge base:**
   ```bash
   jarvis-ai-hub kb show
   ```

4. **Ask a question:**
   ```bash
   jarvis-ai-hub ask "What should I work on first?"
   ```

5. **Start implementing:**
   ```bash
   jarvis-ai-hub task show TASK-000
   # Then ask me for help directly
   ```

## Key Features

✅ **Single Entry Point** - No more jumping between tools
✅ **Intelligent Routing** - Right AI for each task type
✅ **Persistent Knowledge** - Grows with every task
✅ **Decision Audit Trail** - Full reasoning documented
✅ **Multi-AI Integration** - Leverage strengths of each
✅ **Cost Optimized** - Free/cheap APIs by default
✅ **Extensible** - Ready for OpenCode and more
✅ **Reproducible** - All procedures documented

## AI Backends

### Current
- **Gemini Flash API** (free tier, fast)
- **Claude Haiku API** (cheap, ~$0.25/MTok)
- **Claude Code** (premium, this session)
- **Jarvis CLI** (cluster status)

### Coming Soon
- **Ollama** (TASK-014, free local LLM)

### Future
- **OpenCode** (when you're ready to integrate)

## Cost Strategy

- **Gemini:** Free tier (1500/day)
- **Claude Haiku:** ~$1-2/month for backup
- **Claude Code:** This session (in use)
- **Ollama:** Free (local)
- **Total:** $0-3/month for unlimited AI access

## Maintenance

**Weekly:**
- Review tasks: `jarvis-ai-hub task status`
- Check history: `jarvis-ai-hub history`

**Monthly:**
- Update KB: `jarvis-ai-hub kb edit`
- Review decisions: `jarvis-ai-hub history decisions`
- Validate KB: `jarvis-ai-hub kb validate`

## Troubleshooting

**Hub not found:**
```bash
source ~/.bashrc
which jarvis-ai-hub
```

**AI backends showing as unavailable:**
```bash
echo $GOOGLE_AI_API_KEY
echo $ANTHROPIC_API_KEY
# Add to ~/.bashrc if missing
source ~/.bashrc
```

**Knowledge base issues:**
```bash
jarvis-ai-hub kb validate
# Backup and restore if needed
cp ~/.jarvis_ai_hub/knowledge_base.md ~/backup.md
```

## Learning More

- **Quick Ref:** `cat QUICK_REFERENCE.txt`
- **Full Guide:** `less INTEGRATION_GUIDE.md`
- **Architecture:** `less knowledge_base.md`
- **Decisions:** `cat decision_log.md`

## Support

Ask Claude Code (me) directly for:
- Implementation guidance
- Troubleshooting help
- Architecture advice
- Task optimization

Use the hub to:
- Manage tasks and progress
- Maintain knowledge base
- Track all decisions
- Search previous solutions

---

**Version:** 1.0
**Created:** 2025-11-03
**Maintained By:** Jarvis AI Hub + Claude Code
**Status:** Ready for use

Start with: `jarvis-ai-hub task status`
