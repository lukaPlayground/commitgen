/**
 * Build the AI prompt for commit message generation
 */
export function buildPrompt(diff, files, stats, options = {}) {
  const { language = 'en', emoji = true } = options;

  const filesSummary = files
    .map((f) => `  ${f.status}: ${f.path}`)
    .join('\n');

  const langInstruction =
    language === 'ko'
      ? 'Write the commit message in Korean. The type prefix (feat, fix, etc.) should remain in English.'
      : 'Write the commit message in English.';

  const emojiInstruction = emoji
    ? 'Include an appropriate emoji at the beginning of the subject line (e.g., ✨ feat, 🐛 fix, ♻️ refactor, 📝 docs, 🧪 test, 🔧 chore, 🎨 style, ⚡ perf).'
    : 'Do NOT include any emoji.';

  return `You are a commit message generator. Analyze the following git diff and generate a commit message following the Conventional Commits specification.

## Rules
1. Use the format: type(scope): subject
2. Types: feat, fix, refactor, docs, test, chore, style, perf, ci, build
3. Scope is optional — use it only when clearly identifiable (e.g., a module or component name)
4. Subject line must be under 72 characters
5. If there are multiple significant changes, add a body with bullet points (use "- " prefix)
6. ${langInstruction}
7. ${emojiInstruction}
8. Focus on the "why" and "what", not the "how"
9. Do NOT wrap the result in markdown code blocks

## Changed Files
${filesSummary}

## Diff Stats
${stats}

## Diff Content
\`\`\`
${diff}
\`\`\`

Generate ONLY the commit message. No explanations, no markdown formatting.`;
}
