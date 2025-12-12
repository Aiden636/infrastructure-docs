/**
 * Jarvis CLI Web Interface
 * Provides web access to jarvis-ai-hub commands with authentication
 *
 * Usage: node app.js
 * Access: http://localhost:3000
 *
 * Default Credentials:
 * Username: Havok
 * Password: NEon**49385390
 */

const express = require('express');
const session = require('express-session');
const bcryptjs = require('bcryptjs');
const { spawnSync, execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// User credentials (hashed)
const USERS = {
  'Havok': {
    password: bcryptjs.hashSync('NEon**49385390', 10),
    username: 'Havok'
  }
};

// Middleware - MUST be in this order
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session configuration - MUST come early
app.use(session({
  secret: 'jarvis-cli-web-session-secret-' + Math.random().toString(36),
  resave: true,
  saveUninitialized: true,
  cookie: {
    secure: false,
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Cache control middleware - prevent caching of HTML, JS, CSS files
// This applies to all responses before authentication check
app.use((req, res, next) => {
  if (req.path.endsWith('.html') || req.path.endsWith('.js') || req.path.endsWith('.css')) {
    res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
  }
  next();
});

// Serve static files only if authenticated
app.use((req, res, next) => {
  // Public endpoints (no authentication required)
  if (req.path === '/login' ||
      req.path === '/audit.html' ||
      req.path === '/configuration.html' ||
      req.path === '/api/login' ||
      req.path === '/api/health' ||
      req.path === '/api/suggestions' ||
      req.path.startsWith('/api/tasks') ||
      req.path.startsWith('/api/audit') ||
      req.path.startsWith('/api/config') ||
      req.path.startsWith('/api/github')) {  // GitHub integration endpoints
    console.log('Public endpoint allowed:', req.path);
    return next();
  }

  // Check if user is authenticated
  if (req.session && req.session.user) {
    return next();
  }

  // Unauthenticated request
  if (req.path.startsWith('/api/')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  return res.redirect('/login');
});

app.use(express.static('public'));

// In-memory command history (persisted to file)
let commandHistory = [];
const HISTORY_FILE = path.join('/root/.jarvis_docs', 'cli_history.json');

// Load history from file
function loadHistory() {
  try {
    if (fs.existsSync(HISTORY_FILE)) {
      commandHistory = JSON.parse(fs.readFileSync(HISTORY_FILE, 'utf8'));
    }
  } catch (err) {
    console.log('No history file found, starting fresh');
  }
}

// Save history to file
function saveHistory() {
  try {
    fs.mkdirSync(path.dirname(HISTORY_FILE), { recursive: true });
    fs.writeFileSync(HISTORY_FILE, JSON.stringify(commandHistory, null, 2));
  } catch (err) {
    console.error('Failed to save history:', err);
  }
}

// Execute jarvis command with error handling
function executeCommand(cmd) {
  const { spawnSync } = require('child_process');

  try {
    const jarvisPath = '/root/bin/jarvis-ai-hub';

    // Use spawnSync for better control
    const result = spawnSync('bash', ['-lc', `export HOME=/root && ${jarvisPath} ${cmd}`], {
      encoding: 'utf-8',
      timeout: 30000,
      maxBuffer: 1024 * 1024 * 10,
      cwd: '/root',
      env: {
        ...process.env,
        HOME: '/root',
        PATH: `/root/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin`,
      },
    });

    // Check if command produced output (more reliable than exit code)
    const output = (result.stdout || '').trim();
    const success = !result.error && output.length > 0;

    return {
      success: success,
      output: output,
      stderr: (result.stderr || '').trim(),
    };
  } catch (error) {
    return {
      success: false,
      output: error.message,
      stderr: error.toString(),
    };
  }
}

// Routes

// Login page
app.get('/login', (req, res) => {
  if (req.session && req.session.user) {
    return res.redirect('/');
  }
  res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Login API
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Missing credentials', message: 'Username and password required' });
  }

  const user = USERS[username];

  if (!user) {
    return res.status(401).json({ error: 'Authentication failed', message: 'Invalid username or password' });
  }

  // Compare password synchronously
  const isMatch = bcryptjs.compareSync(password, user.password);

  if (!isMatch) {
    return res.status(401).json({ error: 'Authentication failed', message: 'Invalid username or password' });
  }

  // Set session
  req.session.user = {
    username: user.username
  };

  res.json({ success: true, message: 'Logged in successfully' });
});

// Logout API
app.post('/api/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.json({ success: true, message: 'Logged out successfully' });
  });
});

// Get current user
app.get('/api/user', (req, res) => {
  if (req.session && req.session.user) {
    res.json({ username: req.session.user.username });
  } else {
    res.status(401).json({ error: 'Not authenticated' });
  }
});

// Serve main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API: Execute command
app.post('/api/command', (req, res) => {
  const { command } = req.body;

  if (!command || command.trim().length === 0) {
    return res.status(400).json({ error: 'Command cannot be empty' });
  }

  // Sanitize command (prevent injection)
  const sanitized = command.trim().replace(/[;&|`$()]/g, '');

  const result = executeCommand(sanitized);

  // Store in history
  const entry = {
    timestamp: new Date().toISOString(),
    command: command,
    success: result.success,
    output: result.output.substring(0, 5000), // Limit output size
  };

  commandHistory.unshift(entry); // Add to top of history
  if (commandHistory.length > 50) {
    commandHistory = commandHistory.slice(0, 50); // Keep only 50 most recent
  }

  saveHistory();

  res.json({
    command,
    timestamp: entry.timestamp,
    ...result,
  });
});

// API: Get history
app.get('/api/history', (req, res) => {
  res.json({ history: commandHistory });
});

// API: Clear history
app.post('/api/history/clear', (req, res) => {
  commandHistory = [];
  saveHistory();
  res.json({ success: true, message: 'History cleared' });
});

// API: Get all available commands (pick-list)
app.get('/api/suggestions', (req, res) => {
  const suggestions = [
    // MAIN COMMANDS
    { category: 'Main', command: 'ask "your question here"', description: 'Ask a question - auto-routes to best AI' },
    { category: 'Main', command: 'status', description: 'Show cluster status and AI backend availability' },
    { category: 'Main', command: 'know "search term"', description: 'Search knowledge base for information' },
    { category: 'Main', command: 'decide "decision text"', description: 'Log a major architecture decision' },
    { category: 'Main', command: 'kb', description: 'View/edit knowledge base' },
    { category: 'Main', command: 'playbook', description: 'View/manage optimization playbook' },
    { category: 'Main', command: 'history', description: 'View interaction history' },
    { category: 'Main', command: 'route "query"', description: 'Show AI routing decision for query' },
    { category: 'Main', command: 'monitor', description: 'Watch real-time cluster events' },
    { category: 'Main', command: 'config', description: 'Configure AI backends' },

    // KNOWLEDGE BASE
    { category: 'Knowledge Base', command: 'kb show', description: 'Display knowledge base (paged)' },
    { category: 'Knowledge Base', command: 'kb search "term"', description: 'Search KB for term' },
    { category: 'Knowledge Base', command: 'kb edit', description: 'Edit knowledge base' },
    { category: 'Knowledge Base', command: 'kb update section', description: 'Update specific KB section' },
    { category: 'Knowledge Base', command: 'kb validate', description: 'Check KB for consistency' },

    // TASK MANAGEMENT
    { category: 'Tasks', command: 'task show TASK-ID', description: 'Show task details' },
    { category: 'Tasks', command: 'task status', description: 'List all tasks' },
    { category: 'Tasks', command: 'task update TASK-ID completed', description: 'Update task status' },
    { category: 'Tasks', command: 'task note TASK-ID "text"', description: 'Add note to task' },
    { category: 'Tasks', command: 'task list', description: 'List tasks grouped by status' },
    { category: 'Tasks', command: 'task refresh quick', description: 'Quick task refresh (re-scan)' },
    { category: 'Tasks', command: 'task refresh full', description: 'Full refresh with validation' },
    { category: 'Tasks', command: 'task refresh sync', description: 'Sync all task metadata' },
    { category: 'Tasks', command: 'task refresh analyze', description: 'Analyze task distribution' },
    { category: 'Tasks', command: 'task refresh validate', description: 'Validate all task files' },
    { category: 'Tasks', command: 'task refresh status', description: 'Show refresh status' },
    { category: 'Tasks', command: 'task refresh history', description: 'Show refresh history' },

    // REFRESH (Shorthand)
    { category: 'Refresh', command: 'refresh quick', description: 'Quick task refresh' },
    { category: 'Refresh', command: 'refresh full', description: 'Full task refresh with validation' },
    { category: 'Refresh', command: 'refresh sync', description: 'Sync all task metadata' },
    { category: 'Refresh', command: 'refresh analyze', description: 'Analyze task distribution' },
    { category: 'Refresh', command: 'refresh validate', description: 'Validate all task files' },
    { category: 'Refresh', command: 'refresh status', description: 'Show refresh status' },
    { category: 'Refresh', command: 'refresh history', description: 'Show refresh history' },

    // PLAN MANAGEMENT
    { category: 'Plans', command: 'plan list', description: 'List all generated implementation plans' },
    { category: 'Plans', command: 'plan show PATTERN', description: 'Display a specific plan' },
    { category: 'Plans', command: 'plan search "keyword"', description: 'Search plans for keyword' },
    { category: 'Plans', command: 'plan latest', description: 'Show 5 most recent plans' },
    { category: 'Plans', command: 'plan clean', description: 'Find plans older than 30 days' },

    // HISTORY
    { category: 'History', command: 'history all', description: 'View all interactions' },
    { category: 'History', command: 'history claude', description: 'View Claude Code interactions' },
    { category: 'History', command: 'history router', description: 'View router decisions' },
    { category: 'History', command: 'history decisions', description: 'View logged decisions' },

    // ADVANCED
    { category: 'Advanced', command: 'sync', description: 'Sync all AI logs and decisions' },
    { category: 'Advanced', command: 'export', description: 'Export knowledge base and decisions' },
    { category: 'Advanced', command: 'analyze', description: 'Analyze cluster patterns and recommendations' },
    { category: 'Advanced', command: 'openai-integrate', description: '(Future) Prepare for OpenCode integration' },

    // HELP
    { category: 'Help', command: 'help', description: 'Show all available commands' },
  ];

  res.json({ suggestions });
});

// API: Get cluster status (from jarvis-ai-hub status)
app.get('/api/status', (req, res) => {
  const result = executeCommand('status');
  res.json(result);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ===== Task Management System Integration =====

// Task Manager Helper
function executeTaskCommand(cmd) {
  try {
    const result = execSync(`/usr/local/bin/jarvis-task-manager ${cmd}`, {
      encoding: 'utf-8',
      timeout: 5000,
      cwd: '/root'
    });
    return {
      success: true,
      data: result.trim(),
      error: null
    };
  } catch (err) {
    return {
      success: false,
      data: null,
      error: err.message || 'Command failed'
    };
  }
}

// API: List all tasks
app.get('/api/tasks/list', (req, res) => {
  const format = req.query.format || 'json';
  const result = executeTaskCommand(`list ${format}`);

  if (result.success && format === 'json') {
    try {
      res.json(JSON.parse(result.data));
    } catch (e) {
      res.json({ tasks: [], error: 'Invalid task format', raw: result.data });
    }
  } else if (result.success) {
    res.json({ data: result.data, format: format });
  } else {
    res.status(500).json({ error: result.error });
  }
});

// API: Get active tasks only
app.get('/api/tasks/active', (req, res) => {
  const format = req.query.format || 'json';
  const result = executeTaskCommand(`active ${format}`);

  if (result.success && format === 'json') {
    try {
      res.json(JSON.parse(result.data));
    } catch (e) {
      res.json({ active_tasks: [], error: 'Invalid task format', raw: result.data });
    }
  } else if (result.success) {
    res.json({ data: result.data, format: format });
  } else {
    res.status(500).json({ error: result.error });
  }
});

// API: Get task system status
app.get('/api/tasks/status', (req, res) => {
  const format = req.query.format || 'json';
  const result = executeTaskCommand(`status ${format}`);

  if (result.success && format === 'json') {
    try {
      res.json(JSON.parse(result.data));
    } catch (e) {
      res.json({ error: 'Invalid status format', raw: result.data });
    }
  } else if (result.success) {
    res.json({ data: result.data, format: format });
  } else {
    res.status(500).json({ error: result.error });
  }
});

// API: View specific task
app.get('/api/tasks/view/:taskId', (req, res) => {
  const { taskId } = req.params;
  const result = executeTaskCommand(`view ${taskId}`);

  if (result.success) {
    res.json({
      task: taskId,
      content: result.data,
      status: 'success'
    });
  } else {
    res.status(404).json({
      error: `Task ${taskId} not found`,
      status: 'error'
    });
  }
});

// API: Get task system info (for web UI)
app.get('/api/tasks', (req, res) => {
  const listResult = executeTaskCommand('list json');
  const statusResult = executeTaskCommand('status json');

  let tasks = [];
  let status = {};

  if (listResult.success) {
    try {
      const parsed = JSON.parse(listResult.data);
      tasks = parsed.tasks || [];

      // Enhance tasks with descriptor extracted from markdown files
      tasks = tasks.map(task => {
        // If task already has a title, use it
        if (task.title) {
          task.descriptor = extractDescriptor(task.title);
          return task;
        }

        // Otherwise, try to extract from markdown file
        if (task.name) {
          const mdFile = `/root/.jarvis_tasks/tasks/${task.name}.md`;
          try {
            if (fs.existsSync(mdFile)) {
              const content = fs.readFileSync(mdFile, 'utf8');
              // Extract title from first line (# TASK-XX: Title format)
              const titleMatch = content.match(/^#\s+([^\n]+)/);
              if (titleMatch) {
                task.title = titleMatch[1].trim();
                // Extract descriptor from title (everything after the colon)
                const colonIndex = task.title.indexOf(':');
                if (colonIndex > -1) {
                  task.descriptor = task.title.substring(colonIndex + 1).trim();
                } else {
                  task.descriptor = extractDescriptor(task.title);
                }
              }
            }
          } catch (e) {
            // If file read fails, use task name as descriptor
            task.descriptor = task.name.toUpperCase();
          }
        }

        return task;
      });
    } catch (e) {
      // Ignore parse errors
    }
  }

  if (statusResult.success) {
    try {
      status = JSON.parse(statusResult.data);
    } catch (e) {
      // Ignore parse errors
    }
  }

  res.json({
    system: 'jarvis-task-manager',
    version: '1.0',
    status: status,
    tasks: tasks,
    timestamp: new Date().toISOString()
  });
});

// Helper function to extract descriptor from title
function extractDescriptor(title) {
  if (!title) return 'Task';

  // Take first 3 words or up to first colon
  const colonIndex = title.indexOf(':');
  let text = colonIndex > -1 ? title.substring(colonIndex + 1) : title;

  const words = text.split(/[\s\-_]+/).filter(w => w.length > 0);
  let descriptor = words.slice(0, 3).join(' ').trim();

  // Truncate if too long
  if (descriptor.length > 40) {
    descriptor = descriptor.substring(0, 37) + '...';
  }

  return descriptor || 'Task';
}

/**
 * Save generated plan to file system
 * Creates a markdown file with plan metadata and content
 * @param {string} taskTitle - Title of the task
 * @param {string} priority - Priority level (P0, P1, P2, etc)
 * @param {string} planContent - The plan content in markdown
 * @param {string} aiSource - Which AI generated the plan
 * @returns {Object} - {planId, filePath}
 */
function savePlanToFile(taskTitle, priority, planContent, aiSource) {
  try {
    const plansDir = '/root/.claude/plans';

    // Ensure directory exists
    if (!fs.existsSync(plansDir)) {
      fs.mkdirSync(plansDir, { recursive: true });
    }

    // Generate plan ID and filename
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
    const titleSlug = taskTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 40);
    const planId = `${timestamp}-${titleSlug}`;
    const filename = `${planId}.md`;
    const filePath = path.join(plansDir, filename);

    // Create plan file with metadata header
    const metadata = `# Generated Implementation Plan

**Task:** ${taskTitle}
**Priority:** ${priority}
**Generated:** ${new Date().toISOString()}
**AI Source:** ${aiSource}
**Plan ID:** ${planId}

---

`;

    const fullContent = metadata + planContent;

    // Write plan to file
    fs.writeFileSync(filePath, fullContent, 'utf8');

    console.log(`Plan saved to: ${filePath}`);

    return {
      planId: planId,
      filePath: filePath,
      relativePath: `/plans/${filename}`
    };
  } catch (err) {
    console.error('Failed to save plan to file:', err);
    // Don't throw - return object with error flag so response still works
    return {
      planId: 'failed',
      filePath: null,
      error: err.message
    };
  }
}

// API: Add new task (submitted via Hub portal)
app.post('/api/tasks/add', (req, res) => {
  const { title, priority, description, complexity, source } = req.body;

  if (!title || !priority) {
    return res.status(400).json({
      success: false,
      message: 'Title and priority are required'
    });
  }

  try {
    // Create new task file in proposal queue
    const timestamp = new Date().toISOString();
    const taskDir = '/root/.jarvis_tasks/proposed';

    // Ensure directory exists
    fs.mkdirSync(taskDir, { recursive: true });

    // Generate task file with timestamp-based naming
    const taskFileName = `task-${Date.now()}-${source}.json`;
    const taskPath = path.join(taskDir, taskFileName);

    // Task object to be reviewed by nightly audit
    const taskProposal = {
      id: `TASK-${Math.floor(Date.now() / 1000)}`,
      title,
      priority,
      description,
      complexity,
      status: 'Proposed',
      source, // 'hub-portal', 'cli', etc.
      created: timestamp,
      proposed_by: 'Hub Portal',
      notes: 'Task proposed via Jarvis Hub Portal - pending audit review by nightly audit process'
    };

    fs.writeFileSync(taskPath, JSON.stringify(taskProposal, null, 2));

    // Log to audit trail
    const auditLog = `/root/.jarvis_tasks/audit_trail.log`;
    const auditEntry = `[${timestamp}] NEW PROPOSAL: ${taskProposal.id} - ${title} (${priority}) - File: ${taskFileName}\n`;
    fs.appendFileSync(auditLog, auditEntry);

    res.json({
      success: true,
      message: 'Task proposal submitted for nightly audit review',
      taskId: taskProposal.id,
      timestamp
    });
  } catch (err) {
    console.error('Failed to add task:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to submit task proposal'
    });
  }
});

// API: Get proposed tasks (for audit system)
app.get('/api/tasks/proposed', (req, res) => {
  try {
    const proposedDir = '/root/.jarvis_tasks/proposed';

    if (!fs.existsSync(proposedDir)) {
      return res.json({ proposed_tasks: [] });
    }

    const files = fs.readdirSync(proposedDir);
    const proposedTasks = files
      .filter(f => f.endsWith('.json'))
      .map(f => {
        try {
          const content = fs.readFileSync(path.join(proposedDir, f), 'utf8');
          return JSON.parse(content);
        } catch (e) {
          return null;
        }
      })
      .filter(t => t !== null && t.status !== 'Completed');

    res.json({
      proposed_tasks: proposedTasks,
      count: proposedTasks.length
    });
  } catch (err) {
    res.status(500).json({
      error: 'Failed to retrieve proposed tasks'
    });
  }
});

// API: Update a proposed task
app.put('/api/tasks/proposed/:id', (req, res) => {
  const { id } = req.params;
  const { title, priority, description, complexity } = req.body;

  try {
    const proposedDir = '/root/.jarvis_tasks/proposed';

    if (!fs.existsSync(proposedDir)) {
      return res.status(404).json({ success: false, message: 'Proposed task directory not found' });
    }

    const files = fs.readdirSync(proposedDir);
    let targetFile = null;

    // Find the task file by ID
    for (const file of files) {
      if (!file.endsWith('.json')) continue;
      try {
        const content = fs.readFileSync(path.join(proposedDir, file), 'utf8');
        const task = JSON.parse(content);
        if (task.id === id) {
          targetFile = file;
          break;
        }
      } catch (e) {
        continue;
      }
    }

    if (!targetFile) {
      return res.status(404).json({ success: false, message: 'Proposed task not found' });
    }

    // Update the task
    const filePath = path.join(proposedDir, targetFile);
    const task = JSON.parse(fs.readFileSync(filePath, 'utf8'));

    task.title = title || task.title;
    task.priority = priority || task.priority;
    task.description = description || task.description;
    task.complexity = complexity || task.complexity;
    task.updated = new Date().toISOString();

    fs.writeFileSync(filePath, JSON.stringify(task, null, 2));

    res.json({ success: true, message: 'Task updated successfully' });
  } catch (err) {
    console.error('Error updating proposed task:', err);
    res.status(500).json({ success: false, message: 'Failed to update proposed task' });
  }
});

// API: Delete a proposed task
app.delete('/api/tasks/proposed/:id', (req, res) => {
  const { id } = req.params;

  try {
    const proposedDir = '/root/.jarvis_tasks/proposed';

    if (!fs.existsSync(proposedDir)) {
      return res.status(404).json({ success: false, message: 'Proposed task directory not found' });
    }

    const files = fs.readdirSync(proposedDir);
    let targetFile = null;

    // Find the task file by ID
    for (const file of files) {
      if (!file.endsWith('.json')) continue;
      try {
        const content = fs.readFileSync(path.join(proposedDir, file), 'utf8');
        const task = JSON.parse(content);
        if (task.id === id) {
          targetFile = file;
          break;
        }
      } catch (e) {
        continue;
      }
    }

    if (!targetFile) {
      return res.status(404).json({ success: false, message: 'Proposed task not found' });
    }

    // Delete the task file
    const filePath = path.join(proposedDir, targetFile);
    fs.unlinkSync(filePath);

    // Log deletion
    const timestamp = new Date().toISOString();
    const auditLog = path.join(proposedDir, 'task_deletion_trail.log');
    fs.appendFileSync(auditLog, `[${timestamp}] DELETED: ${id} - File: ${targetFile}\n`);

    res.json({ success: true, message: 'Task deleted successfully' });
  } catch (err) {
    console.error('Error deleting proposed task:', err);
    res.status(500).json({ success: false, message: 'Failed to delete proposed task' });
  }
});

// API: Generate AI implementation plan for a task
app.post('/api/tasks/generate-plan', async (req, res) => {
  const { taskTitle, priority } = req.body;

  if (!taskTitle) {
    return res.status(400).json({
      success: false,
      message: 'Task title is required'
    });
  }

  try {
    // Use Gemini API as primary (free tier), fallback to Ollama
    const prompt = `You are an experienced infrastructure engineer. Generate a detailed but concise implementation plan for the following task:

Task: ${taskTitle}
Priority: ${priority}

The plan should include:
1. **Overview** - Brief summary of what needs to be done
2. **Prerequisites** - What needs to be in place first
3. **Implementation Steps** - Numbered steps to complete the task
4. **Validation** - How to verify the task is complete
5. **Rollback Plan** - How to undo if something goes wrong
6. **Timeline** - Estimated time for each major step
7. **Dependencies** - What other tasks this depends on
8. **Risk Assessment** - Potential risks and mitigation strategies

Format the response in clear markdown with sections. Be specific to infrastructure/DevOps tasks.`;

    // Try Gemini API first (faster, free tier)
    if (process.env.GOOGLE_AI_API_KEY && process.env.GOOGLE_AI_API_KEY !== 'REPLACE_ME') {
      try {
        const result = execSync(`curl -s "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GOOGLE_AI_API_KEY}" -H 'Content-Type: application/json' -d '{
          "contents": [{"parts": [{"text": "${prompt.replace(/"/g, '\\"').replace(/\n/g, '\\n')}"}]}]
        }' | jq -r '.candidates[0].content.parts[0].text'`, { timeout: 30000, encoding: 'utf-8' });

        const planText = result.toString().trim();
        const planData = savePlanToFile(taskTitle, priority, planText, 'Gemini API (2.5 Flash)');

        return res.json({
          success: true,
          plan: planText,
          source: 'Gemini API (2.5 Flash)',
          planId: planData.planId,
          savedTo: planData.filePath
        });
      } catch (err) {
        console.log('Gemini API failed, trying Ollama:', err.message);
      }
    }

    // Fallback to local Ollama
    try {
      const result = execSync(`curl -s http://192.168.1.107:11434/api/generate -d '{
        "model": "mistral:latest",
        "prompt": "${prompt.replace(/"/g, '\\"').replace(/\n/g, '\\n')}",
        "stream": false
      }' | jq -r '.response'`, { timeout: 45000, encoding: 'utf-8' });

      const planText = result.toString().trim();
      const planData = savePlanToFile(taskTitle, priority, planText, 'Ollama (Mistral 7B - Local)');

      return res.json({
        success: true,
        plan: planText,
        source: 'Ollama (Mistral 7B - Local)',
        planId: planData.planId,
        savedTo: planData.filePath
      });
    } catch (err) {
      console.log('Ollama failed, returning generic template:', err.message);
      // Return generic plan template as fallback
      const genericPlan = `# Implementation Plan for: ${taskTitle}

## Overview
This task requires careful planning and execution. Based on the priority level (${priority}), appropriate resources should be allocated.

## Prerequisites
- Sufficient access to required systems
- Proper change management approval
- Backup procedures in place
- Test environment available

## Implementation Steps
1. Review current system state
2. Plan the changes in detail
3. Execute changes in test environment first
4. Validate in test environment
5. Document all changes
6. Execute in production
7. Monitor for issues

## Validation
- Verify the task objectives are met
- Test all affected systems
- Check for unintended side effects
- Review logs for any errors

## Rollback Plan
- Document the pre-change state
- Create snapshots/backups
- Have a rollback procedure ready
- Test rollback in test environment first

## Timeline
- Planning: 30 minutes - 2 hours
- Implementation: 1-4 hours (depending on complexity)
- Testing & Validation: 1-2 hours
- Rollback (if needed): 30 minutes - 2 hours

## Dependencies
- Review task list to identify dependencies
- Ensure prerequisite tasks are completed first
- Coordinate with other team members if needed

## Risk Assessment
- **Technical Risks**: System downtime, data loss, performance issues
- **Mitigation**: Proper backups, gradual rollout, monitoring
- **Communication Risks**: Team members unaware of changes
- **Mitigation**: Documentation, notifications, status updates`;

      const planData = savePlanToFile(taskTitle, priority, genericPlan, 'Generic Template (All AI services unavailable)');

      return res.json({
        success: true,
        plan: genericPlan,
        source: 'Generic Template (All AI services unavailable)',
        planId: planData.planId,
        savedTo: planData.filePath
      });
    }

  } catch (err) {
    console.error('Failed to generate plan:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to generate implementation plan'
    });
  }
});

// API: Update task status in markdown files
app.post('/api/tasks/update-status', (req, res) => {
  const { taskName, status, notes } = req.body;

  if (!taskName || !status) {
    return res.status(400).json({
      success: false,
      message: 'Task name and status are required'
    });
  }

  try {
    const tasksDir = '/root/.jarvis_tasks/tasks';

    // Find the task file (handle both task-123.md and task-name format)
    let taskFile = null;
    let taskPath = null;

    // Try exact match first
    if (fs.existsSync(path.join(tasksDir, `${taskName}.md`))) {
      taskFile = `${taskName}.md`;
      taskPath = path.join(tasksDir, taskFile);
    } else {
      // Search for the task file
      const files = fs.readdirSync(tasksDir);
      const match = files.find(f =>
        f.toLowerCase().includes(taskName.toLowerCase().replace(/^task-/, '')) ||
        f === `${taskName}.md`
      );

      if (match) {
        taskFile = match;
        taskPath = path.join(tasksDir, taskFile);
      }
    }

    if (!taskFile || !fs.existsSync(taskPath)) {
      return res.status(404).json({
        success: false,
        message: `Task file not found: ${taskName}`
      });
    }

    // Read the markdown file
    let content = fs.readFileSync(taskPath, 'utf8');

    // Map status values to markdown format
    const statusMap = {
      'Complete': '✅ COMPLETE',
      'In Progress': '🔄 IN PROGRESS',
      'Planning': '📋 PLANNING',
      'On Hold': '⏸️ ON HOLD',
      'Pending': '⏳ PENDING'
    };

    const markdownStatus = statusMap[status] || status;

    // Update the Status field in the header
    if (content.includes('**Status:**')) {
      content = content.replace(/\*\*Status:\*\*\s+[^\n]+/, `**Status:** ${markdownStatus}`);
    } else {
      // If Status field doesn't exist, add it after Priority
      content = content.replace(/(\*\*Priority:\*\*\s+[^\n]+)/, `$1\n**Status:** ${markdownStatus}`);
    }

    // Add completion date if status is Complete
    if (status === 'Complete' && !content.includes('**Completed:**')) {
      const today = new Date().toISOString().split('T')[0];
      content = content.replace(/(\*\*Status:\*\*[^\n]+)/, `$1\n**Completed:** ${today}`);
    }

    // If notes provided, add them to a "Status Notes" section
    if (notes) {
      // Look for existing Status Notes section
      if (content.includes('## Status Notes')) {
        // Append to existing notes
        const notesSection = new Date().toISOString().split('T')[0] + ': ' + notes;
        content = content.replace(
          /(## Status Notes\n)/,
          `$1- ${notesSection}\n`
        );
      } else {
        // Create new Status Notes section after the header metadata
        const notesEntry = `\n## Status Notes\n- ${new Date().toISOString().split('T')[0]}: ${notes}`;
        // Insert before the first ## that's not the title
        content = content.replace(/(\n## [A-Z])/m, notesEntry + '$1');
      }
    }

    // Write the updated content back
    fs.writeFileSync(taskPath, content, 'utf8');

    // Log the update to audit trail
    const auditLog = '/root/.jarvis_tasks/audit_trail.log';
    const timestamp = new Date().toISOString();
    const auditEntry = `[${timestamp}] STATUS UPDATE: ${taskName} -> ${status}${notes ? ' (Notes: ' + notes.substring(0, 50) + ')' : ''}\n`;
    fs.appendFileSync(auditLog, auditEntry);

    res.json({
      success: true,
      message: `Task status updated to: ${status}`,
      taskFile: taskFile,
      status: status
    });

  } catch (err) {
    console.error('Failed to update task status:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to update task status: ' + err.message
    });
  }
});

// ===== Audit Management Integration =====

// API: Get latest audit report
app.get('/api/audit/latest', (req, res) => {
  try {
    // Use symlink to latest audit for dynamic loading
    const auditSymlink = '/root/.jarvis_audit_latest.md';
    const auditIndexFile = '/root/.jarvis_audit_index.txt';

    let auditContent = '';
    let auditFile = '';

    // Try symlink first (most reliable for "latest")
    if (fs.existsSync(auditSymlink)) {
      try {
        auditContent = fs.readFileSync(auditSymlink, 'utf8');
        // Resolve symlink to get actual file
        auditFile = fs.realpathSync(auditSymlink);
      } catch (err) {
        console.log('Symlink read failed, trying fallback:', err.message);
      }
    }

    // Fallback: Find most recent audit file by timestamp
    if (!auditContent) {
      const auditDir = '/root';
      const auditFiles = fs.readdirSync(auditDir)
        .filter(f => f.match(/^\.jarvis_audit_\d{4}-\d{2}-\d{2}\.md$/))
        .sort()
        .reverse();

      if (auditFiles.length > 0) {
        auditFile = path.join(auditDir, auditFiles[0]);
        auditContent = fs.readFileSync(auditFile, 'utf8');
      }
    }

    if (!auditContent) {
      return res.json({
        success: false,
        message: 'No audit report available'
      });
    }

    // Parse audit for key metrics
    const dateMatch = auditContent.match(/\*\*Audit Date:\*\*\s+(.+)/);
    const generatedMatch = auditContent.match(/\*\*Generated:\*\*\s+(.+?)\s*(?:\n|$)/);
    const clusterMatch = auditContent.match(/\*\*Cluster:\*\*\s+(.+)/);
    const nodesMatch = auditContent.match(/Nodes Online:\s+(\d+\/\d+)/);
    const containersMatch = auditContent.match(/Total Containers:\s+(\d+)/);
    const cephMatch = auditContent.match(/Health Status:\s+(.+?)(?:\n|$)/);
    const storageMatch = auditContent.match(/Available Space:\s+(.+?)\s*\(/);

    const audit = {
      success: true,
      date: dateMatch ? dateMatch[1].trim() : 'Unknown',
      generated: generatedMatch ? generatedMatch[1].trim() : 'Unknown',
      cluster: clusterMatch ? clusterMatch[1].trim() : 'Havok-Cluster',
      nodes_online: nodesMatch ? nodesMatch[1] : '3/3',
      containers_total: containersMatch ? containersMatch[1] : '16',
      ceph_status: cephMatch ? cephMatch[1].trim() : 'HEALTH_OK',
      storage_available: storageMatch ? storageMatch[1].trim() : '35 TiB',
      storage_health: '✅ Healthy',
      content: auditContent,
      file: auditFile || auditSymlink
    };

    res.json({ success: true, audit });
  } catch (err) {
    console.error('Failed to get audit:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve audit report'
    });
  }
});

// API: Add critique for audit
app.post('/api/audit/add-critique', (req, res) => {
  const { category, text, severity, source } = req.body;

  if (!category || !text) {
    return res.status(400).json({
      success: false,
      message: 'Category and text are required'
    });
  }

  try {
    // Create critiques directory if needed
    const critiquesDir = '/root/.jarvis_audit_critiques';
    fs.mkdirSync(critiquesDir, { recursive: true });

    // Create critique file
    const timestamp = new Date().toISOString();
    const fileName = `critique-${Date.now()}-${source}.json`;
    const filePath = path.join(critiquesDir, fileName);

    const critique = {
      id: `CRITIQUE-${Math.floor(Date.now() / 1000)}`,
      category,
      text,
      severity: severity || 'Medium',
      source: source || 'hub-portal',
      submitted: timestamp,
      status: 'Pending Review',
      notes: 'Critique submitted via Hub Portal - pending audit cycle review'
    };

    fs.writeFileSync(filePath, JSON.stringify(critique, null, 2));

    // Log to audit trail
    const auditLog = path.join(critiquesDir, 'critique_trail.log');
    const logEntry = `[${timestamp}] NEW CRITIQUE: ${critique.id} - ${category} (${severity || 'Medium'}) - File: ${fileName}\n`;
    fs.appendFileSync(auditLog, logEntry);

    res.json({
      success: true,
      message: 'Critique submitted successfully',
      critiqueId: critique.id,
      timestamp
    });
  } catch (err) {
    console.error('Failed to add critique:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to submit critique'
    });
  }
});

// API: Get all critiques
app.get('/api/audit/critiques', (req, res) => {
  try {
    const critiquesDir = '/root/.jarvis_audit_critiques';

    if (!fs.existsSync(critiquesDir)) {
      return res.json({
        success: true,
        critiques: []
      });
    }

    const files = fs.readdirSync(critiquesDir);
    const critiques = files
      .filter(f => f.startsWith('critique-') && f.endsWith('.json'))
      .map(f => {
        try {
          const content = fs.readFileSync(path.join(critiquesDir, f), 'utf8');
          return JSON.parse(content);
        } catch (e) {
          return null;
        }
      })
      .filter(c => c !== null);

    res.json({
      success: true,
      critiques: critiques,
      count: critiques.length
    });
  } catch (err) {
    console.error('Failed to get critiques:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve critiques'
    });
  }
});

// API: Update critique
app.put('/api/audit/critiques/:id', (req, res) => {
  const { id } = req.params;
  const { category, text, severity, source } = req.body;

  if (!category || !text) {
    return res.status(400).json({
      success: false,
      message: 'Category and text are required'
    });
  }

  try {
    const critiquesDir = '/root/.jarvis_audit_critiques';

    // Find the critique file by ID
    const files = fs.readdirSync(critiquesDir);
    let found = false;
    let targetFile = null;

    for (const file of files) {
      if (file.startsWith('critique-') && file.endsWith('.json')) {
        const content = fs.readFileSync(path.join(critiquesDir, file), 'utf8');
        const critique = JSON.parse(content);
        if (critique.id === id) {
          targetFile = file;
          found = true;
          break;
        }
      }
    }

    if (!found) {
      return res.status(404).json({
        success: false,
        message: 'Critique not found'
      });
    }

    // Update the critique
    const filePath = path.join(critiquesDir, targetFile);
    const critique = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    critique.category = category;
    critique.text = text;
    critique.severity = severity || critique.severity;
    critique.updated = new Date().toISOString();

    fs.writeFileSync(filePath, JSON.stringify(critique, null, 2));

    res.json({
      success: true,
      message: 'Critique updated successfully',
      critiqueId: critique.id
    });
  } catch (err) {
    console.error('Failed to update critique:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to update critique'
    });
  }
});

// API: Delete critique
app.delete('/api/audit/critiques/:id', (req, res) => {
  const { id } = req.params;

  try {
    const critiquesDir = '/root/.jarvis_audit_critiques';

    // Find the critique file by ID
    const files = fs.readdirSync(critiquesDir);
    let found = false;
    let targetFile = null;

    for (const file of files) {
      if (file.startsWith('critique-') && file.endsWith('.json')) {
        const content = fs.readFileSync(path.join(critiquesDir, file), 'utf8');
        const critique = JSON.parse(content);
        if (critique.id === id) {
          targetFile = file;
          found = true;
          break;
        }
      }
    }

    if (!found) {
      return res.status(404).json({
        success: false,
        message: 'Critique not found'
      });
    }

    // Delete the file
    const filePath = path.join(critiquesDir, targetFile);
    fs.unlinkSync(filePath);

    // Log deletion
    const timestamp = new Date().toISOString();
    const auditLog = path.join(critiquesDir, 'critique_trail.log');
    const logEntry = `[${timestamp}] DELETED: ${id} - File: ${targetFile}\n`;
    fs.appendFileSync(auditLog, logEntry);

    res.json({
      success: true,
      message: 'Critique deleted successfully'
    });
  } catch (err) {
    console.error('Failed to delete critique:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to delete critique'
    });
  }
});

// API: Get critique summary report (for audit integration)
app.get('/api/audit/critique-summary', (req, res) => {
  try {
    const format = req.query.format || 'markdown'; // markdown or json
    const { execSync } = require('child_process');

    let summary = '';
    if (format === 'json') {
      summary = execSync('/root/bin/jarvis-audit-include-critiques --json', { encoding: 'utf8' });
      res.setHeader('Content-Type', 'application/json');
      res.send(summary);
    } else {
      summary = execSync('/root/bin/jarvis-audit-include-critiques --markdown', { encoding: 'utf8' });
      res.json({
        success: true,
        format: 'markdown',
        summary: summary
      });
    }
  } catch (err) {
    console.error('Failed to generate critique summary:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to generate critique summary',
      message: err.message
    });
  }
});

// ===== End Audit Management Integration =====

// ===== End Task Management Integration =====

// ===== Configuration Management Integration (Ansible) =====

// GET /api/config/status - Show cluster configuration status
app.get('/api/config/status', (req, res) => {
  try {
    const result = spawnSync('/root/bin/jarvis-config', ['status'], {
      encoding: 'utf8',
      timeout: 30000
    });

    if (result.error) {
      return res.status(500).json({
        success: false,
        error: 'Failed to get configuration status',
        message: result.error.message
      });
    }

    res.json({
      success: true,
      status: result.stdout,
      stderr: result.stderr || null
    });
  } catch (err) {
    console.error('Error getting config status:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to get configuration status',
      message: err.message
    });
  }
});

// GET /api/config/validate - Validate Ansible configuration
app.get('/api/config/validate', (req, res) => {
  try {
    const result = spawnSync('/root/bin/jarvis-config', ['validate'], {
      encoding: 'utf8',
      timeout: 120000  // Increased from 60s to 120s - Ansible playbooks take time
    });

    res.json({
      success: result.status === 0,
      validation: result.stdout,
      stderr: result.stderr || null,
      returnCode: result.status
    });
  } catch (err) {
    console.error('Error validating config:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to validate configuration',
      message: err.message
    });
  }
});

// GET /api/config/test - Test Ansible connectivity
app.get('/api/config/test', (req, res) => {
  try {
    const result = spawnSync('/root/bin/jarvis-config', ['test'], {
      encoding: 'utf8',
      timeout: 120000  // Increased from 60s to 120s - jarvis-config test takes ~70s
    });

    const success = result.status === 0 && result.stdout.includes('All nodes connected');

    res.json({
      success: success,
      connectivity: result.stdout,
      stderr: result.stderr || null,
      returnCode: result.status
    });
  } catch (err) {
    console.error('Error testing connectivity:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to test connectivity',
      message: err.message
    });
  }
});

// GET /api/config/backups - List available backups
app.get('/api/config/backups', (req, res) => {
  try {
    const result = spawnSync('/root/bin/jarvis-config', ['list'], {
      encoding: 'utf8',
      timeout: 30000
    });

    if (result.error) {
      return res.status(500).json({
        success: false,
        error: 'Failed to list backups',
        message: result.error.message
      });
    }

    // Parse backup output
    const backups = [];
    const lines = result.stdout.split('\n');
    for (const line of lines) {
      if (line.includes('20') && line.includes('files')) {
        // Extract timestamp, files count, and size
        const match = line.match(/(\d{8}T\d{6})\s*\(LATEST\)?\s*-\s*(\d+)\s*files\s*-\s*([\dKMG]+)/);
        if (match) {
          backups.push({
            timestamp: match[1],
            files: parseInt(match[2]),
            size: match[3],
            latest: line.includes('LATEST')
          });
        }
      }
    }

    res.json({
      success: true,
      backups: backups,
      count: backups.length,
      raw: result.stdout
    });
  } catch (err) {
    console.error('Error listing backups:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to list backups',
      message: err.message
    });
  }
});

// POST /api/config/backup - Create a new backup
app.post('/api/config/backup', (req, res) => {
  try {
    const result = spawnSync('/root/bin/jarvis-config', ['backup'], {
      encoding: 'utf8',
      timeout: 120000
    });

    const success = result.status === 0;

    res.json({
      success: success,
      backup: result.stdout,
      stderr: result.stderr || null,
      returnCode: result.status
    });
  } catch (err) {
    console.error('Error creating backup:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to create backup',
      message: err.message
    });
  }
});

// POST /api/config/restore - Preview or execute restore
app.post('/api/config/restore', (req, res) => {
  try {
    const { backup, confirm } = req.body;

    if (!backup) {
      return res.status(400).json({
        success: false,
        error: 'Missing backup parameter'
      });
    }

    const args = ['restore', backup];
    if (confirm === true) {
      args.push('--confirm');
    }

    const result = spawnSync('/root/bin/jarvis-config', args, {
      encoding: 'utf8',
      timeout: 120000
    });

    const success = result.status === 0;

    res.json({
      success: success,
      restore: result.stdout,
      stderr: result.stderr || null,
      returnCode: result.status,
      mode: confirm ? 'execute' : 'preview'
    });
  } catch (err) {
    console.error('Error restoring backup:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to restore backup',
      message: err.message
    });
  }
});

// GET /api/config/container/:id - Show container configuration
app.get('/api/config/container/:id', (req, res) => {
  try {
    const { id } = req.params;

    // Validate container ID (should be a number)
    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid container ID'
      });
    }

    const result = spawnSync('/root/bin/jarvis-config', ['show', id], {
      encoding: 'utf8',
      timeout: 30000
    });

    res.json({
      success: result.status === 0,
      container: id,
      config: result.stdout,
      stderr: result.stderr || null
    });
  } catch (err) {
    console.error('Error getting container config:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to get container configuration',
      message: err.message
    });
  }
});

// ===== End Configuration Management Integration =====

// API: Execute system command (for task commands)
app.post('/api/tasks/execute-command', (req, res) => {
  const { command } = req.body;

  if (!command || command.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Command cannot be empty'
    });
  }

  try {
    // Allow safe commands: cat, jarvis-ai-hub, head, grep
    const allowedCommands = [
      'cat /root/.jarvis_tasks/README.md',
      'cat /root/.jarvis_cluster_knowledge.md',
      'head -50 /root/.jarvis_cluster_knowledge.md',
      'jarvis-ai-hub task refresh analyze',
      'jarvis-ai-hub task status'
    ];

    // Check if command matches one of the allowed patterns
    const isAllowed = allowedCommands.some(allowed =>
      command.trim().startsWith(allowed) || command.includes(allowed)
    );

    if (!isAllowed) {
      return res.status(403).json({
        success: false,
        message: 'Command not allowed. Only specific Jarvis task commands are permitted.'
      });
    }

    const result = spawnSync('bash', ['-lc', command], {
      encoding: 'utf8',
      timeout: 30000,
      maxBuffer: 1024 * 1024 * 10,
      cwd: '/root',
      env: {
        ...process.env,
        HOME: '/root',
        PATH: `/root/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin`,
      }
    });

    const output = (result.stdout || '').trim() || (result.stderr || '').trim() || 'No output';

    res.json({
      success: true,
      output: output,
      stderr: (result.stderr || '').trim()
    });
  } catch (err) {
    console.error('Error executing command:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to execute command',
      error: err.message
    });
  }
});

// 404 handler
// ===== GitHub Integration Endpoints =====

const githubService = require('./services/github');
const githubIssues = require('./services/github-issues');

// GitHub Configuration & Status
app.get('/api/github/status', async (req, res) => {
  try {
    const status = await githubService.getStatus();
    res.json(status);
  } catch (error) {
    console.error('Error getting GitHub status:', error);
    res.status(500).json({ error: error.message });
  }
});

// Manual Configuration Sync
app.post('/api/github/sync', async (req, res) => {
  try {
    const result = await githubService.pushConfigs();
    res.json(result);
  } catch (error) {
    console.error('Error syncing to GitHub:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get GitHub Integration Configuration
app.get('/api/github/config', async (req, res) => {
  try {
    const config = githubService.config;
    // Don't expose sensitive data
    const safeConfig = {
      enabled: config.enabled,
      repository: config.repository,
      branch: config.branch,
      auto_sync: config.auto_sync,
      sync_interval: config.sync_interval
    };
    res.json(safeConfig);
  } catch (error) {
    console.error('Error getting GitHub config:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get sync status
app.get('/api/github/sync-status', async (req, res) => {
  try {
    const status = githubIssues.getSyncStatus();
    res.json(status);
  } catch (error) {
    console.error('Error getting sync status:', error);
    res.status(500).json({ error: error.message });
  }
});

// Sync Task to GitHub Issue
app.post('/api/github/sync-task', async (req, res) => {
  try {
    const { task_id } = req.body;
    if (!task_id) {
      return res.status(400).json({ error: 'Task ID required' });
    }

    const issue = await githubIssues.syncTaskToIssue(task_id);
    res.json({
      success: true,
      task_id: task_id,
      issue_number: issue.number,
      issue_url: issue.html_url,
      message: `Task ${task_id} synced to Issue #${issue.number}`
    });
  } catch (error) {
    console.error('Error syncing task:', error);
    res.status(500).json({ error: error.message });
  }
});

// Import GitHub Issues as Tasks
app.post('/api/github/import-issues', async (req, res) => {
  try {
    const result = await githubIssues.importIssues();
    res.json({
      success: true,
      ...result,
      message: `Imported ${result.imported} new tasks, updated ${result.updated} existing tasks`
    });
  } catch (error) {
    console.error('Error importing issues:', error);
    res.status(500).json({ error: error.message });
  }
});

// List GitHub Issues
app.get('/api/github/issues', async (req, res) => {
  try {
    const state = req.query.state || 'open';
    const labels = req.query.labels ? req.query.labels.split(',') : ['jarvis-task'];

    const issues = await githubService.listIssues({ state, labels });
    res.json({
      success: true,
      count: issues.length,
      issues: issues.map(issue => ({
        number: issue.number,
        title: issue.title,
        state: issue.state,
        labels: issue.labels.map(l => l.name),
        url: issue.html_url,
        created_at: issue.created_at,
        updated_at: issue.updated_at
      }))
    });
  } catch (error) {
    console.error('Error listing issues:', error);
    res.status(500).json({ error: error.message });
  }
});

// ===== End GitHub Integration Endpoints =====

// 404 handler (MUST be after all other routes)
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// Load history and start server
loadHistory();

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║  Jarvis CLI Web Interface                    ║
╠═══════════════════════════════════════════════╣
║  Server running on port ${PORT}              ║
║  Access: http://localhost:${PORT}            ║
║  API: http://localhost:${PORT}/api/*         ║
╚═══════════════════════════════════════════════╝
  `);
});

module.exports = app;
