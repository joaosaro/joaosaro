import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * The copy of each project's own page, /projects/<slug>. A file's name is its project's slug in
 * src/data/projects.ts, which holds everything else (name, lead, links, stack, pictures).
 */
const projects = defineCollection({
	loader: glob({ base: './src/content/projects', pattern: '*.md' }),
	schema: z.object({
		/** What the project is to search engines (schema.org). */
		schemaType: z.enum(['SoftwareApplication', 'CreativeWork']),
	}),
});

export const collections = { projects };
