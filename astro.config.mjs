import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
export default defineConfig({
  site: 'https://xbigbrainnx.xyz',
  trailingSlash: 'never',
  adapter: vercel(),
  devToolbar: { enabled: false },
});
