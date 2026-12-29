import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
export default defineConfig({
  site: 'https://www.xbigbrainnx.xyz',
  // links from the old portfolio keep working
  redirects: { '/favicon.svg': '/icon-192.png', '/web3': '/work', '/archive': '/work', '/portfolio': '/work', '/works': '/work', '/works/golden': '/work/goalden', '/works/credigo': '/work/graphic-design', '/works/qafrica': '/work/graphic-design', '/works/blackgold-studio': '/work/graphic-design' },
  trailingSlash: 'never',
  adapter: vercel(),
  devToolbar: { enabled: false },
});
