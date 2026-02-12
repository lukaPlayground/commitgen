import inquirer from 'inquirer';
import chalk from 'chalk';
import { loadConfig, saveConfig, getConfigPath } from '../utils/config.js';

export async function configure() {
  console.log(chalk.bold('\n⚙️  CommitGen Configuration\n'));

  const config = loadConfig();

  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'provider',
      message: 'Default AI provider:',
      choices: [
        { name: 'OpenAI (GPT-4o-mini)', value: 'openai' },
        { name: 'Claude (Sonnet 3.5)', value: 'claude' },
        { name: 'Gemini (1.5 Flash)', value: 'gemini' },
      ],
      default: config.provider,
    },
    {
      type: 'list',
      name: 'language',
      message: 'Default commit message language:',
      choices: [
        { name: 'English', value: 'en' },
        { name: 'Korean (한국어)', value: 'ko' },
      ],
      default: config.language,
    },
    {
      type: 'confirm',
      name: 'emoji',
      message: 'Include emoji in commit messages?',
      default: config.emoji,
    },
  ]);

  // API key setup
  const providers = ['openai', 'claude', 'gemini'];
  const providerNames = {
    openai: 'OpenAI',
    claude: 'Claude (Anthropic)',
    gemini: 'Gemini (Google)',
  };

  const { setupKeys } = await inquirer.prompt([
    {
      type: 'confirm',
      name: 'setupKeys',
      message: 'Set up API keys now?',
      default: true,
    },
  ]);

  const apiKeys = { ...config.apiKeys };

  if (setupKeys) {
    for (const provider of providers) {
      const currentKey = apiKeys[provider];
      const maskedKey = currentKey
        ? `${currentKey.substring(0, 8)}...${currentKey.slice(-4)}`
        : 'not set';

      const { key } = await inquirer.prompt([
        {
          type: 'password',
          name: 'key',
          message: `${providerNames[provider]} API key (${maskedKey}):`,
          mask: '*',
        },
      ]);

      if (key) {
        apiKeys[provider] = key;
      }
    }
  }

  const newConfig = {
    ...config,
    ...answers,
    apiKeys,
  };

  saveConfig(newConfig);

  console.log(chalk.green(`\n✅ Configuration saved to ${getConfigPath()}\n`));
  console.log(chalk.dim('Current settings:'));
  console.log(chalk.dim(`  Provider: ${newConfig.provider}`));
  console.log(chalk.dim(`  Language: ${newConfig.language}`));
  console.log(chalk.dim(`  Emoji:    ${newConfig.emoji ? 'enabled' : 'disabled'}`));
  console.log(
    chalk.dim(
      `  API Keys: ${Object.keys(apiKeys).filter((k) => apiKeys[k]).join(', ') || 'none'}`
    )
  );
  console.log();
}
