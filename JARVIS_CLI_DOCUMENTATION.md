# Jarvis CLI - Complete Documentation

**Version:** 1.0
**Last Updated:** 2025-12-04
**Status:** Production (Havok-Cluster)
**Proxy:** jarvis.cry-havok.com

---

## 📌 Overview

Jarvis CLI is a comprehensive infrastructure management and automation framework for the Havok-Cluster (3-node Proxmox VE cluster). It provides unified access to cluster administration, AI-powered decision making, task tracking, and infrastructure optimization capabilities.

### Key Features

- **Unified CLI Interface** - Single entry point for all cluster operations
- **Intelligent AI Routing** - Automatically selects optimal AI backend (Claude, Gemini, Ollama)
- **Persistent Knowledge Base** - Cluster architecture documentation with version control
- **Task Management System** - Track and manage infrastructure optimization tasks
- **Web Dashboard** - Express.js-based REST API and web interface
- **Decision Audit Trail** - Log all major architectural decisions for governance
- **Multi-Backend Support** - Integrates Claude Code, Claude Haiku API, Gemini, and local Ollama LLM

---

## 🏗️ Architecture Overview

### Directory Structure

```
/root/
├── bin/
│   ├── jarvis                          # Main CLI entry point (wrapper)
│   ├── jarvis-ai-hub                   # AI hub command center
│   ├── jarvis-claude-bridge            # Claude task integration
│   └── claude-sync-context             # Context synchronization utility
│
├── .jarvis_init.sh                     # Initialization script (sourced by .bashrc)
│
├── .jarvis_ai_hub/                     # AI hub core directory
│   ├── README.md                       # Hub overview documentation
│   ├── INTEGRATION_GUIDE.md            # Comprehensive integration guide (30+ sections)
│   ├── QUICK_REFERENCE.txt             # Command cheat sheet
│   ├── knowledge_base.md               # Cluster architecture documentation
│   ├── decision_log.md                 # Audit trail of decisions
│   ├── context.json                    # Machine-readable context database
│   ├── router.sh                       # Intelligent routing engine
│   ├── router_decisions.log            # Routing decision history
│   └── STARTUP.txt                     # Startup and initialization guide
│
├── .jarvis_tasks/                      # Modular task tracking system
│   ├── README.md                       # Task index and navigation
│   ├── tasks/                          # Individual task files (task-NNN.md)
│   ├── archive/                        # Completed tasks reference
│   └── proposed/                       # Proposed new tasks
│
├── jarvis-cli-web/                     # Node.js web interface
│   ├── app.js                          # Express.js backend (32.6KB)
│   ├── package.json                    # Dependencies
│   ├── public/                         # Web frontend
│   │   ├── index.html                  # Dashboard
│   │   ├── tasks.html                  # Task management page
│   │   ├── audit.html                  # Audit system page
│   │   ├── login.html                  # Authentication
│   │   ├── app.js                      # Frontend JavaScript
│   │   ├── audit.js                    # Audit system JS
│   │   └── tasks.js                    # Tasks management JS
│   └── node_modules/                   # npm dependencies
│
├── .jarvis_cluster_knowledge.md        # Real-time cluster state documentation (16KB)
├── .jarvis_optimization_playbook.md    # Infrastructure optimization tasks
├── .jarvis_reverse_proxy_audit.md      # Reverse proxy configuration audit
└── CLAUDE.md                           # High-level cluster context
```

### Component Architecture

```
┌─────────────────────────────────────────────────┐
│         Jarvis CLI Main Interface               │
│              /root/bin/jarvis                   │
└────────────┬────────────────────────────────────┘
             │
    ┌────────┼──────────┬───────────────┐
    │        │          │               │
    ▼        ▼          ▼               ▼
   CLI     Web        Init            Sync
 (Bash)   (Node.js)   (Bash)        (Context)
    │        │          │               │
    └────┬───┴──────┬───┴───┬─────┬──────┘
         │          │       │     │
    ┌────▼────┐  ┌──▼──┐  ┌─▼──┐ │
    │AI Hub   │  │Task │  │KB  │ │
    │(.ai_hub)│  │Mgt  │  │Sys │ │
    └────┬────┘  └──┬──┘  └─┬──┘ │
         │          │       │    │
    ┌────▼────────────▼───────┴────▼──┐
    │    Router Engine                 │
    │    (Intelligent routing logic)   │
    └────┬────────────┬────────────┬───┘
         │            │            │
    ┌────▼─┐      ┌───▼──┐    ┌──▼───┐
    │Claude│      │Gemini│    │Ollama │
    │ Code │      │(API) │    │(Local)│
    └──────┘      └──────┘    └───────┘
```

---

## 🚀 Quick Start

### Prerequisites

1. Located on R740XD01 (primary node)
2. Bash shell available
3. Basic Proxmox CLI tools installed (`pct`, `pvecm`, `pvesm`)
4. Network access to AI backends (or local Ollama)

### Installation

The Jarvis CLI is pre-installed on R740XD01. To activate:

```bash
# Add to your ~/.bashrc to auto-load (if not already done)
source /root/.jarvis_init.sh

# Or manually source in current session
source /root/.jarvis_init.sh
```

### First Commands

```bash
# View this quick reference
jarvis

# Get full cluster status
jarvis status

# Ask an infrastructure question
jarvis ask "What containers are using GPU?"

# View knowledge base
jarvis kb

# List optimization tasks
jarvis tasks

# View proxy configuration
jarvis proxy
```

---

## 📚 Command Reference

### Main Entry Point: `jarvis`

Located at `/root/bin/jarvis` - Acts as a dispatcher for all CLI commands.

#### Usage
```bash
jarvis [COMMAND] [ARGUMENTS]
```

#### Commands

| Command | Description | Example |
|---------|-------------|---------|
| (no args) | Interactive shell with Jarvis context | `jarvis` |
| `status` | Full cluster health check | `jarvis status` |
| `vms` | List all VMs across cluster | `jarvis vms` |
| `kb` | View knowledge base | `jarvis kb` |
| `tasks` | View optimization tasks | `jarvis tasks` |
| `proxy` | View reverse proxy audit | `jarvis proxy` |
| `refresh` | Update knowledge base with current state | `jarvis refresh` |
| Any command | Execute with Jarvis context | `jarvis pct list` |

---

## 🤖 AI Hub Command Center

Located at `/root/bin/jarvis-ai-hub` - Unified interface for all AI backends with intelligent routing.

### Main Commands

#### `ask <QUERY>`
Ask a question about your infrastructure. The router automatically selects the best AI backend.

```bash
# Ask Jarvis for infrastructure advice
jarvis-ai-hub ask "How can I optimize GPU allocation?"

# Query is routed through intelligent routing engine:
# - Extracts keywords (GPU, optimization)
# - Classifies query type (infrastructure planning)
# - Selects best backend (Claude Code > Claude Haiku > Gemini)
# - Logs decision to router_decisions.log
```

#### `status`
Show current cluster status and AI backend availability.

```bash
jarvis-ai-hub status

# Output includes:
# - Cluster quorum (3/3 nodes)
# - Active containers
# - Storage capacity
# - Available AI backends
# - Knowledge base status
```

#### `know <TERM>`
Search the knowledge base for information about a topic.

```bash
jarvis-ai-hub know "GPU allocation"
jarvis-ai-hub know "CT 101 Ollama"
jarvis-ai-hub know "ceph storage"

# Searches /root/.jarvis_ai_hub/knowledge_base.md for matching sections
```

#### `decide <DECISION>`
Log a major architectural decision for audit trail and future reference.

```bash
jarvis-ai-hub decide "GPU 3 will use VFIO passthrough for Windows VM"

# Creates entry in decision_log.md with:
# - Decision title
# - Date and timestamp
# - AI system providing guidance
# - Context and rationale
# - Implementation details
# - Status tracking
```

#### `kb [SUBCOMMAND]`
Manage the knowledge base.

**Subcommands:**
- `kb show` - Display knowledge base (paged with `less`)
- `kb search <TERM>` - Search knowledge base for term
- `kb edit` - Edit knowledge base in text editor
- `kb validate` - Check knowledge base for consistency

```bash
jarvis-ai-hub kb show
jarvis-ai-hub kb search "container resources"
jarvis-ai-hub kb edit
jarvis-ai-hub kb validate
```

#### `task [SUBCOMMAND] [ARGS]`
Manage infrastructure optimization tasks.

**Subcommands:**
- `task show <ID>` - Show detailed task information
- `task status` - List all tasks with current status
- `task list` - List tasks grouped by status
- `task update <ID> <STATUS>` - Update task status (pending/in_progress/completed)
- `task note <ID> <TEXT>` - Add note to task

```bash
jarvis-ai-hub task status
jarvis-ai-hub task show TASK-014
jarvis-ai-hub task list
jarvis-ai-hub task update TASK-014 completed
jarvis-ai-hub task note TASK-014 "GPU acceleration fully operational"
```

#### `history [TYPE] [LINES]`
View interaction history with AI systems.

**History Types:**
- `all` - All interactions (default)
- `claude` - Claude Code interactions only
- `router` - Routing decisions only
- `decisions` - Architecture decisions only

```bash
jarvis-ai-hub history
jarvis-ai-hub history claude
jarvis-ai-hub history claude 50        # Last 50 Claude interactions
jarvis-ai-hub history decisions 20
```

#### `route [-v|--verbose] <QUERY>`
Show the AI routing decision for a query without executing it.

```bash
jarvis-ai-hub route "Deploy new container?"
jarvis-ai-hub route --verbose "Troubleshoot GPU drivers"

# Output shows:
# - Query classification
# - Selected AI backend
# - Confidence score
# - Fallback options
# - Reason for selection
```

#### `playbook`
View or manage the optimization playbook.

```bash
jarvis-ai-hub playbook

# Shows:
# - All infrastructure optimization tasks
# - Status of each task
# - Completion percentage
# - Critical path items
```

#### `help`
Display comprehensive help information.

```bash
jarvis-ai-hub help
```

---

## ⚙️ Initialization Script

Located at `/root/.jarvis_init.sh` - Automatically sources on session start.

### Functions Defined

The initialization script exports these helper functions:

| Function | Alias | Description |
|----------|-------|-------------|
| `jarvis-status` | `js` | Full cluster health check |
| `jarvis-vms` | `jv` | List all VMs across cluster |
| `jarvis-kb` | `jkb` | View knowledge base |
| `jarvis-tasks` | `jt` | View optimization tasks |
| `jarvis-proxy` | `jp` | View reverse proxy audit |
| `jarvis-refresh` | `jr` | Update knowledge base |

### Quick Aliases

When you start a shell with Jarvis loaded, these shortcuts are available:

```bash
# Cluster status (replaces jarvis-status)
js

# VM list (replaces jarvis-vms)
jv

# View knowledge base (replaces jarvis-kb)
jkb

# View tasks (replaces jarvis-tasks)
jt

# View proxy config (replaces jarvis-proxy)
jp

# Refresh knowledge base (replaces jarvis-refresh)
jr
```

### Environment Variables

The initialization script exports these variables:

```bash
# Cluster information
CLUSTER_NAME="Havok-Cluster"
CLUSTER_NODES="R740XD01:192.168.1.30 R740XD02:192.168.1.31 R740XD03:192.168.1.32"

# File paths
KNOWLEDGE_BASE="/root/.jarvis_cluster_knowledge.md"
OPTIMIZATION_PLAYBOOK="/root/.jarvis_optimization_playbook.md"
REVERSE_PROXY_AUDIT="/root/.jarvis_reverse_proxy_audit.md"
INIT_LOG="/root/.jarvis_init.log"
```

### Startup Checks

On initialization, Jarvis automatically:

1. Checks cluster quorum status
2. Counts online nodes
3. Reports Ceph storage capacity
4. Lists running containers
5. Validates knowledge base files
6. Verifies optimization playbook
7. Reports reverse proxy configuration

---

## 🌐 Web Interface

Located at `/root/jarvis-cli-web/` - Express.js web dashboard for Jarvis CLI.

### Access

- **Local:** `http://localhost:3000`
- **Via Proxy:** `https://jarvis.cry-havok.com` (through NPM reverse proxy)
- **Internal Network:** `http://192.168.1.30:3000`

### Authentication

**Default Credentials:**
- Username: `Havok`
- Password: `NEon**49385390`

⚠️ **Security Note:** Change default password in production. Credentials are bcrypt-hashed in the application.

### API Endpoints (26 total)

#### Authentication (4 endpoints)
```
GET     /login                    # Login page
POST    /api/login                # Authenticate user
POST    /api/logout               # End session
GET     /api/user                 # Get current user info
```

#### Commands (2 endpoints)
```
POST    /api/command              # Execute jarvis command
GET     /api/suggestions          # Get command suggestions
```

#### Status & Health (2 endpoints)
```
GET     /api/status               # Cluster status
GET     /api/health               # Health check
```

#### Tasks Management (7 endpoints)
```
GET     /api/tasks                # Task system information
GET     /api/tasks/list           # List all tasks
GET     /api/tasks/active         # Active tasks only
GET     /api/tasks/status         # Task system status
GET     /api/tasks/view/:taskId   # View specific task
POST    /api/tasks/add            # Add new task
POST    /api/tasks/generate-plan  # AI implementation plan
```

#### Proposed Tasks (3 endpoints)
```
GET     /api/tasks/proposed       # List proposed tasks
PUT     /api/tasks/proposed/:id   # Update proposed task
DELETE  /api/tasks/proposed/:id   # Delete proposed task
```

#### History (2 endpoints)
```
GET     /api/history              # Get command history
POST    /api/history/clear        # Clear history
```

#### Audit System (1+ endpoints)
```
GET     /api/audit/latest         # Latest audit report
```

### Web Interface Pages

#### Dashboard (index.html)
Main interface showing:
- Cluster status overview
- Quick command input
- Recent tasks
- AI backend status
- Storage metrics

#### Tasks Management (tasks.html)
Comprehensive task tracking:
- List all tasks grouped by status
- Filter by status/priority
- View task details
- Add new tasks
- AI-powered plan generation
- Task notes and comments

#### Audit System (audit.html)
Decision and activity audit trail:
- Architecture decisions log
- Routing decision history
- Command execution log
- Compliance tracking

#### Login (login.html)
Authentication interface:
- Username/password entry
- Session management
- Password reset option

### Running the Web Server

```bash
# Start web interface
cd /root/jarvis-cli-web
npm install          # Install dependencies (first time only)
npm start            # Start server on port 3000

# Or use Node directly
node app.js
```

### Configuration

Edit `/root/jarvis-cli-web/app.js` to modify:
- Port (default: 3000)
- Authentication settings
- API endpoints
- Data persistence paths

### Logs

Web server logs:
- Console output (when running in foreground)
- Command history: `/root/.jarvis_docs/cli_history.json`

---

## 📊 Knowledge Base System

The knowledge base is the persistent store of cluster architecture and state information.

### Files

**Cluster Knowledge:**
```
/root/.jarvis_cluster_knowledge.md
```
- Real-time cluster state documentation
- Container inventory with specs
- Node configuration
- GPU allocation details
- Service endpoints
- Infrastructure metrics
- Last updated: 2025-11-28

**Size:** ~16 KB, ~460 lines

### Content Structure

The knowledge base includes:

1. **Infrastructure Overview**
   - 3-node cluster architecture
   - Node specifications
   - Resource allocation

2. **Container Inventory**
   - All 15 containers listed
   - Purpose and specs
   - IP addresses and ports
   - Current status

3. **Virtual Machines**
   - VM 102 (Windows 11)
   - CPU, RAM, storage allocation
   - GPU passthrough configuration

4. **GPU Resources**
   - 4x Tesla M10 (32GB total)
   - Allocation per container
   - Driver versions
   - IOMMU configuration

5. **Critical Services**
   - Public-facing endpoints
   - Internal service IPs
   - Reverse proxy configuration

### Updating Knowledge Base

Two methods:

**Manual (via CLI):**
```bash
jarvis-ai-hub kb edit        # Edit in text editor
```

**Automated (via Claude Code):**
```bash
# Have Claude update with current cluster state
claude code --prompt "Update /root/.jarvis_cluster_knowledge.md with current cluster state"
```

### Search Knowledge Base

```bash
# Search for specific topics
jarvis-ai-hub know "GPU allocation"
jarvis-ai-hub know "container resources"
jarvis-ai-hub know "storage capacity"
```

---

## 📋 Task Management System

Modular infrastructure optimization task tracking.

### Location

```
/root/.jarvis_tasks/
├── README.md              # Task index and navigation
├── tasks/                 # Individual task files (task-NNN.md)
├── archive/               # Completed tasks reference
└── proposed/              # Proposed new tasks
```

### Task Structure

Each task file (e.g., `task-014.md`) contains:

```
# TASK-014: Deploy Local LLM (Ollama) with GPU Support

Status: COMPLETE ✅
Priority: P1
Assigned: Jarvis Infrastructure
Completion Date: 2025-11-12

## Overview
Deploy Ollama LLM engine on CT 101 with GPU acceleration...

## Objectives
- [ ] Provision CT 101 container
- [ ] Install Ollama
- [ ] Configure GPU access (Tesla M10 #0-#1)
- [ ] Pre-load LLM models
- [ ] Verify performance

## Implementation
...detailed steps...

## Results
- Container: CT 101 (192.168.1.107)
- GPUs: Tesla M10 #0, #1 (16GB VRAM)
- Models: Mistral, Codellama, Llama2, Phi
- Status: ✅ Fully operational
```

### Common Task Operations

```bash
# View specific task
jarvis-ai-hub task show TASK-014

# List all tasks by status
jarvis-ai-hub task list
jarvis-ai-hub task status

# Update task status
jarvis-ai-hub task update TASK-014 completed

# Add note to task
jarvis-ai-hub task note TASK-014 "GPU 0-1 fully operational with CUDA"

# Create new task
jarvis-ai-hub task create "TASK-020: Ceph Rebalancing" "Rebalance Ceph data..."
```

### Active vs. Completed Tasks

**Active Tasks** (In Progress):
- TASK-008: Ceph Rebalancing (monitoring phase)

**Completed Tasks** (12+):
- TASK-001: Tdarr GPU Acceleration
- TASK-003: Container Right-Sizing
- TASK-006: Container Right-Sizing
- TASK-007: GPU Allocation Strategy
- TASK-014: Deploy Ollama LLM
- TASK-015: Anthropic API Configuration
- TASK-016: Gemini API Integration
- TASK-019: AI Service Pruning & Optimization
- ...and more

### Task Statistics

- **Total Tasks:** 21
- **Completed:** 12+ (71%)
- **In Progress:** 1
- **Planned:** 8

---

## 🧠 Intelligent Routing Engine

Located at `/root/.jarvis_ai_hub/router.sh` - Automatically selects optimal AI backend based on query content.

### How Routing Works

1. **Query Analysis**
   - Extracts keywords (GPU, container, storage, etc.)
   - Identifies 12+ query categories
   - Estimates query complexity

2. **Backend Availability Check**
   - Pings Claude Code (current session)
   - Tests Claude Haiku API (if configured)
   - Checks Gemini API (if configured)
   - Verifies Ollama (CT 101) availability

3. **Selection Algorithm**
   - Applies weighted preference chain
   - Considers backend specialization
   - Factors in cost (API models)
   - Respects rate limits
   - Falls back gracefully

4. **Decision Logging**
   - Logs routing decision to `router_decisions.log`
   - Records query classification
   - Notes selected backend and reason

### Routing Weights by Query Type

| Query Type | Primary | Secondary | Tertiary | Fallback |
|-----------|---------|-----------|----------|----------|
| Simple lookups | Gemini | Ollama | Claude Haiku | Documentation |
| Troubleshooting | Claude Code | Claude Haiku | Ollama | Manual review |
| Code generation | Claude Code | Claude Haiku | Gemini | Templates |
| GPU/CUDA work | Claude Code | Claude Haiku | Gemini | Ollama |
| Configuration | Claude Code | Claude Haiku | Ollama | Playbook |
| Automation | Claude Code | Claude Haiku | Gemini | Scripts |
| Infrastructure planning | Claude Code | Claude Haiku | Gemini | Playbook |
| Cluster analysis | Claude Code | Gemini | Ollama | Monitoring |

### Viewing Routing Decisions

```bash
# Show routing for a specific query (without executing)
jarvis-ai-hub route "Deploy new container?"
jarvis-ai-hub route --verbose "Troubleshoot Tdarr GPU issues"

# View routing decision history
tail -20 /root/.jarvis_ai_hub/router_decisions.log
```

---

## 🔗 AI Backend Integration

Jarvis integrates with multiple AI backends for infrastructure decision-making.

### Available Backends

#### 1. Claude Code (Current Session)
- **Type:** Premium AI (when available)
- **Cost:** Included with Claude Code subscription
- **Capabilities:** Full Proxmox administration, troubleshooting, planning
- **Response Time:** Real-time (no API latency)
- **Specialization:** Infrastructure, architecture, complex problem-solving
- **Integration:** Direct - can execute commands and check results

#### 2. Claude Haiku API
- **Type:** Budget-friendly API
- **Cost:** Low token cost (~1-2 cents per query)
- **Capabilities:** Quick answers, code review, general questions
- **Response Time:** <2 seconds (API call)
- **Configuration:** Requires `ANTHROPIC_API_KEY` environment variable

#### 3. Google Gemini API
- **Type:** Free tier available
- **Cost:** Free up to rate limits (15 req/min free tier)
- **Capabilities:** Research, documentation, quick lookups
- **Response Time:** <2 seconds
- **Configuration:** Requires `GOOGLE_AI_API_KEY` environment variable
- **Models:** Gemini 2.0 Flash (latest)

#### 4. Local Ollama (CT 101)
- **Type:** On-premises LLM
- **Cost:** Free (electricity only)
- **Capabilities:** General questions, coding, available offline
- **Response Time:** 2-5 seconds (GPU-accelerated on Tesla M10 #0-#1)
- **Models Available:**
  - Mistral 7B (general purpose)
  - CodeLlama 7B (code generation)
  - Llama2 7B (general)
  - Phi 3B (lightweight)
- **Endpoint:** http://192.168.1.107:11434
- **Connection:** Local network via CT 101

### Configuring API Keys

```bash
# Claude Haiku (Anthropic)
export ANTHROPIC_API_KEY="sk-ant-v1-xxxxx"

# Google Gemini
export GOOGLE_AI_API_KEY="AIzaxxxxx"

# Add to ~/.bashrc or ~/.profile for persistence
```

### Testing Backends

```bash
# Test Claude Haiku API
ask-claude-api "What is Proxmox?"

# Test Gemini API
ask-gemini "What is Proxmox?"

# Test local Ollama
ask-ollama "What is Proxmox?"

# Check available models on Ollama
ollama-models
```

---

## 🔐 Security Considerations

### Authentication

**Web Interface:**
- Username/password required for all access
- Sessions stored in memory (default)
- Credentials bcrypt-hashed
- Default credentials in production - **CHANGE IMMEDIATELY**

**API Keys:**
- Store in environment variables or `.env` file
- Never commit to version control
- Rotate regularly (recommended: monthly)
- Keep `.env` out of git with `.gitignore`

### Access Control

**SSH Access to Remote Nodes:**
- Password-based authentication via `sshpass`
- Credentials stored in `/root/.jarvis_init.sh`
- Used for cross-node operations
- Recommended: Migrate to SSH keys for production

**Proxmox API:**
- Uses local system privileges (root)
- Commands execute with full cluster permissions
- Audit trail in `/root/.jarvis_init.log`

### Data Sensitivity

**Knowledge Base:**
- Contains infrastructure details (IPs, services, configs)
- Should be restricted to authorized personnel
- Not suitable for public exposure

**Decision Log:**
- Contains architectural decisions
- May contain sensitive reasoning
- Access controlled via file permissions

**History Logs:**
- Records all executed commands
- May contain sensitive information
- Regular pruning recommended

### Best Practices

1. **Restrict File Access:**
   ```bash
   chmod 600 /root/.jarvis_init.sh
   chmod 700 /root/.jarvis_ai_hub/
   chmod 600 /root/.jarvis_cluster_knowledge.md
   ```

2. **Change Web Interface Credentials:**
   - Edit `/root/jarvis-cli-web/app.js`
   - Update hardcoded credentials
   - Implement proper user management

3. **Audit Trail Review:**
   - Regularly review `/root/.jarvis_init.log`
   - Check `/root/.jarvis_ai_hub/router_decisions.log` for anomalies
   - Monitor web interface access logs

4. **API Key Rotation:**
   - Change Anthropic and Google API keys monthly
   - Monitor API usage for unusual activity
   - Use separate API keys for different environments

---

## 🛠️ Troubleshooting

### Common Issues

#### Jarvis Commands Not Found
**Problem:** `jarvis: command not found`

**Solution:**
```bash
# Ensure .jarvis_init.sh is sourced
source /root/.jarvis_init.sh

# Verify file exists
ls -la /root/bin/jarvis

# Check PATH includes /root/bin
echo $PATH | grep /root/bin
```

#### Knowledge Base Not Updated
**Problem:** `jarvis-ai-hub kb show` shows old information

**Solution:**
```bash
# Manually update with current state
claude code --prompt "Update /root/.jarvis_cluster_knowledge.md with current cluster state"

# Or manually edit
jarvis-ai-hub kb edit
```

#### AI Backend Not Responding
**Problem:** Routing errors or "no backend available"

**Solution:**
1. Check Claude Code session: Is it still active?
2. Verify API keys: `echo $ANTHROPIC_API_KEY` / `echo $GOOGLE_AI_API_KEY`
3. Test Ollama: `curl http://192.168.1.107:11434/api/tags`
4. Fallback: Use local Ollama (always available)

#### Web Interface Not Accessible
**Problem:** Cannot connect to `http://localhost:3000`

**Solution:**
```bash
# Check if Node.js server is running
ps aux | grep "node\|jarvis-cli-web"

# Start server
cd /root/jarvis-cli-web && npm start

# Check port is listening
netstat -tulpn | grep 3000

# Verify authentication
# Default: username=Havok, password=NEon**49385390
```

#### Task Management Not Working
**Problem:** Task commands fail or show empty list

**Solution:**
```bash
# Verify task files exist
ls -la /root/.jarvis_tasks/

# Check task format
head -20 /root/.jarvis_tasks/tasks/task-014.md

# Validate playbook
jarvis-ai-hub kb validate

# Regenerate task index
jarvis-ai-hub task list
```

#### Router Not Selecting Optimal Backend
**Problem:** Queries routed to suboptimal AI service

**Solution:**
```bash
# Check router decision
jarvis-ai-hub route --verbose "your query here"

# Review routing log
tail -50 /root/.jarvis_ai_hub/router_decisions.log

# Verify backend availability
jarvis-ai-hub status
```

---

## 📖 Command Cheat Sheet

### Quick Reference

```bash
# Cluster Management
jarvis status              # Full cluster health check
jarvis vms                 # List all VMs
jarvis kb                  # View knowledge base
jarvis tasks               # View optimization tasks
jarvis proxy               # View reverse proxy config

# AI Hub Commands
jarvis-ai-hub ask "question"              # Ask Jarvis a question
jarvis-ai-hub route "question"            # Show routing decision
jarvis-ai-hub know "search term"          # Search knowledge base
jarvis-ai-hub decide "architecture decision"  # Log decision

# Task Management
jarvis-ai-hub task status                 # List all tasks
jarvis-ai-hub task show TASK-014          # View task details
jarvis-ai-hub task update TASK-014 completed  # Update status
jarvis-ai-hub task note TASK-014 "Note"   # Add note

# Knowledge Base
jarvis-ai-hub kb show                     # Display KB
jarvis-ai-hub kb search "term"            # Search KB
jarvis-ai-hub kb edit                     # Edit KB
jarvis-ai-hub kb validate                 # Validate KB

# History
jarvis-ai-hub history                     # View all history
jarvis-ai-hub history claude 50           # Last 50 Claude interactions
jarvis-ai-hub history decisions           # Architecture decisions

# Web Interface
# Start: cd /root/jarvis-cli-web && npm start
# Access: http://localhost:3000
# Login: Havok / NEon**49385390
```

### Quick Aliases

When Jarvis is loaded:

```bash
js              # jarvis-status
jv              # jarvis-vms
jkb             # jarvis-kb
jt              # jarvis-tasks
jp              # jarvis-proxy
jr              # jarvis-refresh
```

---

## 📝 Examples

### Example 1: Infrastructure Question

```bash
$ jarvis-ai-hub ask "How can I optimize container memory allocation?"

🤖 Routing query...
→ Classification: Infrastructure optimization
→ Selected: Claude Code (expert advice)
→ Confidence: 95%

[Claude Code responds with detailed analysis of current allocation,
recommendations for right-sizing, specific container adjustments, etc.]
```

### Example 2: Logging Architecture Decision

```bash
$ jarvis-ai-hub decide "Windows 11 VM 102 will use GPU 3 via VFIO passthrough"

✓ Decision logged to /root/.jarvis_ai_hub/decision_log.md

Format:
### Decision: Windows 11 VM GPU Passthrough
- **Date:** 2025-11-16 14:22:33
- **AI System:** Claude Code
- **Context:** Improve gaming performance on development VM
- **Decision:** VM 102 will use Tesla M10 GPU 3 via VFIO
- **Rationale:** [Detailed reasoning]
- **Implementation:** [Implementation steps]
- **Status:** Implemented ✅
```

### Example 3: Task Management

```bash
# View status of GPU optimization task
$ jarvis-ai-hub task show TASK-007

# Output shows:
# - Task description
# - Current status (COMPLETE)
# - Completion date
# - GPU allocation details
# - Results and verification

# Add implementation note
$ jarvis-ai-hub task note TASK-007 "GPU 0-1 fully operational, GPU 2 at 98% utilization"

✓ Note added to TASK-007
```

### Example 4: Using Web Interface

1. Open `https://jarvis.cry-havok.com` (or `http://localhost:3000`)
2. Login with `Havok / NEon**49385390`
3. Click "Tasks" to view all optimization tasks
4. Click task to see details
5. Use "Add Task" button to create new task
6. Click "Generate Plan" for AI-assisted implementation planning

---

## 📞 Support & Maintenance

### Documentation Files

```
/root/JARVIS_CLI_DOCUMENTATION.md         # This file (complete reference)
/root/.jarvis_ai_hub/README.md            # Hub overview
/root/.jarvis_ai_hub/INTEGRATION_GUIDE.md # Detailed integration (30+ sections)
/root/.jarvis_ai_hub/QUICK_REFERENCE.txt  # Command cheat sheet
/root/CLAUDE.md                           # High-level cluster context
```

### Logs & Monitoring

```
/root/.jarvis_init.log                    # Initialization and startup logs
/root/.jarvis_ai_hub/router_decisions.log # Routing decision history
/root/.jarvis_ai_hub/decision_log.md      # Architecture decision audit trail
/root/.jarvis_claude_history.md           # Claude Code interactions
/root/.jarvis_docs/cli_history.json       # Web interface command history
```

### Regular Maintenance

- **Weekly:** Review task status, archive completed tasks
- **Monthly:** Update knowledge base with current cluster state
- **Monthly:** Rotate API keys if used
- **Quarterly:** Audit decision log for architectural drift
- **As-needed:** Maintain and update documentation

### Getting Help

```bash
# Display help for main CLI
jarvis

# Display help for AI Hub
jarvis-ai-hub help

# Ask Jarvis a question
jarvis-ai-hub ask "How do I use Jarvis to...?"

# Search documentation
jarvis-ai-hub know "search term"
```

---

## 📊 System Statistics

### Current State (as of 2025-12-04)

**Infrastructure:**
- Cluster nodes: 3/3 online
- Containers: 15 total (all running)
- Virtual machines: 1 (Windows 11 VM 102)
- Storage: 43.7 TiB allocated, 19.03% utilized

**Jarvis System:**
- Executable scripts: 7
- Web API endpoints: 26
- Documentation files: 10+
- Task tracking: 21 tasks (12 completed, 71%)
- Knowledge base: 16 KB, 460 lines
- Supported AI backends: 4

**Performance:**
- Query response time: <100ms (routing) + backend latency
- Web interface: Node.js Express.js
- Database: JSON-based context system
- Logging: Real-time event tracking

---

## 🔄 Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-12-04 | Initial comprehensive documentation |
| 1.0 | 2025-11-28 | Jarvis CLI system complete and operational |
| 0.9 | 2025-11-16 | Web interface and task management added |
| 0.8 | 2025-11-12 | AI routing engine implemented |
| 0.7 | 2025-11-01 | Initial Jarvis CLI framework |

---

## 📄 License & Attribution

Jarvis CLI is part of the Havok-Cluster infrastructure management system.

**Developed by:** Jarvis Infrastructure Management System
**For:** Havok-Cluster (3-node Proxmox VE)
**Proxy:** jarvis.cry-havok.com
**Primary Node:** R740XD01 (192.168.1.30)

---

**Documentation Complete**

For additional information, see:
- `/root/.jarvis_ai_hub/README.md` - Hub overview
- `/root/.jarvis_ai_hub/INTEGRATION_GUIDE.md` - Detailed integration guide
- `/root/CLAUDE.md` - Cluster context and infrastructure overview
- `/root/.jarvis_cluster_knowledge.md` - Real-time cluster state

Last updated: 2025-12-04 UTC
