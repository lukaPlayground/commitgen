import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';

const CONFIG_DIR = join(homedir(), '.commitgen');
const CONFIG_FILE = join(CONFIG_DIR, 'config.json');

const DEFAULT_CONFIG = {
  provider: 'openai',
  model: null,
  language: 'en',
  emoji: true,
  apiKeys: {},
};

/**
 * Load user configuration
 */
export function loadConfig() {
  try {
    if (!existsSync(CONFIG_FILE)) {
      return { ...DEFAULT_CONFIG };
    }
    const raw = readFileSync(CONFIG_FILE, 'utf-8');
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

/**
 * Save user configuration
 */
export function saveConfig(config) {
  if (!existsSync(CONFIG_DIR)) {
    mkdirSync(CONFIG_DIR, { recursive: true });
  }
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2), 'utf-8');
}

/**
 * Get API key for a provider (config file → env variable)
 */
export function getApiKey(provider) {
  const config = loadConfig();

  // 1. Check config file
  if (config.apiKeys?.[provider]) {
    return config.apiKeys[provider];
  }

  // 2. Check environment variables
  const envMap = {
    openai: 'OPENAI_API_KEY',
    claude: 'ANTHROPIC_API_KEY',
    gemini: 'GEMINI_API_KEY',
  };

  const envKey = process.env[envMap[provider]];
  if (envKey) return envKey;

  return null;
}

/**
 * Get config file path (for display)
 */
export function getConfigPath() {
  return CONFIG_FILE;
}
