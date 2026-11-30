// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import preact from '@astrojs/preact';

export default defineConfig({
  output: 'server',
  security: { checkOrigin: true },
  site: process.env.PUBLIC_SITE_URL,
  adapter: vercel(),
  integrations: [preact()],
});
