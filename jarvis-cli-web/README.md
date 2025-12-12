# Jarvis CLI Web Interface

A modern web-based interface for the **jarvis-ai-hub** command center, providing browser-based access to all jarvis commands with a beautiful UI and command history.

## Overview

Instead of using the CLI directly, users can:
- Execute jarvis-ai-hub commands from a web browser
- View results in a formatted interface
- Browse command history
- Get quick suggestions for common commands
- Monitor cluster status

## Features

✅ **Web-Based Interface** - Beautiful, dark-themed UI
✅ **Command Execution** - Run any jarvis-ai-hub command from browser
✅ **Command History** - Persistent history of executed commands
✅ **Quick Suggestions** - One-click access to common commands
✅ **Status Monitoring** - Real-time server status
✅ **Responsive Design** - Works on desktop and mobile
✅ **Error Handling** - Clear error messages and diagnostics

## Architecture

```
┌─────────────────┐
│  Web Browser    │ (User Interface)
└────────┬────────┘
         │ HTTP/REST
┌────────▼────────┐
│  Express.js     │ (API Server - :3000)
│  Node.js        │
└────────┬────────┘
         │ Shell Execute
┌────────▼────────────┐
│  jarvis-ai-hub      │ (CLI Command)
└─────────────────────┘
         │
     ┌───┴────────────────────┬─────────────────┬──────────────┐
     │                        │                 │              │
  ┌──▼──┐  ┌──────┐  ┌─────┐ │  ┌──────────┐  │  ┌─────────┐ │
  │Ollama│  │Gemini│  │Proxy│  │ Knowledge │  │  │  Tasks  │ │
  │(CT101)  │API  │  │(CT305) │   Base   │  │  │ Playbook│ │
  └──────┘  └──────┘  └─────┘ │ (KB.md)  │  │  └─────────┘ │
                               └──────────┘  └──────────────┘
```

## Installation

### Option 1: Node.js Direct (Recommended)

```bash
# Install dependencies
npm install

# Start the server
npm start

# Access: http://localhost:3000
```

### Option 2: Docker Container

```bash
# Build image
docker build -t jarvis-cli-web .

# Run container
docker run -d \
  --name jarvis-cli-web \
  -p 3000:3000 \
  -v /root/.jarvis_ai_hub:/root/.jarvis_ai_hub:ro \
  -v /root/.jarvis_docs:/root/.jarvis_docs \
  -v /root/bin/jarvis-ai-hub:/usr/local/bin/jarvis-ai-hub:ro \
  jarvis-cli-web
```

### Option 3: Docker Compose

```bash
# Start the service
docker-compose up -d

# Check logs
docker-compose logs -f jarvis-cli-web

# Stop the service
docker-compose down
```

## Configuration

### Environment Variables

```bash
PORT=3000              # Port to listen on
NODE_ENV=production    # Node environment
```

### Nginx Proxy Manager (NPM) Setup

To access via `https://jarvis-cli.cry-havok.com`:

1. Open NPM at https://npm.cry-havok.com (or http://192.168.1.35:81)
2. Click "Proxy Hosts" → "Add Proxy Host"
3. **Domain Names:** `jarvis-cli.cry-havok.com`
4. **Scheme:** `http`
5. **Forward Hostname/IP:** `localhost` (or `jarvis-cli-web` if in same network)
6. **Forward Port:** `3000`
7. **SSL:** Enable "Let's Encrypt"
8. Save

Access: `https://jarvis-cli.cry-havok.com`

## API Endpoints

### Execute Command
```
POST /api/command
Content-Type: application/json

{
  "command": "status"
}

Response:
{
  "command": "status",
  "timestamp": "2025-11-11T15:30:00Z",
  "success": true,
  "output": "..."
}
```

### Get History
```
GET /api/history

Response:
{
  "history": [
    {
      "timestamp": "2025-11-11T15:30:00Z",
      "command": "status",
      "success": true,
      "output": "..."
    }
  ]
}
```

### Clear History
```
POST /api/history/clear

Response:
{
  "success": true,
  "message": "History cleared"
}
```

### Get Suggestions
```
GET /api/suggestions

Response:
{
  "suggestions": [
    {
      "category": "Status",
      "command": "status",
      "description": "Check cluster and AI status"
    }
  ]
}
```

### Server Health
```
GET /api/health

Response:
{
  "status": "ok",
  "timestamp": "2025-11-11T15:30:00Z"
}
```

## Supported Commands

The web interface supports **all** jarvis-ai-hub commands:

### Status & Information
- `status` - Check cluster and AI backend status
- `help` - Show all available commands
- `playbook` - View optimization playbook

### Query & Reasoning
- `ask "question"` - Ask a question (auto-routed to best AI)
- `route "query"` - Show how a query would be routed

### Knowledge Base
- `kb show` - View full knowledge base
- `know "search term"` - Search knowledge base
- `kb search "term"` - Alias for know

### Task Management
- `task status` - List all tasks with status
- `task show TASK-ID` - Show specific task details
- `task update TASK-ID status` - Mark task status (e.g., completed)
- `task note TASK-ID "note text"` - Add note to task

### Decision Tracking
- `decide "decision text"` - Log a new decision

## Usage Examples

### Check Cluster Status
```
Command: status
Output: ✓ Cluster: Quorate (Havok-Cluster)
        ✓ Nodes: 3/3 online
        ✓ Storage: Ceph at 25% capacity
        ... (full status details)
```

### Ask a Question
```
Command: ask "How do I add GPU acceleration to a container?"
Output: (Claude provides detailed answer based on your cluster)
```

### Search Knowledge Base
```
Command: know "GPU allocation"
Output: (Displays matching KB entries with solutions)
```

### View Task Details
```
Command: task show TASK-016
Output: TASK-016: Integrate Google Gemini API
        Priority: P1 (High)
        Status: In Progress
        Time Est: 45 minutes
        ... (full task details)
```

## Troubleshooting

### "jarvis-ai-hub command not found"
**Solution:** Ensure jarvis-ai-hub is in PATH
```bash
# Check if installed
which jarvis-ai-hub

# If not found, install it
ln -s /root/bin/jarvis-ai-hub /usr/local/bin/jarvis-ai-hub
chmod +x /usr/local/bin/jarvis-ai-hub
```

### "API keys not working"
**Solution:** Ensure environment variables are set
```bash
# In container or on host
export ANTHROPIC_API_KEY=your_key
export GOOGLE_AI_API_KEY=your_key
```

### Command times out
**Solution:** Increase timeout in app.js (currently 30 seconds)
```javascript
timeout: 60000, // 60 seconds
```

### Port already in use
**Solution:** Use different port
```bash
PORT=3001 npm start
```

## Performance Notes

- **Command Execution:** Typically <1 second for simple commands
- **Complex Queries:** May take 5-10 seconds (waiting for AI)
- **Output Limit:** Large outputs truncated at 5MB
- **History:** Stores last 50 commands
- **Memory:** ~50-100MB typical usage

## Security Notes

⚠️ **Important Security Considerations:**

1. **No Authentication** - Web interface has no built-in auth
   - Deploy behind authentication proxy or VPN
   - Use NPM with SSL and restricted access
   - Consider firewall rules

2. **Command Sanitization** - Basic input sanitization applied
   - Prevents shell injection
   - Blocks certain dangerous characters
   - Still runs with root privileges

3. **API Keys** - Kept in environment variables
   - Not exposed in HTTP responses
   - Never logged in command output
   - Use vault for production

## Files

```
jarvis-cli-web/
├── app.js              # Express backend
├── package.json        # Dependencies
├── Dockerfile          # Docker build
├── docker-compose.yml  # Docker Compose setup
├── README.md           # This file
└── public/
    ├── index.html      # Web UI
    └── app.js          # Frontend logic
```

## Maintenance

### Clearing History
```bash
# Via web UI: Click "Clear History" button
# Via API:
curl -X POST http://localhost:3000/api/history/clear
```

### Monitoring
```bash
# Check if service is running
curl http://localhost:3000/api/health

# View logs (if Docker)
docker logs jarvis-cli-web -f
```

### Updates
```bash
# Update code
git pull

# Restart
npm start
# or
docker-compose restart jarvis-cli-web
```

## Integration with Jarvis Ecosystem

This web interface integrates seamlessly with:
- **jarvis-ai-hub** - Main CLI command (backend)
- **Open WebUI** - Alternative web interface for general AI chat
- **Portainer** - Docker management interface
- **NPM** - Reverse proxy for web access

## Future Enhancements

Potential improvements:
- [ ] User authentication
- [ ] Command favorites/bookmarks
- [ ] Real-time cluster metrics dashboard
- [ ] WebSocket support for live updates
- [ ] Dark/light theme toggle
- [ ] Command autocomplete
- [ ] Output filtering and search
- [ ] Export results to file

## Support

For issues or questions:
1. Check the jarvis-ai-hub documentation: `/root/.jarvis_ai_hub/README.md`
2. Run `jarvis-ai-hub help` for command reference
3. Use `jarvis-ai-hub ask "question"` for AI-powered help

## License

MIT

---

**Version:** 1.0
**Created:** 2025-11-11
**Status:** Production Ready
**Maintainer:** Jarvis AI Hub Team

Start the web interface with: `npm start`
Access at: `http://localhost:3000`
