# Jarvis CLI - Quick Start Guide

**For rapid onboarding and common tasks**

---

## 🚀 30-Second Setup

```bash
# Load Jarvis in your current shell
source /root/.jarvis_init.sh

# That's it! You're ready to use Jarvis
```

---

## 📋 Top 10 Most-Used Commands

```bash
# 1. Get full cluster status
jarvis status

# 2. Ask Jarvis an infrastructure question
jarvis-ai-hub ask "What containers are using GPU?"

# 3. View all optimization tasks
jarvis-ai-hub task status

# 4. View specific task details
jarvis-ai-hub task show TASK-014

# 5. Search the knowledge base
jarvis-ai-hub know "container resources"

# 6. View cluster documentation
jarvis kb

# 7. List all VMs across cluster
jarvis vms

# 8. Check AI backend routing for a query
jarvis-ai-hub route "Deploy new container?"

# 9. Show routing decision verbose
jarvis-ai-hub route --verbose "Troubleshoot GPU issue"

# 10. View command history
jarvis-ai-hub history claude 20
```

---

## ⌨️ Quick Aliases (After Loading Jarvis)

```bash
js              # Cluster status
jv              # List VMs
jkb             # View knowledge base
jt              # View tasks
jp              # View proxy config
jr              # Refresh knowledge base
```

---

## 🤖 AI Hub Main Commands

| Need | Command | Example |
|------|---------|---------|
| Ask question | `jarvis-ai-hub ask` | `jarvis-ai-hub ask "How to optimize GPU?"` |
| Show routing | `jarvis-ai-hub route` | `jarvis-ai-hub route "Deploy container"` |
| Search KB | `jarvis-ai-hub know` | `jarvis-ai-hub know "GPU allocation"` |
| View tasks | `jarvis-ai-hub task` | `jarvis-ai-hub task status` |
| Log decision | `jarvis-ai-hub decide` | `jarvis-ai-hub decide "Use VFIO for GPU 3"` |
| Edit KB | `jarvis-ai-hub kb edit` | Interactive text editor |
| View history | `jarvis-ai-hub history` | `jarvis-ai-hub history claude 50` |

---

## 📊 Task Management in 3 Steps

```bash
# Step 1: View all tasks
jarvis-ai-hub task status

# Step 2: View specific task details
jarvis-ai-hub task show TASK-014

# Step 3: Update task when complete
jarvis-ai-hub task update TASK-014 completed
```

---

## 🌐 Web Interface

```
URL:      https://jarvis.cry-havok.com
Port:     3000
User:     Havok
Password: NEon**49385390

To start locally:
  cd /root/jarvis-cli-web && npm start
  Open: http://localhost:3000
```

---

## 🔧 Troubleshooting

| Problem | Solution |
|---------|----------|
| `jarvis: command not found` | Run: `source /root/.jarvis_init.sh` |
| Outdated knowledge | Run: `jarvis-ai-hub kb edit` |
| No AI response | Check: `jarvis-ai-hub status` |
| Web won't load | Run: `cd /root/jarvis-cli-web && npm start` |

---

## 📁 Important File Locations

```
/root/bin/jarvis                           # Main CLI
/root/.jarvis_init.sh                      # Initialization
/root/.jarvis_cluster_knowledge.md         # Cluster docs
/root/.jarvis_tasks/                       # Task tracking
/root/JARVIS_CLI_DOCUMENTATION.md          # Full docs (this reference)
/root/jarvis-cli-web/                      # Web interface
```

---

## 💡 Common Workflows

### Workflow 1: Daily Cluster Check

```bash
jarvis status    # Check cluster health
jarvis vms       # List running VMs
jt               # Check task status
```

### Workflow 2: Troubleshoot Issue

```bash
jarvis-ai-hub ask "Troubleshoot Tdarr GPU issue"
# Jarvis routes to Claude Code for expert advice
```

### Workflow 3: Complete Infrastructure Task

```bash
jarvis-ai-hub task show TASK-020        # View task
# ... perform work ...
jarvis-ai-hub task update TASK-020 completed    # Mark complete
jarvis-ai-hub task note TASK-020 "Completed successfully"
```

### Workflow 4: Log Architecture Decision

```bash
jarvis-ai-hub decide "Use VFIO passthrough for Windows VM GPU"
# Decision logged to audit trail
```

---

## 🎯 Next Steps

1. **Load Jarvis:** `source /root/.jarvis_init.sh`
2. **Try a command:** `jarvis status`
3. **Ask a question:** `jarvis-ai-hub ask "How are my GPUs allocated?"`
4. **View full docs:** Read `/root/JARVIS_CLI_DOCUMENTATION.md`

---

## 📞 Quick Help

```bash
# General help
jarvis

# AI Hub help
jarvis-ai-hub help

# Ask Jarvis anything
jarvis-ai-hub ask "How do I use Jarvis?"
```

---

**Ready to use Jarvis? Start here:**

```bash
source /root/.jarvis_init.sh
jarvis status
```

---

For detailed documentation, see: `/root/JARVIS_CLI_DOCUMENTATION.md`
