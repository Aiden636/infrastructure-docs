# TASK-020: Proxmox Host Filesystem Cleanup & GitHub Archival

**Priority:** P2 (Infrastructure Optimization)  
**Status:** PLANNED  
**Created:** 2025-12-11  
**Target Completion:** 2025-12-12

---

## Executive Summary

The Proxmox primary node (R740XD01) has accumulated temporary files and documentation artifacts across `/root` (1.9G) and `/tmp` (5.8M) directories. This task organizes these files for cleanup and archives essential infrastructure code/documentation to GitHub.

---

## Current State

### /root Directory (1.9G total)

**Large Files/Directories:**
- `NVIDIA-Linux-x86_64-580.82.02-vgpu-kvm.run` (97 MB) - GPU driver installer
- `ansible/` (16 MB) - Ansible configuration repository
- `jarvis-cli-web/` (15 MB) - Jarvis web interface code
- `havok-cluster-repo/` (388 KB) - Cluster management repo

**Documentation Artifacts (hundreds of files):**
- Audit reports: `.jarvis_audit_*.md` (10 daily reports)
- Task documentation: TASK_*.md, ROMM_*.md, GPU_*.md
- Implementation guides: GITHUB_*.md, JARVIS_*.md
- Session handoff notes: `.*.md` (100+ files)

**Total Estimated Archiveable:** ~500 MB of documentation + scripts

### /tmp Directory (5.8M total)

**Recent Artifacts:**
- ROM deletion lists: `roms_to_delete*.txt` (560 KB)
- Deletion log: `deletion_log_*.txt` (168 KB)
- Temporary Python files: `app_*.py`, `kavita_*.py`
- Jarvis config logs: `jarvis-config_*.log` (multiple)
- Claude temp directories: `claude-*-cwd/` (100+ directories)

**Total Safe for Cleanup:** ~4 MB

---

## Cleanup Plan

### Phase 1: TMP Directory Cleanup (Low Risk)

**Safe to Delete (definitely temporary):**
```
/tmp/roms_to_delete*.txt          - ROM deletion lists (560 KB)
/tmp/deletion_log_*.txt           - Deletion execution logs (168 KB)
/tmp/jarvis-config_*.log          - Config management logs (80 KB)
/tmp/claude-*-cwd/                - Claude temporary directories
/tmp/ansible_facts/               - Ansible temporary data (496 KB)
/tmp/*_fix_summary.txt            - Implementation summaries
/tmp/test_output.txt              - Test artifacts
```

**Estimated Freed:** ~1.3 MB (safe zone)

**Review Before Delete:**
```
/tmp/*validation*.txt             - ROM validation reports (review content first)
/tmp/*review*.sh                  - ROM scanning scripts (archive or delete)
/tmp/detailed_validation_report.md - ROM analysis (archive to GitHub)
/tmp/*audit*.md                   - Audit reports (archive to GitHub)
```

---

### Phase 2: ROOT Directory Organization

**Documentation Consolidation Strategy:**

**Category 1: Primary Infrastructure (Archive to GitHub)**
```
/root/CLAUDE.md                   - Primary cluster context (KEEP, version in GitHub)
/root/JARVIS_CLI_DOCUMENTATION.md - CLI reference (ARCHIVE to GitHub)
/root/JARVIS_CLI_QUICK_START.md   - Quick reference (ARCHIVE to GitHub)
/root/.jarvis_tasks/              - Task system (ARCHIVE, already in modular system)
/root/.jarvis_ai_hub/             - AI services config (ARCHIVE to GitHub)
/root/.jarvis_reverse_proxy_audit.md - Proxy config (ARCHIVE to GitHub)
/root/bin/jarvis*                 - Jarvis CLI tools (ARCHIVE to GitHub)
/root/jarvis-cli-web/             - Jarvis web interface (ARCHIVE to GitHub)
```

**Category 2: Session/Implementation Notes (Archive then Delete)**
```
/root/.jarvis_documentation_audit_2025-12-11.md
/root/.jarvis_cli_code_changes.md
/root/.session-continuation-*.md
/root/TASK_UPDATE_WALKTHROUGH.md
/root/ROMM_PRODUCTION_DEPLOYMENT_FINAL.md
... (150+ session files)
```

**Category 3: Deprecated/Archived (Keep Compressed)**
```
/root/NVIDIA-Linux-x86_64-580.82.02-vgpu-kvm.run (97 MB)
  → Keep as-is (may need for driver updates)
```

---

## GitHub Archival Structure

**Repository:** `cry-havok/infrastructure-docs` (new or existing)

```
infrastructure-docs/
├── README.md                          # Main overview
├── CLAUDE.md                          # Cluster context (synced)
├── JARVIS_CLI_DOCUMENTATION.md        # CLI reference
├── JARVIS_CLI_QUICK_START.md          # Quick start
├── jarvis-cli-web/                    # Web interface code
│   ├── app.js
│   ├── package.json
│   ├── routes/
│   ├── public/
│   └── views/
├── bin/                               # CLI scripts
│   ├── jarvis
│   ├── jarvis-ai-hub
│   └── ...
├── .jarvis_ai_hub/                    # AI services config
│   ├── router.sh
│   ├── README.md
│   └── knowledge_base.md
├── tasks/                             # Modular task system
│   ├── task-001.md
│   ├── task-002.md
│   └── ...
├── audit-reports/                     # Historical audits
│   ├── 2025-12-11-audit.md
│   ├── 2025-12-10-audit.md
│   └── ...
├── session-notes/                     # Implementation history (archived)
└── archived/                          # Deprecated files
```

---

## Execution Steps

### Step 1: Create GitHub Repository
```bash
gh repo create cry-havok/infrastructure-docs --public --source=. \
  --description="Havok Cluster infrastructure code, documentation, and task tracking"
git init /root/infrastructure-docs
cd /root/infrastructure-docs
git remote add origin https://github.com/cry-havok/infrastructure-docs.git
```

### Step 2: Organize Content for Archival
```bash
# Create directory structure
mkdir -p infrastructure-docs/{bin,.jarvis_ai_hub,jarvis-cli-web,tasks,audit-reports,session-notes,archived}

# Copy primary documentation
cp /root/CLAUDE.md infrastructure-docs/
cp /root/JARVIS_CLI_*.md infrastructure-docs/
cp /root/.jarvis_ai_hub/* infrastructure-docs/.jarvis_ai_hub/

# Copy CLI code
cp -r /root/bin/jarvis* infrastructure-docs/bin/
cp -r /root/jarvis-cli-web/* infrastructure-docs/jarvis-cli-web/

# Copy task system
cp -r /root/.jarvis_tasks/tasks/* infrastructure-docs/tasks/

# Copy recent audit reports
cp /root/.jarvis_audit_*.md infrastructure-docs/audit-reports/

# Archive session notes
tar -czf infrastructure-docs/archived/session-notes-2025-12-11.tar.gz \
  /root/.session-*.md /root/TASK_*.md /root/ROMM_*.md /root/GPU_*.md
```

### Step 3: Push to GitHub
```bash
cd infrastructure-docs
git add .
git commit -m "Initial infrastructure documentation and code archival - 2025-12-11"
git push -u origin main
```

### Step 4: Cleanup /tmp
```bash
# Delete safe-to-delete files
rm -f /tmp/roms_to_delete*.txt
rm -f /tmp/deletion_log_*.txt
rm -f /tmp/jarvis-config_*.log
rm -rf /tmp/ansible_facts/
rm -rf /tmp/claude-*-cwd/
rm -f /tmp/*_fix_summary.txt
rm -f /tmp/test_output.txt

# Archive validation reports before deleting
cp /tmp/detailed_validation_report.md infrastructure-docs/archived/
cp /tmp/*validation*.txt infrastructure-docs/archived/
rm -f /tmp/*validation*.txt
rm -f /tmp/*review*.sh

# Verify cleanup
du -sh /tmp
```

### Step 5: Organize /root Documentation (Optional)
```bash
# Create archive directory structure
mkdir -p /root/.archive/session-notes-2025-12
mkdir -p /root/.archive/implementation-guides

# Move session/implementation notes to archive
mv /root/.session-*.md /root/.archive/session-notes-2025-12/
mv /root/TASK_*.md /root/.archive/implementation-guides/
mv /root/ROMM_*.md /root/.archive/implementation-guides/
mv /root/GPU_*.md /root/.archive/implementation-guides/

# Compress archive
tar -czf /root/.archive/implementation-guides-2025-12-11.tar.gz \
  /root/.archive/

# Result: Cleaner /root with historical files preserved in tarball
```

---

## Success Criteria

- [ ] GitHub repository created and populated with infrastructure code
- [ ] All critical documentation (Jarvis, cluster context, AI config) archived to GitHub
- [ ] `/tmp` directory cleaned of ROM deletion artifacts and logs
- [ ] `/tmp` reduced from 5.8M to <1M
- [ ] `/root` organized with historical files archived or compressed
- [ ] Git repository synced with GitHub
- [ ] Backup of all archived content verified

---

## Risk Assessment

**Low Risk Items (safe to delete):**
- ROM deletion lists and logs ✅
- Temporary Python scripts ✅
- Claude temp directories ✅
- Ansible temporary facts ✅

**Medium Risk (archive before deleting):**
- Session/implementation notes
- Task documentation (already in modular system)

**No Delete:**
- Primary documentation files
- Jarvis CLI code
- GPU driver installer
- Ansible repository

---

## Files to Preserve in /root

**Must Keep:**
- `CLAUDE.md` - Primary cluster context
- `JARVIS_CLI_DOCUMENTATION.md` - CLI reference
- `.jarvis_ai_hub/` - AI services configuration
- `.jarvis_tasks/` - Task system (modular)
- `bin/jarvis*` - CLI tools
- `jarvis-cli-web/` - Web interface
- `ansible/` - Infrastructure automation
- `havok-cluster-repo/` - Cluster management

**Optional Archive (lower priority):**
- Session/implementation notes (100+ files)
- Old audit reports (already in GitHub)
- Implementation guides (if not already documented)

---

## Related Tasks

- **TASK-015:** Anthropic API Access ✅ COMPLETE
- **TASK-016:** Google Gemini API Integration ✅ COMPLETE
- **TASK-019:** AI Service Pruning & Optimization (PLANNED)

---

## Notes

- This is an infrastructure hygiene task to keep the host filesystem clean
- GitHub archival serves as backup and version control for critical files
- Session notes are preserved (archived) for reference during troubleshooting
- The modular task system at `/root/.jarvis_tasks/README.md` is the source of truth for tasks
- Consider setting up a `.gitignore` to prevent future accumulation of temporary files

