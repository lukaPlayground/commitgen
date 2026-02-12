import AIKit from '@lukaplayground/aikit';
import { getApiKey } from './config.js';

const DEFAULT_MODELS = {
  openai: 'gpt-4o-mini',
  claude: 'claude-3-5-sonnet-20241022',
  gemini: 'gemini-1.5-flash',
};

/**
 * Generate commit message using AIKit
 */
export async function generateCommitMessage(prompt, options = {}) {
  const { provider = 'openai', model } = options;

  const apiKey = getApiKey(provider);
  if (!apiKey) {
    throw new Error(
      `No API key found for "${provider}".\n` +
        `Run "commitgen config" to set up, or set the environment variable:\n` +
        `  - openai:  OPENAI_API_KEY\n` +
        `  - claude:  ANTHROPIC_API_KEY\n` +
        `  - gemini:  GEMINI_API_KEY`
    );
  }

  const ai = new AIKit({
    provider,
    apiKey,
    options: {
      model: model || DEFAULT_MODELS[provider],
      temperature: 0.3,
      maxTokens: 500,
    },
    enableCache: false,
    enableCostTracking: false,
  });

  const response = await ai.chat(prompt);

  return cleanMessage(response.text);
}

/**
 * Clean up AI response to extract pure commit message
 */
function cleanMessage(text) {
  let cleaned = text.trim();

  // Remove markdown code block wrappers if present
  cleaned = cleaned.replace(/^```[\w]*\n?/gm, '').replace(/\n?```$/gm, '');

  // Remove leading/trailing quotes
  cleaned = cleaned.replace(/^["']|["']$/g, '');

  return cleaned.trim();
}
