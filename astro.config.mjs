import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import tailwind from '@tailwindcss/vite';

const site = new URL(process.env.SITE_URL || 'https://blessedhome.us');

export default defineConfig({
  site: site.href,
  security: {
    allowedDomains: [{ hostname: site.hostname }, { hostname: 'localhost' }, { hostname: '127.0.0.1' }],
  },
  output: 'server',
  session: false,
  adapter: cloudflare({ imageService: 'passthrough' }),
  cacheDir: process.env.ASTRO_CACHE_DIR,
  outDir: process.env.ASTRO_OUT_DIR,
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [react()],
  vite: { plugins: [tailwind()] },
});
