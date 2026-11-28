import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    environment: 'node',
    include: ['test/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      // Payload wiring (collections/config/routes) is covered by the running stack;
      // business logic lives in lib/ and services/ and must be unit-tested.
      include: ['src/lib/**', 'src/services/**', 'src/access/**'],
      // Thin adapters to Payload/S3 + composition root: verified by the stack smoke test (docs/testing.md).
      exclude: ['src/services/adapters.ts', 'src/services/container.ts'],
      thresholds: { lines: 85, functions: 85, branches: 75 },
    },
  },
});
