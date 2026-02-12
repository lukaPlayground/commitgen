#!/usr/bin/env node

import { createRequire } from 'module';
import { Command } from 'commander';
import { run } from '../src/index.js';
import { configure } from '../src/commands/configure.js';

const require = createRequire(import.meta.url);
const pkg = require('../package.json');

const program = new Command();

program
  .name('commitgen')
  .description('AI-powered git commit message generator')
  .version(pkg.version);

program
  .command('generate', { isDefault: true })
  .description('Analyze staged changes and generate a commit message')
  .option('-l, --lang <language>', 'commit message language (en/ko)', 'en')
  .option('-p, --provider <provider>', 'AI provider (openai/claude/gemini)')
  .option('-m, --model <model>', 'specific model to use')
  .option('--dry-run', 'show generated message without committing')
  .option('--no-emoji', 'disable emoji in commit type')
  .action(async (options) => {
    await run(options);
  });

program
  .command('config')
  .description('Configure API keys and preferences')
  .action(async () => {
    await configure();
  });

program.parse();
