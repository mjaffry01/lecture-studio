import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { claudeLectures } from './claude-lectures.mjs';
import { openAINarration } from './openai-narration.mjs';

const spaceHost = process.env.HF_SPACE_HOST || process.env.SPACE_HOST;
if (spaceHost && !/^[a-z0-9-]+\.hf\.space$/i.test(spaceHost)) {
  throw new Error('Hugging Face provided an unexpected Space hostname.');
}
const hostedOrigin = spaceHost ? `https://${spaceHost.toLowerCase()}` : '';
const html = await readFile(new URL('../dist/index.html', import.meta.url));
const routes = new Map();
const middleware = { middlewares: { use: (path, handler) => routes.set(path, handler) } };
claudeLectures(process.env, { hostedOrigin }).configurePreviewServer(middleware);
openAINarration(process.env, { hostedOrigin }).configurePreviewServer(middleware);

const server = createServer(async (req, res) => {
  const path = (req.url || '/').split('?')[0];
  const route = routes.get(path);
  if (route) {
    try {
      await route(req, res);
    } catch {
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Lecture Studio could not finish the request.' }));
    }
    return;
  }
  if ((req.method === 'GET' || req.method === 'HEAD') && (path === '/' || path === '/index.html')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    res.end(req.method === 'HEAD' ? undefined : html);
    return;
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});

const port = Number(process.env.PORT || 7860);
server.listen(port, hostedOrigin ? '0.0.0.0' : '127.0.0.1', () => {
  console.log(`Lecture Studio is listening on port ${server.address().port}.`);
});
