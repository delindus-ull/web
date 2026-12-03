/// <reference types="vitest/config" />
import { fileURLToPath } from 'node:url';
import { getViteConfig } from 'astro/config';

const p = (f: string) => fileURLToPath(new URL(f, import.meta.url));

export default getViteConfig({
  resolve: {
    alias: {
      'astro:actions': p('./node_modules/astro/dist/actions/runtime/client.js'),
      'astro:middleware': p('./tests/helpers/astro-middleware-stub.ts'),
    },
  },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 30000, hookTimeout: 30000 },
});
