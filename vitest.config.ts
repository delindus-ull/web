import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { 'astro:actions': './tests/helpers/astro-actions-stub.ts' } },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 30000, hookTimeout: 30000 },
});
