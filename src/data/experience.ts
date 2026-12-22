/**
 * The path on /experience (design/README.md, decision 18 and "Copy"), from the CV
 * (`cv` below). A phase and its years on the left, and each title says what the work was,
 * never a role (no role labels). Short and general: the CV holds the detail.
 */

export interface Step {
	/** Mono label beside the dot: the phase, the punchline. */
	phase: string;
	/** The years, under the phase (years only; the CV has the months). */
	dates: string;
	/** What the work was. */
	title: string;
	/** Where: a company, a school, or the places themselves. */
	place: string;
	line: string;
	/** Sub-sections for a step with more to say (Pipedrive): a name and one line each. */
	parts?: { name: string; line: string }[];
}

export const steps: Step[] = [
	{
		phase: 'Now',
		dates: '2021 – now',
		title: 'A sales CRM, used worldwide',
		place: 'Pipedrive',
		line: 'Mostly front end in React and TypeScript, later full stack with Node.js.',
		parts: [
			{
				name: 'Nova, an AI note taker',
				line: 'The front-end platform, built with the team, including Pipedrive’s first desktop app (Electron).',
			},
			{
				name: 'Front-end guidelines',
				line: 'Started in one team, now a company-wide practice, and a seat on the Frontend Guild Council.',
			},
			{
				name: 'Leading projects',
				line: 'Engineers, product and design together, from kick-off to release.',
			},
			{
				name: 'Core CRM features',
				line: 'Products, Sequences and Smart Docs.',
			},
		],
	},
	{
		phase: 'Before',
		dates: '2018 – 2021',
		title: 'A design system, Cobalt',
		place: 'Talkdesk',
		line: 'Reusable, tested components, used by Talkdesk’s product teams.',
	},
	{
		phase: 'Earlier',
		dates: '2017 – 2018',
		title: 'UI on the OutSystems platform',
		place: 'Hi Interactive',
		line: 'Mainly OutSystems UI, plus front-end prototypes in Vue.js.',
	},
	{
		phase: 'The switch',
		dates: '2015 – 2017',
		title: 'Tours that fit your time',
		place: 'iClio / JiTT.travel',
		line: 'The first tech job after management: the company and product websites, the analytics and social media.',
	},
	{
		phase: 'Before tech',
		dates: '2009 – 2014',
		title: 'Business first',
		place: 'Freelance, a family company, then F3M in Maputo',
		line: 'Websites for local clubs and festivals, a family business, then consulting in Mozambique.',
	},
	{
		phase: 'Studies',
		dates: 'Until 2011',
		title: 'A degree in management',
		place: 'Faculty of Economics, University of Coimbra',
		line: 'A degree and a postgraduate diploma, and a habit of reading the numbers behind a screen.',
	},
];

/** The CV, on Google Drive. public/_redirects sends the old /joao-saro-cv.pdf to the same link. */
export const cv = {
	href: 'https://drive.google.com/file/d/1zTD5HjDixmSuUULYO2vi5Lby9_4yanXB/view',
	meta: 'PDF · 2 pages',
};

export const facts = [
	{
		label: 'Works with',
		lines: [
			'React, TypeScript, Electron',
			'Node.js, Fastify, REST APIs',
			'Design systems, Claude Code, MCP',
		],
	},
	{ label: 'Speaks', lines: ['Portuguese, English, some Spanish'] },
	{ label: 'Based in', lines: ['Lisbon, Portugal'] },
];
