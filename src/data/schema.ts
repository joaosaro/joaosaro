/** schema.org data for search engines, written into the pages' <head> as JSON-LD. */
import { links } from './contact';
import type { Project } from './projects';

const absolute = (path: string) => new URL(path, import.meta.env.SITE).href;

/** João, in full on the home page; the project pages point at it by its @id. */
const author = {
	'@type': 'Person',
	'@id': absolute('/#person'),
	name: 'João Saro',
	url: absolute('/'),
};

/** The job title is here only, for search engines: the visible site names no role. */
export const person = {
	'@context': 'https://schema.org',
	...author,
	jobTitle: 'Software Engineer',
	image: absolute('/portrait.svg'),
	description: 'João Saro helps product teams build things people like to use.',
	sameAs: links.filter((l) => l.profile).map((l) => l.href),
};

export const projectSchema = (project: Project, type: string) => ({
	'@context': 'https://schema.org',
	'@type': type,
	name: project.name,
	description: project.lead,
	url: project.url?.href,
	mainEntityOfPage: absolute(`/projects/${project.slug}`),
	author,
});
