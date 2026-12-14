// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
	site: 'https://joaosaro.com',
	// Matches wrangler.jsonc (html_handling: drop-trailing-slash): /projects, never /projects/.
	trailingSlash: 'never',
	// /sitemap-index.xml, named in public/robots.txt. /lab is the noindex workbench: left out.
	integrations: [sitemap({ filter: (page) => new URL(page).pathname !== '/lab' })],
});
