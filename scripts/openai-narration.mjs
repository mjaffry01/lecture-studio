import { openAIVoices } from '../src/data/openAIVoices.js';

export function openAINarration(env) {
  const key = env.OPENAI_API_KEY;
  const model = env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts';

  function attach(server) {
    server.middlewares.use('/api/narration', async (req, res) => {
      function error(status, message) {
        res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify({ error: message }));
      }

      if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || '') ||
          (req.headers.origin && req.headers.origin !== `http://${req.headers.host}`)) {
        return error(403, 'Open Lecture Studio on localhost.');
      }
      if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') {
        return error(405, 'Send a JSON narration request.');
      }
      if (!key?.trim()) return error(503, 'Set OPENAI_API_KEY on the local server and restart Lecture Studio.');

      let input;
      let voice;
      try {
        let body = '';
        for await (const chunk of req.setEncoding('utf8')) {
          body += chunk;
          if (body.length > 30000) return error(413, 'The narration segment is too long.');
        }
        ({ text: input, voice } = JSON.parse(body));
        if (typeof input !== 'string' || !input.trim() || input.length > 4096 || !openAIVoices.includes(voice)) {
          return error(400, 'Provide a valid OpenAI voice and up to 4,096 characters of narration.');
        }
      } catch {
        return error(400, 'Invalid narration request.');
      }

      const controller = new AbortController();
      res.once('close', () => controller.abort());
      try {
        const result = await fetch('https://api.openai.com/v1/audio/speech', {
          method: 'POST',
          headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ input, model, voice, response_format: 'mp3' }),
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(45000)]),
        });
        if (!result.ok) {
          const hints = {
            401: 'OpenAI rejected the configured key.',
            429: 'OpenAI rate-limited narration or the account has reached its quota.',
          };
          return error(502, hints[result.status] || `OpenAI narration failed (HTTP ${result.status}). Check model and voice access.`);
        }
        const audio = Buffer.from(await result.arrayBuffer());
        res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' });
        res.end(audio);
      } catch (failure) {
        if (controller.signal.aborted) return;
        const code = failure.cause?.code;
        if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') {
          return error(502, 'The computer could not resolve api.openai.com. Check its internet or DNS connection.');
        }
        if (failure.name === 'TimeoutError') return error(504, 'OpenAI narration timed out. Try again.');
        error(502, 'The server could not connect to OpenAI. Check the connection and try again.');
      }
    });
  }

  return { name: 'openai-narration', configureServer: attach, configurePreviewServer: attach };
}
