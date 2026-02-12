import { execSync } from 'child_process';

/**
 * Check if current directory is a git repository
 */
export function isGitRepo() {
  try {
    execSync('git rev-parse --is-inside-work-tree', { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

/**
 * Get staged diff content
 */
export function getStagedDiff() {
  try {
    const diff = execSync('git diff --staged', {
      encoding: 'utf-8',
      maxBuffer: 1024 * 1024 * 10, // 10MB
    });
    return diff.trim();
  } catch {
    return '';
  }
}

/**
 * Get staged file list
 */
export function getStagedFiles() {
  try {
    const files = execSync('git diff --staged --name-status', {
      encoding: 'utf-8',
    });
    return files
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [status, ...pathParts] = line.split('\t');
        return {
          status: parseStatus(status),
          path: pathParts.join('\t'),
        };
      });
  } catch {
    return [];
  }
}

/**
 * Get diff stats (insertions, deletions)
 */
export function getDiffStats() {
  try {
    const stats = execSync('git diff --staged --stat', {
      encoding: 'utf-8',
    });
    return stats.trim();
  } catch {
    return '';
  }
}

/**
 * Execute git commit with the given message
 */
export function executeCommit(message) {
  try {
    execSync(`git commit -m ${escapeShellArg(message)}`, {
      encoding: 'utf-8',
      stdio: 'pipe',
    });
    return true;
  } catch (error) {
    throw new Error(`Commit failed: ${error.message}`);
  }
}

/**
 * Truncate diff if it exceeds token limit
 */
export function truncateDiff(diff, maxLength = 8000) {
  if (diff.length <= maxLength) return diff;

  const truncated = diff.substring(0, maxLength);
  const lastNewline = truncated.lastIndexOf('\n');
  return truncated.substring(0, lastNewline) + '\n\n... (diff truncated for AI analysis)';
}

function parseStatus(status) {
  const statusMap = {
    A: 'added',
    M: 'modified',
    D: 'deleted',
    R: 'renamed',
    C: 'copied',
  };
  return statusMap[status.charAt(0)] || 'unknown';
}

function escapeShellArg(arg) {
  return `"${arg.replace(/"/g, '\\"')}"`;
}
