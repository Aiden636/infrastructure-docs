/**
 * GitHub Integration Service
 * Handles configuration backup and GitHub API interactions
 *
 * Usage: const githubService = require('./services/github');
 */

const { Octokit } = require('@octokit/rest');
const simpleGit = require('simple-git');
const fs = require('fs');
const path = require('path');
const { execSync, spawnSync } = require('child_process');

class GitHubService {
  constructor() {
    this.configPath = '/root/.jarvis_github/config.json';
    this.config = this.loadConfig();
    this.gitRepo = simpleGit('/root/havok-cluster-repo');
    this.logPath = '/var/log/jarvis-github-sync.log';

    // Initialize Octokit with token from environment or GitHub CLI
    const token = process.env.GITHUB_TOKEN || this.getGitHubToken();
    if (token) {
      this.octokit = new Octokit({ auth: token });
      const [owner, repo] = this.config.repository.split('/');
      this.repoOwner = owner;
      this.repoName = repo;
    } else {
      this.octokit = null;
      console.warn('GitHub token not configured');
    }
  }

  /**
   * Load configuration from JSON file
   */
  loadConfig() {
    try {
      if (fs.existsSync(this.configPath)) {
        const data = fs.readFileSync(this.configPath, 'utf8');
        return JSON.parse(data);
      }
      console.warn('Config file not found:', this.configPath);
      return {};
    } catch (error) {
      console.error('Failed to load config:', error.message);
      return {};
    }
  }

  /**
   * Save configuration to JSON file
   */
  saveConfig(config) {
    try {
      fs.writeFileSync(this.configPath, JSON.stringify(config, null, 2));
      return true;
    } catch (error) {
      console.error('Failed to save config:', error.message);
      return false;
    }
  }

  /**
   * Get GitHub token from GitHub CLI
   */
  getGitHubToken() {
    try {
      const token = execSync('gh auth token', { encoding: 'utf8', stdio: ['pipe', 'pipe', 'ignore'] });
      return token.trim();
    } catch (error) {
      return null;
    }
  }

  /**
   * Check GitHub CLI authentication status
   */
  checkAuthStatus() {
    try {
      execSync('gh auth status', { stdio: 'ignore' });
      return { authenticated: true, message: 'GitHub CLI authenticated' };
    } catch (error) {
      return {
        authenticated: false,
        message: 'GitHub CLI not authenticated. Run: gh auth login'
      };
    }
  }

  /**
   * Initialize repository with GitHub remote
   */
  async initializeRepo() {
    try {
      const remotes = await this.gitRepo.getRemotes(true);
      const hasOrigin = remotes.some(r => r.name === 'origin');

      if (!hasOrigin) {
        const repoUrl = `https://github.com/${this.config.repository}.git`;
        await this.gitRepo.addRemote('origin', repoUrl);
        this.log(`✅ Added remote: ${repoUrl}`);
        return { success: true, message: 'Repository initialized' };
      }

      return { success: true, message: 'Repository already configured' };
    } catch (error) {
      this.log(`❌ Failed to initialize repo: ${error.message}`);
      throw error;
    }
  }

  /**
   * Copy files to backup location and stage them
   */
  async stageConfigs() {
    try {
      const backupPaths = this.config.backup_paths || [];
      const stagedFiles = [];

      for (const sourcePath of backupPaths) {
        try {
          const files = this.getFiles(sourcePath);
          for (const file of files) {
            const relativePath = path.relative('/root/havok-cluster-repo', file);
            const destDir = path.dirname(relativePath);

            // Create destination directory structure
            const destPath = path.join('/root/havok-cluster-repo', relativePath);
            const destParent = path.dirname(destPath);

            if (!fs.existsSync(destParent)) {
              fs.mkdirSync(destParent, { recursive: true });
            }

            // Copy file
            fs.copyFileSync(file, destPath);
            stagedFiles.push(relativePath);
          }
        } catch (err) {
          this.log(`⚠️  Warning: Could not backup ${sourcePath}: ${err.message}`);
        }
      }

      return stagedFiles;
    } catch (error) {
      this.log(`❌ Failed to stage configs: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get list of files from a path (handles files and directories)
   */
  getFiles(sourcePath) {
    const files = [];

    if (!fs.existsSync(sourcePath)) {
      return files;
    }

    const stat = fs.statSync(sourcePath);

    if (stat.isFile()) {
      return [sourcePath];
    }

    if (stat.isDirectory()) {
      try {
        const entries = fs.readdirSync(sourcePath, { withFileTypes: true });
        for (const entry of entries) {
          const fullPath = path.join(sourcePath, entry.name);
          if (entry.isFile()) {
            files.push(fullPath);
          } else if (entry.isDirectory() && !this.isExcluded(entry.name)) {
            files.push(...this.getFiles(fullPath));
          }
        }
      } catch (err) {
        console.warn(`Cannot read directory ${sourcePath}:`, err.message);
      }
    }

    return files;
  }

  /**
   * Check if file/directory should be excluded
   */
  isExcluded(name) {
    const patterns = this.config.exclude_patterns || [];
    return patterns.some(pattern => {
      if (pattern.startsWith('*.')) {
        return name.endsWith(pattern.substring(1));
      }
      return name === pattern;
    });
  }

  /**
   * Push configurations to GitHub
   */
  async pushConfigs() {
    try {
      this.log('🚀 Starting configuration backup...');

      // Initialize repo if needed
      await this.initializeRepo();

      // Stage files
      const stagedFiles = await this.stageConfigs();
      this.log(`📦 Staged ${stagedFiles.length} files for backup`);

      if (stagedFiles.length === 0) {
        this.log('⚠️  No files to backup');
        return { success: false, message: 'No files to backup', filesCount: 0 };
      }

      // Git operations
      await this.gitRepo.add('.');

      const commitMessage = `${this.config.git_config.commit_prefix}Automated backup: ${new Date().toISOString()}`;
      await this.gitRepo.commit(commitMessage, {
        '--author': `"${this.config.git_config.commit_author} <${this.config.git_config.commit_email}>"`
      });

      await this.gitRepo.push('origin', this.config.branch);

      this.log(`✅ Backup completed successfully. Pushed ${stagedFiles.length} files.`);
      return {
        success: true,
        message: 'Configuration backup successful',
        filesCount: stagedFiles.length,
        files: stagedFiles
      };
    } catch (error) {
      this.log(`❌ Backup failed: ${error.message}`);
      return {
        success: false,
        message: error.message,
        error: error.message
      };
    }
  }

  /**
   * Get integration status
   */
  async getStatus() {
    const authStatus = this.checkAuthStatus();
    return {
      enabled: this.config.enabled || false,
      authenticated: authStatus.authenticated,
      repository: this.config.repository,
      branch: this.config.branch,
      auto_sync: this.config.auto_sync || false,
      message: authStatus.message,
      lastSync: this.getLastSyncTime()
    };
  }

  /**
   * Get last sync timestamp from log file
   */
  getLastSyncTime() {
    try {
      if (fs.existsSync(this.logPath)) {
        const lines = fs.readFileSync(this.logPath, 'utf8').trim().split('\n');
        for (let i = lines.length - 1; i >= 0; i--) {
          if (lines[i].includes('✅ Backup completed')) {
            return lines[i];
          }
        }
      }
      return 'Never';
    } catch (error) {
      return 'Unknown';
    }
  }

  /**
   * Log message to file
   */
  log(message) {
    try {
      const timestamp = new Date().toISOString();
      const logMessage = `[${timestamp}] ${message}\n`;

      // Ensure log directory exists
      const logDir = path.dirname(this.logPath);
      if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
      }

      fs.appendFileSync(this.logPath, logMessage);
      console.log(logMessage.trim());
    } catch (error) {
      console.error('Failed to write log:', error.message);
    }
  }

  /**
   * Create or update a GitHub issue (Phase 2)
   */
  async createIssue(taskData) {
    if (!this.octokit) {
      throw new Error('GitHub token not configured');
    }

    try {
      const labels = this.mapLabels(taskData);
      const issue = await this.octokit.issues.create({
        owner: this.repoOwner,
        repo: this.repoName,
        title: taskData.title || taskData.content,
        body: this.formatIssueBody(taskData),
        labels: labels
      });

      this.log(`✅ Created GitHub Issue #${issue.data.number}`);
      return issue.data;
    } catch (error) {
      this.log(`❌ Failed to create issue: ${error.message}`);
      throw error;
    }
  }

  /**
   * Update a GitHub issue (Phase 2)
   */
  async updateIssue(issueNumber, taskData) {
    if (!this.octokit) {
      throw new Error('GitHub token not configured');
    }

    try {
      const labels = this.mapLabels(taskData);
      const issue = await this.octokit.issues.update({
        owner: this.repoOwner,
        repo: this.repoName,
        issue_number: issueNumber,
        title: taskData.title || taskData.content,
        body: this.formatIssueBody(taskData),
        labels: labels
      });

      this.log(`✅ Updated GitHub Issue #${issueNumber}`);
      return issue.data;
    } catch (error) {
      this.log(`❌ Failed to update issue: ${error.message}`);
      throw error;
    }
  }

  /**
   * Get a GitHub issue (Phase 2)
   */
  async getIssue(issueNumber) {
    if (!this.octokit) {
      throw new Error('GitHub token not configured');
    }

    try {
      const issue = await this.octokit.issues.get({
        owner: this.repoOwner,
        repo: this.repoName,
        issue_number: issueNumber
      });

      return issue.data;
    } catch (error) {
      this.log(`❌ Failed to get issue: ${error.message}`);
      throw error;
    }
  }

  /**
   * List GitHub issues (Phase 2)
   */
  async listIssues(options = {}) {
    if (!this.octokit) {
      throw new Error('GitHub token not configured');
    }

    try {
      const issues = await this.octokit.issues.listForRepo({
        owner: this.repoOwner,
        repo: this.repoName,
        state: options.state || 'open',
        labels: options.labels ? options.labels.join(',') : 'jarvis-task',
        per_page: 100
      });

      return issues.data;
    } catch (error) {
      this.log(`❌ Failed to list issues: ${error.message}`);
      throw error;
    }
  }

  /**
   * Map task priority to GitHub labels
   */
  mapLabels(taskData) {
    const labels = ['jarvis-task'];

    if (taskData.priority) {
      labels.push(taskData.priority);
    }

    if (taskData.complexity) {
      labels.push(`${taskData.complexity}-complexity`);
    }

    if (taskData.status === 'in_progress') {
      labels.push('in-progress');
    } else if (taskData.status === 'completed') {
      labels.push('completed');
    }

    return labels;
  }

  /**
   * Format task data as GitHub issue body
   */
  formatIssueBody(taskData) {
    const body = `**Status:** ${taskData.status || 'pending'}
**Priority:** ${taskData.priority || 'P2'}
**Complexity:** ${taskData.complexity || 'unknown'}
**Created:** ${taskData.created || new Date().toISOString()}

## Description

${taskData.description || taskData.content || 'No description provided'}

---

*Synced from Jarvis Task Management System*`;

    return body;
  }
}

module.exports = new GitHubService();
