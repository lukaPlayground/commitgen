import chalk from 'chalk';
import ora from 'ora';
import inquirer from 'inquirer';
import { loadConfig } from './utils/config.js';
import {
  isGitRepo,
  getStagedDiff,
  getStagedFiles,
  getDiffStats,
  executeCommit,
  truncateDiff,
} from './utils/gitDiff.js';
import { buildPrompt } from './utils/prompt.js';
import { generateCommitMessage } from './utils/ai.js';

export async function run(cliOptions = {}) {
  // 1. Git repo check
  if (!isGitRepo()) {
    console.log(chalk.red('\n❌ Not a git repository. Run this command inside a git repo.\n'));
    process.exit(1);
  }

  // 2. Get staged changes
  const files = getStagedFiles();
  if (files.length === 0) {
    console.log(chalk.yellow('\n⚠️  No staged changes found.'));
    console.log(chalk.dim('  Stage your changes first: git add <files>\n'));
    process.exit(1);
  }

  // 3. Show staged files summary
  console.log(chalk.bold('\n📋 Staged Changes:\n'));
  files.forEach((f) => {
    const color = {
      added: 'green',
      modified: 'yellow',
      deleted: 'red',
      renamed: 'cyan',
    }[f.status] || 'white';
    console.log(chalk[color](`  ${f.status.padEnd(10)} ${f.path}`));
  });
  console.log();

  // 4. Merge config + CLI options
  const config = loadConfig();
  const provider = cliOptions.provider || config.provider || 'openai';
  const model = cliOptions.model || config.model;
  const language = cliOptions.lang || config.language || 'en';
  const emoji = cliOptions.emoji !== false && config.emoji !== false;

  // 5. Get diff and build prompt
  const rawDiff = getStagedDiff();
  const diff = truncateDiff(rawDiff);
  const stats = getDiffStats();
  const prompt = buildPrompt(diff, files, stats, { language, emoji });

  // 6. Generate commit message
  const spinner = ora({
    text: `Analyzing with ${chalk.cyan(provider)}...`,
    spinner: 'dots',
  }).start();

  let message;
  try {
    message = await generateCommitMessage(prompt, { provider, model });
    spinner.succeed('Commit message generated!');
  } catch (error) {
    spinner.fail('Failed to generate commit message');
    console.log(chalk.red(`\n${error.message}\n`));
    process.exit(1);
  }

  // 7. Display generated message
  console.log(chalk.bold('\n📝 Generated Commit Message:\n'));
  console.log(chalk.white(`  ${message.split('\n').join('\n  ')}`));
  console.log();

  // 8. Dry run mode — just show and exit
  if (cliOptions.dryRun) {
    console.log(chalk.dim('(dry-run mode — no commit created)\n'));
    return;
  }

  // 9. Interactive confirmation
  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: 'What would you like to do?',
      choices: [
        { name: '✅ Commit with this message', value: 'commit' },
        { name: '✏️  Edit message before committing', value: 'edit' },
        { name: '🔄 Regenerate message', value: 'regenerate' },
        { name: '❌ Cancel', value: 'cancel' },
      ],
    },
  ]);

  switch (action) {
    case 'commit':
      await doCommit(message);
      break;

    case 'edit': {
      const { edited } = await inquirer.prompt([
        {
          type: 'editor',
          name: 'edited',
          message: 'Edit commit message:',
          default: message,
        },
      ]);
      if (edited.trim()) {
        await doCommit(edited.trim());
      } else {
        console.log(chalk.yellow('\nEmpty message — commit cancelled.\n'));
      }
      break;
    }

    case 'regenerate':
      console.log();
      await run(cliOptions);
      break;

    case 'cancel':
      console.log(chalk.dim('\nCommit cancelled.\n'));
      break;
  }
}

async function doCommit(message) {
  try {
    executeCommit(message);
    console.log(chalk.green('\n✅ Committed successfully!\n'));
    console.log(chalk.dim(`  ${message.split('\n')[0]}\n`));
  } catch (error) {
    console.log(chalk.red(`\n${error.message}\n`));
    process.exit(1);
  }
}
