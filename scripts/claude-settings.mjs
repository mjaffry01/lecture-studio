import { claudeModels, recommendedClaudeModel } from '../src/data/claudeModels.js';
import { isStudioRequest } from './studio-origin.mjs';

export function claudeDefaults(env) {
  return {
    key: env.ANTHROPIC_API_KEY?.trim(),
    model: env.ANTHROPIC_MODEL?.trim() || recommendedClaudeModel,
  };
}

export function selectClaudeSettings(req, defaults) {
  const key = req.headers['x-lecture-claude-key'] ?? defaults.key;
  const model = req.headers['x-lecture-claude-model'] ?? defaults.model;
  if (!key) return { status: 503, error: 'Enter your Anthropic API key in Claude settings, or set the server secret.' };
  if (typeof key !== 'string' || !/^[!-~]{1,512}$/.test(key)) {
    return { status: 400, error: 'Enter a valid Anthropic API key without spaces.' };
  }
  if (model !== defaults.model && !claudeModels.some(option => option.id === model)) {
    return { status: 400, error: 'Choose a Claude model from the list.' };
  }
  return { key, model };
}

export function attachClaudeCheck(server, defaults, hostedOrigin) {
  server.middlewares.use('/api/claude-check', async (req, res) => {
    function reply(status, payload) {
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(payload));
    }
    if (!isStudioRequest(req, hostedOrigin)) return reply(403, { error: 'Open Lecture Studio at its configured address.' });
    if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') {
      return reply(405, { error: 'Send a JSON connection check.' });
    }
    const settings = selectClaudeSettings(req, defaults);
    if (settings.error) return reply(settings.status, { error: settings.error });
    try {
      const result = await fetch(`https://api.anthropic.com/v1/models/${encodeURIComponent(settings.model)}`, {
        headers: { 'x-api-key': settings.key, 'anthropic-version': '2023-06-01' },
        signal: AbortSignal.timeout(15000),
      });
      if (result.ok) return reply(200, { model: settings.model });
      const message = result.status === 401 ? 'Anthropic did not accept this API key.'
        : [403, 404].includes(result.status) ? 'This key cannot access the selected model.'
          : `Anthropic returned HTTP ${result.status} while checking the connection.`;
      return reply(502, { error: message });
    } catch {
      return reply(502, { error: 'Lecture Studio could not reach Anthropic to check the key and model.' });
    }
  });
}
