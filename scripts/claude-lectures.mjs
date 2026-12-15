import { attachClaudeCheck, claudeDefaults, selectClaudeSettings } from './claude-settings.mjs';
import { isStudioRequest } from './studio-origin.mjs';
import { buildLecture, lectureInstructions, teachingProfile, validateRequest } from '../src/data/lectureFormat.js';
import { attachLectureChat } from './lecture-chat.mjs';

function readDraft(result, input) {
  if (result.stop_reason === 'max_tokens') return { issue: 'the response reached its output limit' };
  if (result.stop_reason === 'refusal') return { refused: true };
  const text = (Array.isArray(result.content) ? result.content : [])
    .filter(block => block?.type === 'text' && typeof block.text === 'string')
    .map(block => block.text).join('').trim();
  const fenced = text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/i);
  let lecture;
  try {
    lecture = JSON.parse(fenced?.[1] ?? text);
  } catch {
    return { issue: 'the response did not contain complete JSON' };
  }
  try {
    buildLecture(lecture, input, { requireTeachingDetails: true });
    return { lecture };
  } catch (error) {
    const field = /^Invalid lecture data at ([\w .[\]-]+)\.$/.exec(error.message)?.[1];
    return { issue: field ? `missing or invalid ${field}` : 'the response did not match the lecture format' };
  }
}

export function claudeLectures(env, { hostedOrigin } = {}) {
  const defaults = claudeDefaults(env);
  let busy = false;

  function attach(server) {
    attachLectureChat(server, { defaults, hostedOrigin });
    attachClaudeCheck(server, defaults, hostedOrigin);
    server.middlewares.use('/api/lecture', async (req, res) => {
      function reply(status, data) {
        res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify(data));
      }

      if (!isStudioRequest(req, hostedOrigin)) return reply(403, { error: 'Open Lecture Studio at its configured address.' });
      if (req.method === 'GET') return reply(200, { configured: Boolean(defaults.key), model: defaults.model });
      if (req.method !== 'POST' || req.headers['content-type'] !== 'application/json') {
        return reply(405, { error: 'Send a JSON generation request.' });
      }
      const { key, model, error, status } = selectClaudeSettings(req, defaults);
      if (error) return reply(status, { error });
      if (busy) return reply(409, { error: 'A lecture is already being generated. Try again shortly.' });

      busy = true;
      try {
        let input;
        try {
          let body = '';
          for await (const chunk of req.setEncoding('utf8')) {
            body += chunk;
            if (body.length > 40000) {
              reply(413, { error: 'The source notes are too long.' });
              return;
            }
          }
          input = validateRequest(JSON.parse(body));
        } catch (error) {
          return reply(400, { error: error.message });
        }

        const signal = AbortSignal.timeout(240000);
        let issue;
        for (let attempt = 0; attempt < 2; attempt++) {
          const retry = issue
            ? `\n\nThe previous draft failed because ${issue}. Rebuild the full lecture and correct that issue. Use about 5–6 chapters with 1–2 beats each, concise narration, and all required teaching details. Output only the complete JSON object.`
            : '';
          const upstream = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': key,
              'anthropic-version': '2023-06-01',
            },
            body: JSON.stringify({
              model, max_tokens: 12000, system: `${lectureInstructions}\n\n${teachingProfile(input)}${retry}`,
              messages: [{ role: 'user', content: JSON.stringify(input) }],
            }),
            signal,
          });
          if (!upstream.ok) {
            const reasons = {
              400: 'Check the configured Claude model.',
              401: 'Anthropic rejected the configured API key.',
              403: 'The key lacks access to this Claude model.',
              404: 'The configured Claude model was unavailable.',
              429: 'Anthropic rate-limited the request. Try again shortly.',
            };
            return reply(502, { error: reasons[upstream.status] || `Claude returned HTTP ${upstream.status}.` });
          }
          const draft = readDraft(await upstream.json(), input);
          if (draft.lecture) return reply(200, { lecture: draft.lecture, subject: input.subject, grade: input.grade });
          if (draft.refused) return reply(422, { error: 'Claude declined to generate this lecture. Review the topic and source notes.' });
          issue = draft.issue;
        }
        return reply(502, { error: `Claude could not produce a usable lecture after two attempts. Last issue: ${issue}.` });
      } catch (error) {
        if (error.name === 'TimeoutError') return reply(504, { error: 'Claude took too long to generate the lecture. Try a shorter duration or fewer source notes.' });
        return reply(502, { error: 'The local server could not finish contacting Claude. Check your connection and try again.' });
      } finally {
        busy = false;
      }
    });
  }

  return { name: 'claude-lectures', configureServer: attach, configurePreviewServer: attach };
}
