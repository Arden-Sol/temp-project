import { defineConfig } from 'vitest/config';

process.loadEnvFile('./env/.env.test');

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['test/e2e/**/*.test.ts'],
  },
});
