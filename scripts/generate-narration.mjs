import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { LECTURE_CHAPTERS } from '../src/data/lectureData.js';

const key = process.env.OPENAI_API_KEY;
if (!key) throw new Error('Set OPENAI_API_KEY before generating narration.');

const model = 'gpt-4o-mini-tts';
const voice = 'marin';
const instructions = 'Speak like a warm, curious science teacher talking to a middle school class. Use clear conversational English and a measured pace. Slow slightly for new terms and pause briefly after questions. Keep the delivery understated. Read only the narration.';
const folder = new URL('../src/narration/', import.meta.url);
await mkdir(folder, { recursive: true });
const beats = LECTURE_CHAPTERS.flatMap((chapter) => chapter.beats);
const segments = [...new Set(beats.flatMap((beat) => [beat.spoken, beat.question?.answerSpoken, beat.simpleAnalogy?.spoken]).filter(Boolean))];
const previews = new Set(beats.slice(0, 3).flatMap((beat) => [beat.spoken, beat.question?.answerSpoken].filter(Boolean)));
const selected = process.argv.includes('--preview') ? segments.filter((input) => previews.has(input)) : segments;
const entries = [];
let cursor = 0;
async function generate() {
  while (cursor < selected.length) {
    const input = selected[cursor++];
    const digest = createHash('sha256').update(JSON.stringify([model, voice, instructions, input])).digest('hex');
    const filename = digest + '.mp3';
    const output = new URL(filename, folder);
    const cached = await readFile(output).catch((error) => {
      if (error.code !== 'ENOENT') throw error;
    });
    if (!cached?.length) {
      const response = await fetch('https://api.openai.com/v1/audio/speech', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model, voice, instructions, input, response_format: 'mp3' }),
        signal: AbortSignal.timeout(60000),
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        const code = error.error?.code;
        throw new Error('OpenAI speech request failed (HTTP ' + response.status + (code ? ', ' + code : '') + ').');
      }
      await writeFile(output, Buffer.from(await response.arrayBuffer()));
    }
    entries.push([input, filename]);
    console.log('Narration ready ' + entries.length + '/' + selected.length);
  }
}
await Promise.all(Array.from({ length: 3 }, generate));
entries.sort(([a], [b]) => a.localeCompare(b));
await writeFile(new URL('clips.js', folder),
  entries.map(([, name], index) => 'import clip' + index + ' from "./' + name + '?inline";').join('\n') +
  '\nexport const narrationClips = new Map([\n' +
  entries.map(([input], index) => '  [' + JSON.stringify(input) + ', clip' + index + '],').join('\n') +
  '\n]);\n'
);
