/**
 * Jarvis Tasks Page Frontend
 * Displays incomplete infrastructure tasks and allows submitting new tasks for audit
 */

// State
let allTasks = [];
let currentFilter = 'all';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadTasks();
  setupFilterButtons();
  setupFormHandlers();
  checkAuth();
});

// Check authentication
async function checkAuth() {
  try {
    const response = await fetch('/api/user');
    if (!response.ok) {
      window.location.href = '/login';
    }
  } catch (err) {
    window.location.href = '/login';
  }
}

// Load tasks from API
async function loadTasks() {
  try {
    const response = await fetch('/api/tasks');
    const data = await response.json();

    if (data.tasks && Array.isArray(data.tasks)) {
      allTasks = data.tasks;

      // Also load proposed tasks
      try {
        const proposedResponse = await fetch('/api/tasks/proposed');
        const proposedData = await proposedResponse.json();
        if (proposedData.proposed_tasks && Array.isArray(proposedData.proposed_tasks)) {
          // Add proposed tasks to the list with a special marker
          const proposedTasks = proposedData.proposed_tasks.map(task => ({
            ...task,
            status: 'Proposed',
            priority: task.priority || 'P2',
            isProposed: true
          }));
          allTasks = allTasks.concat(proposedTasks);
        }
      } catch (err) {
        console.log('No proposed tasks available');
      }

      renderTasks();
      updateStats();
    }
  } catch (err) {
    console.error('Failed to load tasks:', err);
    document.getElementById('incomplete-tasks-list').innerHTML =
      '<div class="error-message">Failed to load tasks. Please refresh the page.</div>';
  }
}

// Render tasks
function renderTasks() {
  // Separate proposed from actual incomplete tasks
  const proposedTasks = allTasks.filter(t => t.isProposed === true);

  const incompleteTasks = allTasks.filter(t => {
    if (!t.status || t.isProposed === true) return false; // Exclude proposed tasks from incomplete
    const status = t.status.toLowerCase();

    // First check for explicitly incomplete statuses
    if (status.includes('pending') ||
        status.includes('in progress') ||
        status.includes('planned') ||
        status.includes('nearly complete') ||
        status.includes('in-progress') ||
        status.includes('monitoring') ||
        status.includes('active') && status.includes('phase')) {
      return true;
    }

    // Exclude if it's marked as COMPLETE or FULLY VERIFIED (but not NEARLY COMPLETE)
    if (status.includes('complete') && !status.includes('nearly')) {
      return false;
    }

    return false;
  });

  const completedTasks = allTasks.filter(t => {
    if (!t.status || t.isProposed === true) return false; // Exclude proposed tasks
    const status = t.status.toLowerCase();

    // Must contain complete but not "nearly complete"
    // And must not be in progress
    return status.includes('complete') &&
           !status.includes('nearly') &&
           !status.includes('in progress');
  }); // Show all completed tasks (exclude proposed and incomplete)

  // Filter incomplete tasks
  let filtered = incompleteTasks;
  if (currentFilter !== 'all') {
    filtered = incompleteTasks.filter(t =>
      t.priority && t.priority.startsWith(currentFilter)
    );
  }

  // Render incomplete
  const incompleteList = document.getElementById('incomplete-tasks-list');
  if (filtered.length === 0) {
    incompleteList.innerHTML = '<div class="no-tasks">🎉 All tasks completed!</div>';
  } else {
    incompleteList.innerHTML = filtered
      .sort((a, b) => {
        // Sort by priority
        const priorityOrder = { 'P0': 0, 'P1': 1, 'P2': 2 };
        const aPri = priorityOrder[a.priority] ?? 999;
        const bPri = priorityOrder[b.priority] ?? 999;
        return aPri - bPri;
      })
      .map(task => renderTaskItem(task))
      .join('');
  }

  // Render proposed tasks (if container exists)
  const proposedList = document.getElementById('proposed-tasks-list');
  if (proposedList) {
    if (proposedTasks.length === 0) {
      proposedList.innerHTML = '<div class="no-tasks">No proposed tasks</div>';
    } else {
      proposedList.innerHTML = proposedTasks
        .sort((a, b) => {
          // Sort by priority
          const priorityOrder = { 'P0': 0, 'P1': 1, 'P2': 2 };
          const aPri = priorityOrder[a.priority] ?? 999;
          const bPri = priorityOrder[b.priority] ?? 999;
          return aPri - bPri;
        })
        .map(task => renderTaskItem(task))
        .join('');
    }
  }

  // Render completed
  const completedList = document.getElementById('completed-tasks-list');
  if (completedTasks.length === 0) {
    completedList.innerHTML = '<div class="no-tasks">No completed tasks yet</div>';
  } else {
    completedList.innerHTML = completedTasks
      .map(task => renderTaskItem(task, true))
      .join('');
  }
}

// Generate short descriptor from task data
function getTaskDescriptor(task) {
  // First priority: use task.id if it exists
  if (task.id) return task.id;

  // Second priority: use task.title if it exists
  if (task.title) {
    const title = task.title;
    const words = title.split(/[\s\-_]+/);
    let descriptor = words.slice(0, 3).join(' ').trim();
    if (descriptor.length > 30) {
      descriptor = descriptor.substring(0, 27) + '...';
    }
    return descriptor || 'Task';
  }

  // Third priority: use task.name (e.g., "task-002")
  // Extract the task number and create a meaningful descriptor
  if (task.name) {
    // task.name is like "task-002", "task-003", etc.
    // We need to fetch the actual title from the file, but for now use the name
    return task.name.toUpperCase(); // "TASK-002", "TASK-003"
  }

  // Fallback
  return 'Task';
}

// Render individual task
function renderTaskItem(task, isCompleted = false) {
  const priorityClass = `priority-${(task.priority || 'p2').toLowerCase()}`;
  const priorityLabel = task.priority || 'P2';
  const statusClass = isCompleted ? 'success-message' : 'task-status';
  // Use descriptor from API if available, otherwise compute it
  const descriptor = task.descriptor || getTaskDescriptor(task);

  // Check if this is a pending/proposed task (eligible for AI planning)
  const isPending = task.status && (
    task.status.toLowerCase().includes('pending') ||
    task.status.toLowerCase().includes('proposed') ||
    task.status.toLowerCase().includes('planned')
  );

  const aiPlanButton = isPending ? `
    <button class="ai-plan-btn" onclick="generateAIPlan('${escapeHtml(task.title || task.name || 'Task')}', '${task.priority || 'P2'}')">
      🤖 Generate Plan
    </button>
  ` : '';

  const actionButtons = task.isProposed ? `
    <div class="task-actions">
      <button class="action-btn edit-btn" onclick="editProposedTask('${task.id}', '${escapeHtml(task.title).replace(/'/g, "\\'")}', '${task.priority}', '${task.complexity || ''}', '${escapeHtml(task.description || '').replace(/'/g, "\\'").substring(0, 150)}')">✏️ Edit</button>
      <button class="action-btn delete-btn" onclick="deleteProposedTask('${task.id}', '${escapeHtml(task.title).replace(/'/g, "\\'")}')" style="margin-left: 5px;">🗑️ Delete</button>
    </div>
  ` : `
    <div class="task-actions">
      <button class="action-btn" onclick="openUpdateTaskModal('${escapeHtml(task.name || task.id || 'Task').replace(/'/g, "\\'")}', '${escapeHtml(task.title || task.name || 'Task').replace(/'/g, "\\'")}', '${task.status || 'Pending'}')">📝 Update Status</button>
    </div>
  `;

  return `
    <div class="task-item">
      <div class="task-header">
        <span class="task-id">${escapeHtml(descriptor)}</span>
        <span class="task-priority ${priorityClass}">${priorityLabel}</span>
      </div>
      <div class="task-title">${escapeHtml(task.title || task.name || 'Untitled')}</div>
      ${task.description ? `<div class="task-description">${escapeHtml(task.description).substring(0, 150)}...</div>` : ''}
      <div class="task-meta">
        <span class="${statusClass}">${task.status || 'Pending'}</span>
        ${task.complexity ? `<span>Complexity: ${task.complexity}</span>` : ''}
        ${task.created ? `<span>${new Date(task.created).toLocaleDateString()}</span>` : ''}
      </div>
      ${actionButtons}
      ${aiPlanButton}
    </div>
  `;
}

// Update statistics
function updateStats() {
  const totalCount = allTasks.length;
  const incompleteCount = allTasks.filter(t =>
    t.status && (t.status.toLowerCase().includes('pending') ||
                 t.status.toLowerCase().includes('in progress') ||
                 t.status.toLowerCase().includes('planned'))
  ).length;
  const p1Count = allTasks.filter(t => t.priority === 'P1').length;
  const p2Count = allTasks.filter(t => t.priority === 'P2').length;

  document.getElementById('total-tasks').textContent = totalCount;
  document.getElementById('incomplete-tasks').textContent = incompleteCount;
  document.getElementById('p1-tasks').textContent = p1Count;
  document.getElementById('p2-tasks').textContent = p2Count;
}

// Setup filter buttons
function setupFilterButtons() {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      // Update active state
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');

      // Update filter and render
      currentFilter = e.target.getAttribute('data-filter') || 'all';
      renderTasks();
    });
  });
}

// Setup form handlers
function setupFormHandlers() {
  const form = document.getElementById('new-task-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    await submitNewTask();
  });
}

// Modal handlers
function openNewTaskModal() {
  document.getElementById('newTaskModal').classList.add('active');
  document.getElementById('task-title').focus();
}

function closeNewTaskModal() {
  document.getElementById('newTaskModal').classList.remove('active');
  document.getElementById('new-task-form').reset();
  document.getElementById('modal-message').innerHTML = '';
}

// Submit new task (or update existing)
async function submitNewTask() {
  const title = document.getElementById('task-title').value.trim();
  const priority = document.getElementById('task-priority').value;
  const description = document.getElementById('task-description').value.trim();
  const complexity = document.getElementById('task-complexity').value;
  const messageDiv = document.getElementById('modal-message');
  const form = document.getElementById('new-task-form');
  const editingTaskId = form.dataset.editingTaskId;

  if (!title || !priority) {
    messageDiv.innerHTML = '<div class="error-message">Title and Priority are required</div>';
    return;
  }

  // Show loading state
  const action = editingTaskId ? 'Updating' : 'Submitting';
  messageDiv.innerHTML = `<div class="loading"><span class="spinner"></span>${action} task...</div>`;

  try {
    // Determine method and endpoint based on whether we're editing
    const method = editingTaskId ? 'PUT' : 'POST';
    const endpoint = editingTaskId ? `/api/tasks/proposed/${editingTaskId}` : '/api/tasks/add';

    const response = await fetch(endpoint, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        priority,
        description,
        complexity,
        source: 'hub-portal'
      })
    });

    if (response.ok) {
      const result = await response.json();
      const successMsg = editingTaskId
        ? '✓ Task updated successfully'
        : '✓ Task submitted for audit review. It will be processed by the nightly audit system.';
      messageDiv.innerHTML = `<div class="success-message">${successMsg}</div>`;

      // Reset form and clear editing state
      setTimeout(() => {
        form.reset();
        delete form.dataset.editingTaskId;
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.textContent = 'Submit Task';
        closeNewTaskModal();
        loadTasks(); // Refresh task list
      }, 1500);
    } else {
      const error = await response.json();
      messageDiv.innerHTML = `<div class="error-message">Error: ${error.message || 'Failed to submit task'}</div>`;
    }
  } catch (err) {
    messageDiv.innerHTML = `<div class="error-message">Error: ${err.message}</div>`;
  }
}

// Generate AI implementation plan for a task
async function generateAIPlan(taskTitle, priority) {
  // Show modal with loading state
  const modal = document.getElementById('aiPlanModal');
  const contentDiv = document.getElementById('ai-plan-content');

  modal.classList.add('active');
  contentDiv.innerHTML = '<div class="loading"><span class="spinner"></span>Generating implementation plan with AI...</div>';

  try {
    const response = await fetch('/api/tasks/generate-plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        taskTitle,
        priority
      })
    });

    if (response.ok) {
      const result = await response.json();
      contentDiv.innerHTML = `
        <div class="plan-content">
          <h3>Implementation Plan</h3>
          <pre>${escapeHtml(result.plan)}</pre>
          <button class="secondary" onclick="copyPlanToClipboard('${result.plan.replace(/'/g, "\\'")}')">📋 Copy Plan</button>
        </div>
      `;
    } else {
      const error = await response.json();
      contentDiv.innerHTML = `<div class="error-message">Error: ${error.message || 'Failed to generate plan'}</div>`;
    }
  } catch (err) {
    contentDiv.innerHTML = `<div class="error-message">Error: ${err.message}</div>`;
  }
}

// Copy AI plan to clipboard
function copyPlanToClipboard(text) {
  // Unescape HTML entities
  const textarea = document.createElement('textarea');
  textarea.innerHTML = text;
  const unescapedText = textarea.textContent;

  navigator.clipboard.writeText(unescapedText).then(() => {
    alert('Plan copied to clipboard!');
  }).catch(() => {
    alert('Failed to copy to clipboard');
  });
}

// Close AI plan modal
function closeAIPlanModal() {
  document.getElementById('aiPlanModal').classList.remove('active');
  document.getElementById('ai-plan-content').innerHTML = '';
}

// Navigation
function goBack() {
  window.location.href = '/';
}

// Utility function
function escapeHtml(text) {
  if (!text) return '';
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

// Edit proposed task
function editProposedTask(taskId, title, priority, complexity, description) {
  // Fill the form with current task data
  document.getElementById('task-title').value = title;
  document.getElementById('task-priority').value = priority;
  document.getElementById('task-complexity').value = complexity;
  document.getElementById('task-description').value = description;

  // Store the task ID for update
  const form = document.getElementById('new-task-form');
  form.dataset.editingTaskId = taskId;

  // Update button text and open modal
  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.textContent = 'Update Task';

  openNewTaskModal();
  document.getElementById('task-title').focus();
}

// Delete proposed task
async function deleteProposedTask(taskId, taskTitle) {
  if (!confirm(`Are you sure you want to delete "${taskTitle}"?`)) {
    return;
  }

  try {
    const response = await fetch(`/api/tasks/proposed/${taskId}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      alert('Task deleted successfully');
      loadTasks();
    } else {
      const error = await response.json();
      alert(`Error: ${error.message || 'Failed to delete task'}`);
    }
  } catch (err) {
    alert(`Error: ${err.message}`);
  }
}

// Open task status update modal
function openUpdateTaskModal(taskName, taskTitle, currentStatus) {
  // Store task name for later
  document.getElementById('updateTaskModal').dataset.taskName = taskName;
  document.getElementById('update-task-name').value = taskTitle;
  document.getElementById('update-task-status').value = currentStatus || '';
  document.getElementById('update-task-notes').value = '';
  document.getElementById('status-message').innerHTML = '';
  document.getElementById('updateTaskModal').classList.add('active');
  document.getElementById('update-task-status').focus();

  // Setup form submission
  const form = document.getElementById('update-task-form');
  form.onsubmit = async (e) => {
    e.preventDefault();
    await submitTaskStatusUpdate();
  };
}

// Close task status update modal
function closeUpdateTaskModal() {
  document.getElementById('updateTaskModal').classList.remove('active');
  document.getElementById('update-task-form').reset();
  document.getElementById('status-message').innerHTML = '';
}

// Submit task status update
async function submitTaskStatusUpdate() {
  const taskName = document.getElementById('updateTaskModal').dataset.taskName;
  const newStatus = document.getElementById('update-task-status').value;
  const notes = document.getElementById('update-task-notes').value.trim();
  const messageDiv = document.getElementById('status-message');

  if (!newStatus) {
    messageDiv.innerHTML = '<div class="error-message">Status is required</div>';
    return;
  }

  // Show loading state
  messageDiv.innerHTML = '<div class="loading"><span class="spinner"></span>Updating task status...</div>';

  try {
    const response = await fetch(`/api/tasks/update-status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        taskName: taskName,
        status: newStatus,
        notes: notes
      })
    });

    if (response.ok) {
      const result = await response.json();
      messageDiv.innerHTML = '<div class="success-message">✓ Task status updated successfully</div>';

      // Refresh task list after 1.5 seconds
      setTimeout(() => {
        closeUpdateTaskModal();
        loadTasks();
      }, 1500);
    } else {
      const error = await response.json();
      messageDiv.innerHTML = `<div class="error-message">Error: ${error.message || 'Failed to update task'}</div>`;
    }
  } catch (err) {
    messageDiv.innerHTML = `<div class="error-message">Error: ${err.message}</div>`;
  }
}

// Auto-refresh every 30 seconds
setInterval(loadTasks, 30000);

// Task Command Functions

// Execute a task command and display output
async function executeTaskCommand(command, displayName) {
  const modal = document.getElementById('commandOutputModal');
  const titleDiv = document.getElementById('command-modal-title');
  const bodyDiv = document.getElementById('command-modal-body');

  modal.classList.add('active');
  titleDiv.textContent = `${displayName}`;
  bodyDiv.innerHTML = '<div class="command-loading"><span class="spinner"></span>Executing command...</div>';

  try {
    const response = await fetch('/api/tasks/execute-command', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ command })
    });

    if (response.ok) {
      const result = await response.json();
      const output = result.output || 'No output';
      bodyDiv.innerHTML = `<div class="command-output">${escapeHtml(output)}</div>`;
      // Store output for copying
      document.getElementById('commandOutputModal').dataset.output = output;
    } else {
      const error = await response.json();
      bodyDiv.innerHTML = `<div class="command-error">Error: ${error.message || 'Command failed'}</div>`;
    }
  } catch (err) {
    bodyDiv.innerHTML = `<div class="command-error">Error: ${err.message}</div>`;
  }
}

// Refresh tasks from filesystem
function refreshTasks() {
  // Execute the refresh command and reload task list when done
  executeTaskCommand('jarvis-ai-hub task refresh analyze', '🔄 Refreshing Tasks');

  // Reload tasks after a short delay to let the refresh complete
  setTimeout(() => {
    loadTasks();
    console.log('Tasks reloaded after refresh');
  }, 2000);
}

// View task index
function viewTaskIndex() {
  executeTaskCommand('cat /root/.jarvis_tasks/README.md', '📑 Task System Index');
}

// Run task manager
function runTaskManager() {
  executeTaskCommand('jarvis-ai-hub task status', '⚙️ Task Manager Status');
}

// View cluster knowledge
function viewClusterKnowledge() {
  executeTaskCommand('head -50 /root/.jarvis_cluster_knowledge.md', '📚 Cluster Knowledge Base');
}

// Close command output modal
function closeCommandOutputModal() {
  document.getElementById('commandOutputModal').classList.remove('active');
  document.getElementById('command-modal-body').innerHTML = '';
  document.getElementById('commandOutputModal').dataset.output = '';
}

// Copy command output to clipboard
function copyCommandOutput() {
  const output = document.getElementById('commandOutputModal').dataset.output;
  if (output) {
    navigator.clipboard.writeText(output).then(() => {
      alert('Output copied to clipboard!');
    }).catch(() => {
      alert('Failed to copy to clipboard');
    });
  }
}
