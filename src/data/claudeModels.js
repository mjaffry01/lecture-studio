export const claudeModels = [
  { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5', use: 'Recommended for full lectures, diagrams, and quizzes.' },
  { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5', use: 'Lower-cost option for short drafts and simple topics.' },
  { id: 'claude-opus-5-5', label: 'Claude Opus 5.5', use: 'Higher-cost option for difficult topics and worked explanations.' },
];

export const recommendedClaudeModel = claudeModels[0].id;

export function claudeRequestHeaders({ key, model } = {}) {
  return {
    'Content-Type': 'application/json',
    ...(key ? { 'X-Lecture-Claude-Key': key } : {}),
    ...(model ? { 'X-Lecture-Claude-Model': model } : {}),
  };
}
