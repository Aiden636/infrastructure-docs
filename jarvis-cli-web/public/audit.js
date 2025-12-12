/**
 * Jarvis Audit Summary Page Frontend
 * Displays nightly audit reports and manages critique submissions
 */

// State
let auditData = null;
let critiques = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  loadAudit();
  loadCritiques();
  loadCritiqueSummary();
  setupFormHandlers();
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

// Load latest audit report
async function loadAudit() {
  try {
    const response = await fetch('/api/audit/latest');
    const data = await response.json();

    if (data.success && data.audit) {
      auditData = data.audit;
      renderAuditSummary(data.audit);
      renderAuditContent(data.audit.content);
      updateAuditStats(data.audit);
    } else {
      document.getElementById('audit-summary').innerHTML =
        '<div class="error-message">No audit report available. Check back after the nightly audit runs.</div>';
    }
  } catch (err) {
    console.error('Failed to load audit:', err);
    document.getElementById('audit-summary').innerHTML =
      '<div class="error-message">Failed to load audit. Please refresh.</div>';
  }
}

// Render audit summary
function renderAuditSummary(audit) {
  const summaryHtml = `
    <div class="audit-summary">
      <div class="summary-row">
        <span class="summary-label">📅 Audit Date</span>
        <span class="summary-value">${audit.date || 'Unknown'}</span>
      </div>
      <div class="summary-row">
        <span class="summary-label">⏰ Generated</span>
        <span class="summary-value">${audit.generated || 'Unknown'}</span>
      </div>
      <div class="summary-row">
        <span class="summary-label">🏢 Cluster</span>
        <span class="summary-value">${audit.cluster || 'Havok-Cluster'}</span>
      </div>
      <div class="summary-row">
        <span class="summary-label">📊 Nodes Online</span>
        <span class="summary-value"><span class="status-badge status-ok">${audit.nodes_online || '3/3'}</span></span>
      </div>
      <div class="summary-row">
        <span class="summary-label">🐳 Containers</span>
        <span class="summary-value"><span class="status-badge status-ok">${audit.containers_total || '16'} Running</span></span>
      </div>
      <div class="summary-row">
        <span class="summary-label">💾 Storage Health</span>
        <span class="summary-value"><span class="status-badge status-ok">${audit.storage_health || '✅ Healthy'}</span></span>
      </div>
      <div class="summary-row">
        <span class="summary-label">⚙️ Ceph Status</span>
        <span class="summary-value"><span class="status-badge status-ok">${audit.ceph_status || 'HEALTH_OK'}</span></span>
      </div>
    </div>
  `;

  document.getElementById('audit-summary').innerHTML = summaryHtml;
}

// Render full audit content
function renderAuditContent(content) {
  if (content) {
    document.getElementById('audit-content').textContent = content;
  } else {
    document.getElementById('audit-content').textContent = 'No detailed audit content available.';
  }
}

// Update statistics cards
function updateAuditStats(audit) {
  // Extract stats from audit or use defaults
  const nodesOnline = audit.nodes_online || '3/3';
  const containersTotal = audit.containers_total || '16';
  const critiquesCount = critiques.length;
  const storageAvail = audit.storage_available || '35 TiB';

  document.getElementById('stat-nodes').textContent = nodesOnline;
  document.getElementById('stat-containers').textContent = containersTotal;
  document.getElementById('stat-critiques').textContent = critiquesCount;
  document.getElementById('stat-storage').textContent = storageAvail;
}

// Load critique summary report
async function loadCritiqueSummary() {
  try {
    const response = await fetch('/api/audit/critique-summary?format=markdown');
    const data = await response.json();

    if (data.success && data.summary) {
      renderCritiqueSummary(data.summary);
    } else {
      document.getElementById('critique-summary-report').innerHTML =
        '<div class="no-critiques">No critiques submitted yet.</div>';
    }
  } catch (err) {
    console.error('Failed to load critique summary:', err);
    document.getElementById('critique-summary-report').innerHTML =
      '<div class="error-message">Failed to load critique summary.</div>';
  }
}

// Render critique summary report
function renderCritiqueSummary(summaryText) {
  const summaryDiv = document.getElementById('critique-summary-report');
  if (!summaryText || summaryText.trim() === '') {
    summaryDiv.innerHTML = '<div class="no-critiques">No critiques submitted yet.</div>';
    return;
  }

  // Convert markdown to HTML
  let html = summaryText
    .replace(/^## (.*?)$/gm, '<h3 style="color: #64c8ff; margin: 15px 0 10px 0; font-size: 14px;">$1</h3>')
    .replace(/^\*\*(.*?)\*\*:\s+(.*?)$/gm, '<div style="margin: 8px 0;"><span style="color: #64c8ff; font-weight: 600;">$1:</span> <span style="color: #e0e0e0;">$2</span></div>')
    .replace(/^- (.*?)$/gm, '<div style="margin: 6px 0 6px 20px; color: #e0e0e0;">• $1</div>')
    .replace(/^\.\.\. and (.*?)$/gm, '<div style="margin: 10px 0 0 20px; color: #888; font-style: italic;">... and $1</div>')
    .replace(/\n\n/g, '</div><div style="margin: 10px 0;">');

  summaryDiv.innerHTML = `<div style="margin: 10px 0;">${html}</div>`;
}

// Load critiques from previous cycles
async function loadCritiques() {
  try {
    const response = await fetch('/api/audit/critiques');
    const data = await response.json();

    if (data.success && data.critiques && Array.isArray(data.critiques)) {
      // Always replace the entire list, don't append
      critiques = data.critiques;
      renderCritiques(critiques);
      // Update the stats count
      const statElement = document.getElementById('stat-critiques');
      if (statElement) {
        statElement.textContent = critiques.length;
      }
    } else {
      critiques = []; // Ensure empty state
      document.getElementById('critiques-list').innerHTML =
        '<div class="no-critiques">No critiques submitted yet. Be the first to provide feedback!</div>';
    }
  } catch (err) {
    console.error('Failed to load critiques:', err);
    document.getElementById('critiques-list').innerHTML =
      '<div class="error-message">Failed to load critiques.</div>';
  }
}

// Render critiques list
function renderCritiques(critiqueList) {
  const critiquesList = document.getElementById('critiques-list');

  if (critiqueList.length === 0) {
    // Clear and replace entirely - don't append
    critiquesList.innerHTML =
      '<div class="no-critiques">No critiques submitted yet. Your feedback helps improve future audits!</div>';
    return;
  }

  // Sort and render
  const sortedCritiques = critiqueList.sort((a, b) => new Date(b.submitted) - new Date(a.submitted));
  const html = sortedCritiques
    .map((critique, index) => {
      const date = new Date(critique.submitted).toLocaleString();
      const categoryColor = getCategoryColor(critique.category);
      const severityBadge = `<span class="status-badge status-${getSeverityColor(critique.severity)}">${critique.severity}</span>`;
      const critiqueId = critique.id || `critique-${index}-${critique.submitted}`;

      return `
        <div class="critique-item" data-critique-id="${critiqueId}">
          <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
            <span class="critique-category">${critique.category}</span>
            <div style="display: flex; gap: 8px; align-items: center;">
              ${severityBadge}
              <button class="action-btn edit-btn" onclick="editCritique('${critiqueId.replace(/'/g, "\\'")}', '${critique.category}', '${critique.severity}', '${escapeHtml(critique.text).replace(/'/g, "\\'")}')">✏️ Edit</button>
              <button class="action-btn delete-btn" onclick="deleteCritique('${critiqueId.replace(/'/g, "\\'")}')">🗑️ Delete</button>
            </div>
          </div>
          <div class="critique-text">${escapeHtml(critique.text)}</div>
          <div class="critique-date">Submitted: ${date}</div>
        </div>
      `;
    })
    .join('');

  document.getElementById('critiques-list').innerHTML = html;
}

// Setup form handlers
function setupFormHandlers() {
  document.querySelector('form').addEventListener('submit', submitCritique);
}

// Submit critique (also handles updates)
async function submitCritique(event) {
  event.preventDefault();

  const category = document.getElementById('critique-category').value;
  const text = document.getElementById('critique-text').value.trim();
  const severity = document.getElementById('critique-severity').value;
  const messageDiv = document.getElementById('critique-message');
  const form = event.target;
  const editingId = form.dataset.editingCritiqueId;

  if (!category || !text) {
    messageDiv.innerHTML = '<div class="error-message">Category and Critique are required</div>';
    return;
  }

  // Show loading state
  const actionText = editingId ? 'Updating' : 'Submitting';
  messageDiv.innerHTML = `<div class="loading"><span class="spinner"></span>${actionText} critique...</div>`;

  try {
    // Determine method and endpoint based on whether we're editing
    const method = editingId ? 'PUT' : 'POST';
    const endpoint = editingId ? `/api/audit/critiques/${editingId}` : '/api/audit/add-critique';

    const response = await fetch(endpoint, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category,
        text,
        severity,
        source: 'hub-portal'
      })
    });

    if (response.ok) {
      const action = editingId ? 'updated' : 'submitted';
      messageDiv.innerHTML = `<div class="success-message">✓ Critique ${action}! It will be reviewed in the next audit cycle.</div>`;

      // Reset form and clear editing state
      form.reset();
      delete form.dataset.editingCritiqueId;
      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.textContent = 'Submit Critique';

      // Refresh critiques list
      setTimeout(() => {
        loadCritiques();
        messageDiv.innerHTML = '';
      }, 1500);
    } else {
      const error = await response.json();
      messageDiv.innerHTML = `<div class="error-message">Error: ${error.message || 'Failed to submit critique'}</div>`;
    }
  } catch (err) {
    messageDiv.innerHTML = `<div class="error-message">Error: ${err.message}</div>`;
  }
}

// Refresh audit
async function refreshAudit() {
  document.getElementById('audit-summary').innerHTML = '<div class="loading"><span class="spinner"></span>Refreshing...</div>';
  await loadAudit();
}

// Navigation
function goBack() {
  window.location.href = '/';
}

// Utility functions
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

function getCategoryColor(category) {
  const colors = {
    'Finding': '#ff6b6b',
    'Recommendation': '#64c8ff',
    'Optimization': '#4ade80',
    'Alert': '#ffa500',
    'Feedback': '#b19cd9',
  };
  return colors[category] || '#64c8ff';
}

function getSeverityColor(severity) {
  const colors = {
    'Low': 'ok',
    'Medium': 'warning',
    'High': 'warning',
    'Critical': 'critical',
  };
  return colors[severity] || 'ok';
}

// Edit critique
function editCritique(critiqueId, category, severity, text) {
  // Pre-fill the form with current critique data
  document.getElementById('critique-category').value = category;
  document.getElementById('critique-severity').value = severity;
  document.getElementById('critique-text').value = text;

  // Store the critique ID for update
  const form = document.querySelector('form');
  form.dataset.editingCritiqueId = critiqueId;

  // Update button text
  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.textContent = 'Update Critique';

  // Scroll to form
  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  document.getElementById('critique-text').focus();
}

// Delete critique
async function deleteCritique(critiqueId) {
  if (!confirm('Are you sure you want to delete this critique?')) {
    return;
  }

  try {
    const response = await fetch(`/api/audit/critiques/${critiqueId}`, {
      method: 'DELETE'
    });

    if (response.ok) {
      alert('Critique deleted successfully');
      loadCritiques(); // Refresh the list
    } else {
      const error = await response.json();
      alert(`Error: ${error.message || 'Failed to delete critique'}`);
    }
  } catch (err) {
    alert(`Error: ${err.message}`);
  }
}

// Auto-refresh audit every 2 minutes
setInterval(loadAudit, 120000);

// Auto-refresh critiques every 2 minutes (in sync with audit)
setInterval(loadCritiques, 120000);
