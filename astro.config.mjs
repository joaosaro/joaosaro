// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	site: 'https://joaosaro.com',
	// Matches wrangler.jsonc (html_handling: drop-trailing-slash): /projects, never /projects/.
	trailingSlash: 'never',
});
