/**
 * The projects on /projects (design/README.md, "Projects page").
 * Copy is short and general (João, Dec 12): one line per tool, no figures, no role labels.
 * Pictures: design/tools/project-shots.mjs. Marks: each project's own favicon.
 */
import type { ImageMetadata } from 'astro';
import { getCollection } from 'astro:content';
import {
	siAstro,
	siClaudecode,
	siCloudflareworkers,
	siD3,
	siLeaflet,
	siNextdotjs,
	siObservable,
	siPenpot,
	siPython,
	siReact,
	siReactrouter,
	siSentry,
	siSupabase,
	siTanstack,
	siVercel,
	siVitest,
	type SimpleIcon,
} from 'simple-icons';
import playwright from '../assets/icons/tools/playwright.svg';
import shotKintrae from '../assets/projects/kintrae.png';
import shotAtlasguess from '../assets/projects/atlasguess.png';
import shotDados from '../assets/projects/a-bunch-of-dados.png';
import shotSite from '../assets/projects/joaosaro.png';
import markKintrae from '../assets/projects/marks/kintrae.svg';
import markAtlasguess from '../assets/projects/marks/atlasguess.svg';
import markDados from '../assets/projects/marks/a-bunch-of-dados.svg';
import markSite from '../assets/projects/marks/joaosaro.svg';
import markSiteOnLemon from '../assets/projects/marks/joaosaro-on-lemon.svg';

/** A tool's icon: a simple-icons glyph (one colour, drawn in its brand colour) or a full-colour file. */
export type ToolIcon = { kind: 'glyph'; icon: SimpleIcon } | { kind: 'file'; src: ImageMetadata };

export interface Tool {
	category: string;
	name: string;
	line: string;
	icon: ToolIcon;
}

export interface Project {
	slug: string;
	name: string;
	type: string;
	year: string;
	/** One line on the card. */
	summary: string;
	/** The lead in the dialog and on the project's page, and its description for search engines. */
	lead: string;
	picture: ImageMetadata;
	pictureAlt: string;
	mark: ImageMetadata;
	/** The mark for the index's lemon panel, when its own would vanish there (this site's lemon seal). */
	markOnLemon?: ImageMetadata;
	/** label: what the main button names ("Visit kintrae.org"); without it, "Visit the website".
	 * None for this site: the visitor is already here. */
	url?: { href: string; label?: string };
	code?: string;
	stack: Tool[];
	also: string[];
}

const glyph = (icon: SimpleIcon): ToolIcon => ({ kind: 'glyph', icon });

const hosting: Tool = {
	category: 'Hosting · deploys',
	name: 'Vercel',
	line: 'Hosting, with a preview for every change.',
	icon: glyph(siVercel),
};

export const projects: Project[] = [
	{
		slug: 'kintrae',
		name: 'Kintrae',
		type: 'Side project',
		year: '2026',
		summary: "A map of Lisbon's communities and the spaces they share, in Portuguese and English.",
		lead: "A map of Lisbon's communities and the spaces they share, in Portuguese and English.",
		picture: shotKintrae,
		pictureAlt: 'Kintrae: a list of communities beside a map of the Lisbon area',
		mark: markKintrae,
		url: { href: 'https://kintrae.org', label: 'kintrae.org' },
		code: 'https://github.com/joaosaro/kintrae',
		stack: [
			{
				category: 'Framework',
				name: 'React Router 7',
				line: 'Pages, routing and data, rendered on the server.',
				icon: glyph(siReactrouter),
			},
			{
				category: 'Database · auth · storage',
				name: 'Supabase',
				line: 'Database, sign-in and file storage.',
				icon: glyph(siSupabase),
			},
			{
				category: 'Testing',
				name: 'Playwright',
				line: 'Browser tests on the key pages.',
				icon: { kind: 'file', src: playwright },
			},
			{
				category: 'Monitoring',
				name: 'Sentry',
				line: 'Error tracking in production.',
				icon: glyph(siSentry),
			},
			hosting,
		],
		also: ['TypeScript', 'vanilla-extract', 'MapLibre', 'i18next', 'Storybook'],
	},
	{
		slug: 'atlasguess',
		name: 'AtlasGuess',
		type: 'Side project',
		year: '2026',
		summary: 'A daily geography game: one country a day, then its capital and its flag.',
		lead: 'A daily geography game. Place the country on the map, then find its capital and its flag.',
		picture: shotAtlasguess,
		pictureAlt: "AtlasGuess: today's question beside a world map with a pin placed on it",
		mark: markAtlasguess,
		url: { href: 'https://atlasguess.vercel.app' },
		code: 'https://github.com/joaosaro/atlasguess',
		stack: [
			{
				category: 'Framework',
				name: 'TanStack Start',
				line: 'Routing and server rendering.',
				icon: glyph(siTanstack),
			},
			{
				category: 'Interface',
				name: 'React',
				line: 'The game screens and their state.',
				icon: glyph(siReact),
			},
			{
				category: 'Maps',
				name: 'Leaflet',
				line: 'The world map you place your pin on.',
				icon: glyph(siLeaflet),
			},
			{
				category: 'Testing',
				name: 'Vitest',
				line: 'Unit tests for the game rules.',
				icon: glyph(siVitest),
			},
			hosting,
		],
		also: ['TypeScript', 'i18next', 'TopoJSON', 'Ladle'],
	},
	{
		slug: 'a-bunch-of-dados',
		name: 'A Bunch of Dados',
		type: 'Side project',
		year: '2026',
		summary: 'Short data stories about Portugal, told with charts from official numbers.',
		lead: 'Short data stories about Portugal, in Portuguese, told with charts from official numbers.',
		picture: shotDados,
		pictureAlt: 'A Bunch of Dados: the latest data stories, with illustrated charts',
		mark: markDados,
		url: { href: 'https://abunchofdados.vercel.app' },
		code: 'https://github.com/joaosaro/a-bunch-of-dados',
		stack: [
			{
				category: 'Framework',
				name: 'Next.js',
				line: 'A static page for every story.',
				icon: glyph(siNextdotjs),
			},
			{
				category: 'Charts',
				name: 'Observable Plot',
				line: 'The everyday charts.',
				icon: glyph(siObservable),
			},
			{
				category: 'Custom charts',
				name: 'D3',
				line: 'Scales, transforms and the charts Plot can’t draw.',
				icon: glyph(siD3),
			},
			{
				category: 'Data',
				name: 'Python',
				line: 'Scripts that fetch the official data.',
				icon: glyph(siPython),
			},
			{
				category: 'AI orchestration',
				name: 'Claude Code',
				line: 'Agent skills and subagents, with a person in the loop.',
				icon: glyph(siClaudecode),
			},
			hosting,
		],
		also: ['TypeScript'],
	},
	{
		slug: 'joaosaro',
		name: 'This site',
		type: 'Side project',
		year: '2026',
		summary: 'A pen portrait left unfinished, and the lines that carry on from it.',
		lead: 'This site: a pen portrait left unfinished, and the lines that carry on from it.',
		picture: shotSite,
		pictureAlt: 'The home page of this site: the unfinished pen portrait and its three lines',
		mark: markSite,
		markOnLemon: markSiteOnLemon,
		code: 'https://github.com/joaosaro/joaosaro',
		stack: [
			{
				category: 'Framework',
				name: 'Astro',
				line: 'Static pages, almost no JavaScript.',
				icon: glyph(siAstro),
			},
			{
				category: 'Design',
				name: 'Penpot',
				line: 'Where every page is drawn first.',
				icon: glyph(siPenpot),
			},
			{
				category: 'Hosting',
				name: 'Cloudflare Workers',
				line: 'Serves the built pages.',
				icon: glyph(siCloudflareworkers),
			},
		],
		also: ['TypeScript', 'Fraunces', 'JetBrains Mono', 'Stylelint', 'ESLint'],
	},
];

/** The projects with a page of their own, and its copy: one file each in src/content/projects.
 * A build stops on a file with no project, or with a TODO left in it (the dev server shows the TODOs). */
export async function projectPages() {
	const pages = await getCollection('projects');

	for (const { id, body } of pages) {
		if (!projects.some((project) => project.slug === id)) {
			throw new Error(
				`src/content/projects/${id}.md: no project in src/data/projects.ts has this slug`,
			);
		}

		if (import.meta.env.PROD && body?.includes('TODO')) {
			throw new Error(`src/content/projects/${id}.md: write the copy its TODOs stand for`);
		}
	}

	return projects.flatMap((project) => {
		const page = pages.find((p) => p.id === project.slug);

		return page ? [{ project, page }] : [];
	});
}
