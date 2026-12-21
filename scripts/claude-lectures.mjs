import { attachClaudeCheck, claudeDefaults, selectClaudeSettings } from './claude-settings.mjs';
import { isStudioRequest } from './studio-origin.mjs';
import { buildLecture, lectureInstructions, teachingProfile, validateRequest } from '../src/data/lectureFormat.js';
import { generateMaths } from './maths-lectures.mjs';
import { attachLectureChat } from './lecture-chat.mjs';

function readDraft(result, validate) {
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
    return { lecture: validate(lecture) };
  } catch (error) {
    const field = /^Invalid lecture data at ([\w .[\]-]+)\.$/.exec(error.message)?.[1];
    return { issue: field ? `missing or invalid ${field}` : error.message };
  }
}

class GenerationError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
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
        async function requestDraft(part, instructions, payload, maxTokens, validate) {
          let issue;
          for (let attempt = 0; attempt < 2; attempt++) {
            const retry = issue ? '\n\nThe previous response failed because ' + issue
              + '. Correct this issue and return the complete JSON for this request. Use concise narration and diagrams.'
              : '';
            const upstream = await fetch('https://api.anthropic.com/v1/messages', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'x-api-key': key,
                'anthropic-version': '2023-06-01',
              },
              body: JSON.stringify({
                model, max_tokens: maxTokens, system: instructions + retry,
                messages: [{ role: 'user', content: JSON.stringify(payload) }],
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
              throw new GenerationError(502, reasons[upstream.status] || 'Claude returned HTTP ' + upstream.status + '.');
            }
            const draft = readDraft(await upstream.json(), validate);
            if (draft.lecture) return draft.lecture;
            if (draft.refused) throw new GenerationError(422, 'Claude declined to generate this lecture. Review the topic and source notes.');
            issue = draft.issue;
          }
          throw new GenerationError(502, 'Claude could not finish the ' + part + ' after two attempts. Last issue: ' + issue + '.');
        }

        const lecture = input.subject === 'Maths'
          ? await generateMaths(input, requestDraft)
          : await requestDraft('lecture', lectureInstructions + '\n\n' + teachingProfile(input),
            input, 12000, draft => {
              buildLecture(draft, input, { requireTeachingDetails: true });
              return draft;
            });
        return reply(200, { lecture, subject: input.subject, grade: input.grade });
      } catch (error) {
        if (error instanceof GenerationError) return reply(error.status, { error: error.message });
        if (error.name === 'TimeoutError') return reply(504, { error: 'Claude took too long to generate the lecture. Try a shorter duration or fewer source notes.' });
        return reply(502, { error: 'The local server could not finish contacting Claude. Check your connection and try again.' });
      } finally {
        busy = false;
      }
    });
  }

  return { name: 'claude-lectures', configureServer: attach, configurePreviewServer: attach };
}
