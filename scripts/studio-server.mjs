import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { claudeLectures } from './claude-lectures.mjs';
import { openAINarration } from './openai-narration.mjs';

export async function createStudioServer(env, hostedOrigin = '') {
  const html = await readFile(new URL('../dist/index.html', import.meta.url));
  const routes = new Map();
  const middleware = { middlewares: { use: (path, handler) => routes.set(path, handler) } };
  claudeLectures(env, { hostedOrigin }).configurePreviewServer(middleware);
  openAINarration(env, { hostedOrigin }).configurePreviewServer(middleware);

  return createServer(async (req, res) => {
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
}
