/**
 * GitHub Issues Synchronization Service
 * Handles bidirectional sync between Jarvis Tasks and GitHub Issues
 *
 * Usage: const githubIssues = require('./services/github-issues');
 */

const fs = require('fs');
const path = require('path');
const githubService = require('./github');

class GitHubIssuesService {
  constructor() {
    this.syncStatePath = '/root/.jarvis_github/issue-sync-state.json';
    this.tasksPath = '/root/.jarvis_tasks';
    this.syncState = this.loadSyncState();
  }

  /**
   * Load sync state from JSON file
   */
  loadSyncState() {
    try {
      if (fs.existsSync(this.syncStatePath)) {
        const data = fs.readFileSync(this.syncStatePath, 'utf8');
        return JSON.parse(data);
      }
      return { mappings: [], lastSync: null };
    } catch (error) {
      console.error('Failed to load sync state:', error.message);
      return { mappings: [], lastSync: null };
    }
  }

  /**
   * Save sync state to JSON file
   */
  saveSyncState() {
    try {
      fs.mkdirSync(path.dirname(this.syncStatePath), { recursive: true });
      fs.writeFileSync(this.syncStatePath, JSON.stringify(this.syncState, null, 2));
      return true;
    } catch (error) {
      console.error('Failed to save sync state:', error.message);
      return false;
    }
  }

  /**
   * Find mapping by task ID
   */
  findMapping(taskId) {
    return this.syncState.mappings.find(m => m.task_id === taskId);
  }

  /**
   * Find mapping by issue number
   */
  findMappingByIssue(issueNumber) {
    return this.syncState.mappings.find(m => m.issue_number === issueNumber);
  }

  /**
   * Save a mapping between task and issue
   */
  saveMapping(taskId, issueNumber) {
    // Remove existing mapping if present
    this.syncState.mappings = this.syncState.mappings.filter(
      m => m.task_id !== taskId && m.issue_number !== issueNumber
    );

    // Add new mapping
    this.syncState.mappings.push({
      task_id: taskId,
      issue_number: issueNumber,
      synced_at: new Date().toISOString(),
      status: 'synced'
    });

    this.syncState.lastSync = new Date().toISOString();
    this.saveSyncState();
  }

  /**
   * Load a task from the file system
   */
  loadTask(taskId) {
    try {
      // Search in all task directories
      const taskDirs = [
        path.join(this.tasksPath, 'tasks'),
        path.join(this.tasksPath, 'proposed'),
        path.join(this.tasksPath, 'in_progress'),
        path.join(this.tasksPath, 'completed'),
        path.join(this.tasksPath, 'archive')
      ];

      for (const dir of taskDirs) {
        const taskFile = path.join(dir, `${taskId}.md`);
        const taskJsonFile = path.join(dir, `${taskId}.json`);

        if (fs.existsSync(taskJsonFile)) {
          const data = fs.readFileSync(taskJsonFile, 'utf8');
          return JSON.parse(data);
        }

        if (fs.existsSync(taskFile)) {
          return { id: taskId, content: fs.readFileSync(taskFile, 'utf8') };
        }
      }

      throw new Error(`Task ${taskId} not found`);
    } catch (error) {
      console.error(`Failed to load task ${taskId}:`, error.message);
      throw error;
    }
  }

  /**
   * Create a new task from GitHub issue data
   */
  async createTaskFromIssue(issue) {
    const taskId = `TASK-${Date.now()}`;
    const taskDir = path.join(this.tasksPath, 'proposed');

    try {
      fs.mkdirSync(taskDir, { recursive: true });

      const taskData = {
        id: taskId,
        title: issue.title,
        description: issue.body || '',
        priority: this.extractPriority(issue.labels),
        complexity: this.extractComplexity(issue.labels),
        status: this.extractStatus(issue.labels),
        created: issue.created_at,
        updated: issue.updated_at,
        github_issue: issue.number,
        github_url: issue.html_url,
        source: 'github-import'
      };

      const taskFile = path.join(taskDir, `${taskId}.json`);
      fs.writeFileSync(taskFile, JSON.stringify(taskData, null, 2));

      return taskId;
    } catch (error) {
      console.error(`Failed to create task from issue #${issue.number}:`, error.message);
      throw error;
    }
  }

  /**
   * Update a task with issue data
   */
  async updateTaskFromIssue(taskId, issue) {
    try {
      const task = this.loadTask(taskId);

      // Update fields from issue
      task.title = issue.title;
      task.description = issue.body || '';
      task.priority = this.extractPriority(issue.labels);
      task.complexity = this.extractComplexity(issue.labels);
      task.status = this.extractStatus(issue.labels);
      task.updated = issue.updated_at;
      task.github_issue = issue.number;
      task.github_url = issue.html_url;

      // Save updated task
      const taskDir = path.dirname(this.findTaskPath(taskId));
      const taskFile = path.join(taskDir, `${taskId}.json`);
      fs.writeFileSync(taskFile, JSON.stringify(task, null, 2));

      return task;
    } catch (error) {
      console.error(`Failed to update task ${taskId}:`, error.message);
      throw error;
    }
  }

  /**
   * Find task file path
   */
  findTaskPath(taskId) {
    const taskDirs = [
      path.join(this.tasksPath, 'tasks'),
      path.join(this.tasksPath, 'proposed'),
      path.join(this.tasksPath, 'in_progress'),
      path.join(this.tasksPath, 'completed'),
      path.join(this.tasksPath, 'archive')
    ];

    for (const dir of taskDirs) {
      const taskJsonFile = path.join(dir, `${taskId}.json`);
      if (fs.existsSync(taskJsonFile)) {
        return taskJsonFile;
      }
    }

    return null;
  }

  /**
   * Sync a task to GitHub (create or update issue)
   */
  async syncTaskToIssue(taskId) {
    try {
      githubService.log(`📤 Syncing task ${taskId} to GitHub...`);

      const task = this.loadTask(taskId);
      const mapping = this.findMapping(taskId);

      if (mapping && mapping.issue_number) {
        // Update existing issue
        const issue = await githubService.updateIssue(mapping.issue_number, task);
        githubService.log(`✅ Updated GitHub Issue #${issue.number}`);
        return issue;
      } else {
        // Create new issue
        const issue = await githubService.createIssue(task);
        this.saveMapping(taskId, issue.number);
        githubService.log(`✅ Created GitHub Issue #${issue.number} for ${taskId}`);
        return issue;
      }
    } catch (error) {
      githubService.log(`❌ Failed to sync task ${taskId}: ${error.message}`);
      throw error;
    }
  }

  /**
   * Import GitHub issues as tasks
   */
  async importIssues(options = {}) {
    try {
      githubService.log('📥 Importing GitHub issues as tasks...');

      const issues = await githubService.listIssues({
        state: options.state || 'open',
        labels: options.labels || ['jarvis-task']
      });

      const results = {
        imported: 0,
        updated: 0,
        total: issues.length,
        errors: [],
        taskIds: []
      };

      for (const issue of issues) {
        try {
          const mapping = this.findMappingByIssue(issue.number);

          if (mapping && mapping.task_id) {
            // Update existing task
            await this.updateTaskFromIssue(mapping.task_id, issue);
            results.updated++;
            results.taskIds.push(mapping.task_id);
            githubService.log(`🔄 Updated ${mapping.task_id} from Issue #${issue.number}`);
          } else {
            // Create new task
            const taskId = await this.createTaskFromIssue(issue);
            this.saveMapping(taskId, issue.number);
            results.imported++;
            results.taskIds.push(taskId);
            githubService.log(`✅ Created ${taskId} from Issue #${issue.number}`);
          }
        } catch (error) {
          results.errors.push({
            issue_number: issue.number,
            issue_title: issue.title,
            error: error.message
          });
          githubService.log(`⚠️  Error importing Issue #${issue.number}: ${error.message}`);
        }
      }

      githubService.log(`📊 Import summary: ${results.imported} imported, ${results.updated} updated, ${results.errors.length} errors`);
      return results;
    } catch (error) {
      githubService.log(`❌ Failed to import issues: ${error.message}`);
      throw error;
    }
  }

  /**
   * Extract priority from GitHub labels
   */
  extractPriority(labels) {
    if (!labels) return 'P2';

    const labelArray = Array.isArray(labels) ? labels : (labels || []);
    const priorityLabel = labelArray.find(l =>
      l.name ? l.name.match(/^P[0-3]$/i) : l.match(/^P[0-3]$/i)
    );

    if (priorityLabel) {
      const name = priorityLabel.name || priorityLabel;
      return name.toUpperCase();
    }

    return 'P2';
  }

  /**
   * Extract complexity from GitHub labels
   */
  extractComplexity(labels) {
    if (!labels) return 'unknown';

    const labelArray = Array.isArray(labels) ? labels : (labels || []);
    const complexityLabel = labelArray.find(l => {
      const name = l.name || l;
      return name.includes('complexity');
    });

    if (complexityLabel) {
      const name = complexityLabel.name || complexityLabel;
      return name.replace('-complexity', '');
    }

    return 'unknown';
  }

  /**
   * Extract status from GitHub labels
   */
  extractStatus(labels) {
    if (!labels) return 'pending';

    const labelArray = Array.isArray(labels) ? labels : (labels || []);
    const statusLabel = labelArray.find(l => {
      const name = l.name || l;
      return ['in-progress', 'completed', 'pending', 'blocked'].includes(name);
    });

    if (statusLabel) {
      const name = statusLabel.name || statusLabel;
      return name === 'in-progress' ? 'in_progress' : name;
    }

    return 'pending';
  }

  /**
   * Get sync status
   */
  getSyncStatus() {
    return {
      total_mappings: this.syncState.mappings.length,
      last_sync: this.syncState.lastSync,
      mappings: this.syncState.mappings.slice(0, 10) // Return last 10
    };
  }

  /**
   * Clear sync state (for testing)
   */
  clearSyncState() {
    this.syncState = { mappings: [], lastSync: null };
    this.saveSyncState();
  }
}

module.exports = new GitHubIssuesService();
