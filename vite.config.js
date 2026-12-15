import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { claudeLectures } from './scripts/claude-lectures.mjs';
import { openAINarration } from './scripts/openai-narration.mjs';

export default defineConfig(({ mode }) => ({
  plugins: [
    react(), viteSingleFile(),
    claudeLectures(loadEnv(mode, process.cwd(), 'ANTHROPIC_')),
    openAINarration(loadEnv(mode, process.cwd(), 'OPENAI_')),
  ],
  server: { host: '127.0.0.1', port: 4178 },
  preview: { host: '127.0.0.1', port: 4178 },
  build: {
    target: 'esnext',
    assetsInlineLimit: 100000000,
    cssCodeSplit: false,
  },
}));
