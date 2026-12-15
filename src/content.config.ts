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
		/** An agentic workflow, drawn on the page as a pen line (ProjectWorkflow.astro). */
		workflow: z
			.object({
				title: z.string(),
				text: z.array(z.string()),
				stages: z.array(
					z.object({
						/** Who does it: the orchestrator, a skill, an agent. */
						by: z.string(),
						name: z.string(),
						line: z.string(),
						/** The decision a person takes before the next stage: a lemon dot. */
						decision: z.string().optional(),
					}),
				),
			})
			.optional(),
	}),
});

export const collections = { projects };
