import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    environment: 'jsdom',
    globals: true,
    // CI sets the deploy address for the whole workflow; unit tests assert root-relative paths.
    env: { NEXT_PUBLIC_BASE_PATH: '', NEXT_PUBLIC_SITE_URL: 'https://iskburcin.github.io' },
    setupFiles: ['./test/setup.ts'],
    include: ['test/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/lib/**', 'src/hooks/**', 'src/components/**'],
      thresholds: { lines: 75, functions: 75, branches: 70 },
    },
  },
});
