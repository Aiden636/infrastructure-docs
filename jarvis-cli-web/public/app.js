/**
 * Jarvis CLI Web Interface - Frontend
 * Client-side logic for command execution and UI management
 */

// DOM Elements
const commandInput = document.getElementById('command-input');
const executeBtn = document.getElementById('execute-btn');
const output = document.getElementById('output');
const historyList = document.getElementById('history-list');
const suggestionsList = document.getElementById('suggestions-list');
const statusDot = document.getElementById('status-dot');
const statusText = document.getElementById('status-text');
const clearHistoryBtn = document.getElementById('clear-history-btn');
const logoutBtn = document.getElementById('logout-btn');
const userInfo = document.getElementById('user-info');

// State
let currentHistory = [];
let suggestions = [];
let isExecuting = false;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadUserInfo();
  setupEventListeners();
  checkStatus();
  loadSuggestions();
  loadHistory();
});

// Load current user info
async function loadUserInfo() {
  try {
    const response = await fetch('/api/user');
    if (response.ok) {
      const data = await response.json();
      userInfo.textContent = `👤 ${data.username}`;
    } else {
      window.location.href = '/login';
    }
  } catch (err) {
    console.error('Failed to load user info:', err);
    window.location.href = '/login';
  }
}

// Logout handler
async function handleLogout() {
  if (!confirm('Are you sure you want to logout?')) {
    return;
  }

  try {
    const response = await fetch('/api/logout', { method: 'POST' });
    if (response.ok) {
      window.location.href = '/login';
    }
  } catch (err) {
    alert('Logout failed: ' + err.message);
  }
}

// Event Listeners
function setupEventListeners() {
  executeBtn.addEventListener('click', () => executeCommand());
  logoutBtn.addEventListener('click', handleLogout);
  commandInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !isExecuting) {
      executeCommand();
    }
  });
  commandInput.addEventListener('keyup', () => {
    // Auto-complete or suggestions could go here
  });
  clearHistoryBtn.addEventListener('click', () => clearHistory());
}

// Check server status
async function checkStatus() {
  try {
    const response = await fetch('/api/health');
    if (response.ok) {
      statusDot.classList.remove('offline');
      statusText.textContent = 'Connected ✓';
    } else {
      setStatusOffline();
    }
  } catch (err) {
    setStatusOffline();
  }
}

function setStatusOffline() {
  statusDot.classList.add('offline');
  statusText.textContent = 'Offline';
}

// Execute command
async function executeCommand() {
  const cmd = commandInput.value.trim();

  if (!cmd) {
    output.innerHTML = '<span class="error">Error: Please enter a command</span>';
    return;
  }

  isExecuting = true;
  executeBtn.disabled = true;
  commandInput.disabled = true;
  output.innerHTML = `<span class="loading">Executing: ${escapeHtml(cmd)}...</span>`;

  try {
    const response = await fetch('/api/command', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command: cmd }),
    });

    const result = await response.json();

    if (result.success) {
      output.innerHTML = `<span class="success">✓ Command executed successfully</span>\n\n${escapeHtml(result.output)}`;
    } else {
      output.innerHTML = `<span class="error">✗ Command failed</span>\n${escapeHtml(result.output)}`;
      if (result.stderr) {
        output.innerHTML += `\n\n<span class="error">Error:</span>\n${escapeHtml(result.stderr)}`;
      }
    }

    // Scroll to top of output
    output.scrollTop = 0;

    // Reload history
    loadHistory();

    // Clear input
    commandInput.value = '';
  } catch (err) {
    output.innerHTML = `<span class="error">Network Error: ${escapeHtml(err.message)}</span>`;
  } finally {
    isExecuting = false;
    executeBtn.disabled = false;
    commandInput.disabled = false;
    commandInput.focus();
  }
}

// Load and display history
async function loadHistory() {
  try {
    const response = await fetch('/api/history');
    const data = await response.json();
    currentHistory = data.history;

    if (currentHistory.length === 0) {
      historyList.innerHTML = '<div style="color: #888; font-size: 12px;">No history yet</div>';
      return;
    }

    historyList.innerHTML = currentHistory
      .slice(0, 10) // Show last 10
      .map((item) => {
        const time = new Date(item.timestamp).toLocaleTimeString();
        const isError = !item.success;
        return `
          <div class="history-item ${isError ? 'error' : ''}" onclick="populateCommand('${escapeAttr(item.command)}')">
            <div class="history-cmd">${escapeHtml(item.command)}</div>
            <div class="history-time">${time} ${isError ? '❌' : '✓'}</div>
          </div>
        `;
      })
      .join('');
  } catch (err) {
    console.error('Failed to load history:', err);
  }
}

// Load suggestions
async function loadSuggestions() {
  try {
    const response = await fetch('/api/suggestions');
    const data = await response.json();
    suggestions = data.suggestions;

    // Group by category
    const grouped = {};
    suggestions.forEach((s) => {
      if (!grouped[s.category]) {
        grouped[s.category] = [];
      }
      grouped[s.category].push(s);
    });

    // Render as pick-list with categories in scrollable pane
    const categoryOrder = ['Main', 'Knowledge Base', 'Tasks', 'Refresh', 'Plans', 'History', 'Advanced', 'Help'];
    let html = '';

    categoryOrder.forEach((category) => {
      if (grouped[category] && grouped[category].length > 0) {
        html += `<div class="suggestion-category">
          <div class="suggestion-category-header">${category}</div>`;

        grouped[category].forEach((s) => {
          html += `<div class="suggestion" onclick="populateCommand('${escapeAttr(s.command)}')">
            <div class="suggestion-cmd">${escapeHtml(s.command)}</div>
            <div class="suggestion-desc">${escapeHtml(s.description)}</div>
          </div>`;
        });

        html += '</div>';
      }
    });

    suggestionsList.innerHTML = html;
  } catch (err) {
    console.error('Failed to load suggestions:', err);
  }
}

// Populate command input
function populateCommand(cmd) {
  commandInput.value = cmd;
  commandInput.focus();
  commandInput.select();
}

// Clear history
async function clearHistory() {
  if (!confirm('Clear all command history?')) {
    return;
  }

  try {
    await fetch('/api/history/clear', { method: 'POST' });
    currentHistory = [];
    historyList.innerHTML = '<div style="color: #888; font-size: 12px;">No history yet</div>';
  } catch (err) {
    output.innerHTML = `<span class="error">Failed to clear history: ${escapeHtml(err.message)}</span>`;
  }
}

// Utility functions
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

function escapeAttr(text) {
  return text.replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

// Periodic status check
setInterval(checkStatus, 30000);
