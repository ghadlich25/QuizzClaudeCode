import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    pool: 'forks',
    // Node ≥ 25 ships a global localStorage that shadows jsdom's; turn it off in test workers.
    poolOptions: { forks: { execArgv: ['--no-experimental-webstorage'] } },
  },
});
