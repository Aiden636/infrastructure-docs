/**
 * Configuration Management Frontend
 * Handles UI interactions for Ansible-based cluster configuration
 */

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
  loadStatus();
  listBackups();
});

/**
 * Load overall cluster status
 */
function loadStatus() {
  testConnectivity();
  validateConfig();
  listBackups();
}

/**
 * Test connectivity to all nodes
 */
function testConnectivity() {
  const statusEl = document.getElementById('nodeStatus');
  statusEl.className = 'stat-card';
  statusEl.innerHTML = '<div class="stat-label">Connectivity Status</div><div class="stat-value"><span class="loading"></span>Testing...</div>';

  fetch('/api/config/test')
    .then(res => res.json())
    .then(data => {
      const indicator = data.success ? '<span class="status-indicator ok"></span>' : '<span class="status-indicator error"></span>';
      const status = data.success ? 'Connected' : 'Failed';
      const css = data.success ? 'status-ok' : 'status-error';

      statusEl.className = `stat-card ${css}`;
      statusEl.innerHTML = `
        <div class="stat-label">Connectivity Status</div>
        <div class="stat-value">${indicator}${status}</div>
      `;

      // Show detailed output
      showOutput('statusOutput', data.connectivity);
    })
    .catch(err => {
      statusEl.className = 'stat-card status-error';
      statusEl.innerHTML = `
        <div class="stat-label">Connectivity Status</div>
        <div class="stat-value"><span class="status-indicator error"></span>Error</div>
      `;
      showOutput('statusOutput', `Error: ${err.message}`);
    });
}

/**
 * Validate Ansible configuration
 */
function validateConfig() {
  const statusEl = document.getElementById('validationStatus');
  statusEl.className = 'stat-card';
  statusEl.innerHTML = '<div class="stat-label">Configuration Valid</div><div class="stat-value"><span class="loading"></span>Checking...</div>';

  fetch('/api/config/validate')
    .then(res => res.json())
    .then(data => {
      const indicator = data.success ? '<span class="status-indicator ok"></span>' : '<span class="status-indicator error"></span>';
      const status = data.success ? 'Valid' : 'Invalid';
      const css = data.success ? 'status-ok' : 'status-error';

      statusEl.className = `stat-card ${css}`;
      statusEl.innerHTML = `
        <div class="stat-label">Configuration Valid</div>
        <div class="stat-value">${indicator}${status}</div>
      `;
    })
    .catch(err => {
      statusEl.className = 'stat-card status-error';
      statusEl.innerHTML = `
        <div class="stat-label">Configuration Valid</div>
        <div class="stat-value"><span class="status-indicator error"></span>Error</div>
      `;
    });
}

/**
 * Test connectivity with details shown
 */
function testConnectivity() {
  showOutput('statusOutput', 'Testing connectivity to all nodes...');

  fetch('/api/config/test')
    .then(res => res.json())
    .then(data => {
      const output = data.success
        ? `✓ All nodes connected successfully\n\n${data.connectivity}`
        : `✗ Connectivity test failed\n\n${data.connectivity}`;
      showOutput('statusOutput', output);

      // Update status card
      const statusEl = document.getElementById('nodeStatus');
      const indicator = data.success ? '<span class="status-indicator ok"></span>' : '<span class="status-indicator error"></span>';
      const status = data.success ? 'Connected' : 'Failed';
      const css = data.success ? 'status-ok' : 'status-error';

      statusEl.className = `stat-card ${css}`;
      statusEl.innerHTML = `
        <div class="stat-label">Connectivity Status</div>
        <div class="stat-value">${indicator}${status}</div>
      `;
    })
    .catch(err => {
      showOutput('statusOutput', `Error testing connectivity: ${err.message}`);
    });
}

/**
 * Validate configuration with details
 */
function validateConfig() {
  showOutput('statusOutput', 'Validating Ansible configuration...');

  fetch('/api/config/validate')
    .then(res => res.json())
    .then(data => {
      const output = data.success
        ? `✓ All validation checks passed\n\n${data.validation}`
        : `✗ Validation failed\n\n${data.validation}`;
      showOutput('statusOutput', output);

      // Update status card
      const statusEl = document.getElementById('validationStatus');
      const indicator = data.success ? '<span class="status-indicator ok"></span>' : '<span class="status-indicator error"></span>';
      const status = data.success ? 'Valid' : 'Invalid';
      const css = data.success ? 'status-ok' : 'status-error';

      statusEl.className = `stat-card ${css}`;
      statusEl.innerHTML = `
        <div class="stat-label">Configuration Valid</div>
        <div class="stat-value">${indicator}${status}</div>
      `;
    })
    .catch(err => {
      showOutput('statusOutput', `Error validating configuration: ${err.message}`);
    });
}

/**
 * Create a new backup
 */
function createBackup() {
  showOutput('backupPanel', 'Creating backup... This may take a moment.');
  document.getElementById('backupPanel').classList.add('active');

  fetch('/api/config/backup', { method: 'POST' })
    .then(res => res.json())
    .then(data => {
      const output = data.success
        ? `✓ Backup created successfully\n\n${data.backup}`
        : `✗ Backup failed\n\n${data.backup}`;
      showOutput('backupPanel', output);
      listBackups(); // Refresh backup list
    })
    .catch(err => {
      showOutput('backupPanel', `Error creating backup: ${err.message}`);
    });
}

/**
 * List available backups
 */
function listBackups() {
  fetch('/api/config/backups')
    .then(res => res.json())
    .then(data => {
      // Update backup count
      document.getElementById('backupCount').innerHTML = `
        <div class="stat-label">Available Backups</div>
        <div class="stat-value">${data.count}</div>
      `;

      // Display backup list
      const container = document.getElementById('backupListContainer');
      if (data.backups && data.backups.length > 0) {
        container.innerHTML = data.backups.map(backup => `
          <div class="backup-item ${backup.latest ? 'backup-latest' : ''}">
            <div class="backup-info">
              <div class="backup-timestamp">
                ${backup.timestamp} ${backup.latest ? '(LATEST)' : ''}
              </div>
              <div class="backup-details">
                ${backup.files} files • ${backup.size}
              </div>
            </div>
            <div class="backup-actions">
              <button class="secondary" onclick="previewRestore('${backup.timestamp}')">Preview</button>
              <button class="danger" onclick="showConfirmRestore('${backup.timestamp}')">Restore</button>
            </div>
          </div>
        `).join('');
      } else {
        container.innerHTML = '<p style="color: #888;">No backups available. Create one to get started.</p>';
      }

      // Update restore modal options
      const select = document.getElementById('backupSelect');
      select.innerHTML = data.backups.map(backup => `
        <option value="${backup.timestamp}">
          ${backup.timestamp} (${backup.files} files, ${backup.size})
        </option>
      `).join('');
    })
    .catch(err => {
      console.error('Error loading backups:', err);
      document.getElementById('backupListContainer').innerHTML = `<p class="error">Error loading backups: ${err.message}</p>`;
    });
}

/**
 * Preview restore without making changes
 */
function previewRestore(timestamp) {
  showOutput('restoreOutput', `Previewing restore from ${timestamp}...`);
  document.getElementById('restoreOutput').classList.add('active');

  fetch('/api/config/restore', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ backup: timestamp, confirm: false })
  })
    .then(res => res.json())
    .then(data => {
      const output = data.success
        ? `✓ Preview mode (no changes made)\n\n${data.restore}`
        : `✗ Preview failed\n\n${data.restore}`;
      showOutput('restoreOutput', output);
    })
    .catch(err => {
      showOutput('restoreOutput', `Error previewing restore: ${err.message}`);
    });
}

/**
 * Show confirmation modal for restore
 */
function showConfirmRestore(timestamp) {
  document.getElementById('backupSelect').value = timestamp;
  document.getElementById('restoreModal').classList.add('active');
}

/**
 * Show restore modal
 */
function showRestoreModal() {
  document.getElementById('confirmRestore').checked = false;
  document.getElementById('restoreModal').classList.add('active');
}

/**
 * Close restore modal
 */
function closeRestoreModal() {
  document.getElementById('restoreModal').classList.remove('active');
}

/**
 * Perform restore operation
 */
function performRestore() {
  const backup = document.getElementById('backupSelect').value;
  const confirm = document.getElementById('confirmRestore').checked;

  if (!backup) {
    alert('Please select a backup');
    return;
  }

  const mode = confirm ? 'execute' : 'preview';
  showOutput('restoreOutput', `${mode === 'execute' ? 'Executing' : 'Previewing'} restore from ${backup}...`);
  document.getElementById('restoreOutput').classList.add('active');

  fetch('/api/config/restore', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ backup, confirm })
  })
    .then(res => res.json())
    .then(data => {
      const output = data.success
        ? `✓ Restore ${mode} completed\n\n${data.restore}`
        : `✗ Restore ${mode} failed\n\n${data.restore}`;
      showOutput('restoreOutput', output);
      closeRestoreModal();
    })
    .catch(err => {
      showOutput('restoreOutput', `Error performing restore: ${err.message}`);
    });
}

/**
 * Show container config modal
 */
function showContainerModal() {
  document.getElementById('containerInput').value = '';
  document.getElementById('containerModal').classList.add('active');
}

/**
 * Close container modal
 */
function closeContainerModal() {
  document.getElementById('containerModal').classList.remove('active');
}

/**
 * View container configuration
 */
function viewContainer() {
  const id = document.getElementById('containerInput').value.trim();

  if (!id) {
    alert('Please enter a container ID');
    return;
  }

  if (!/^\d+$/.test(id)) {
    alert('Container ID must be a number');
    return;
  }

  showOutput('containerOutput', `Loading configuration for container ${id}...`);
  document.getElementById('containerOutput').classList.add('active');

  fetch(`/api/config/container/${id}`)
    .then(res => res.json())
    .then(data => {
      const output = data.success
        ? `✓ Container ${id} configuration\n\n${data.config}`
        : `✗ Failed to load configuration\n\n${data.stderr || 'Unknown error'}`;
      showOutput('containerOutput', output);
      closeContainerModal();
    })
    .catch(err => {
      showOutput('containerOutput', `Error loading container config: ${err.message}`);
    });
}

/**
 * Display output in a panel
 */
function showOutput(elementId, content) {
  const el = document.getElementById(elementId);
  el.textContent = content;
  el.classList.add('active');
}

/**
 * Clear output panel
 */
function clearOutput(elementId) {
  const el = document.getElementById(elementId);
  el.textContent = '';
  el.classList.remove('active');
}
