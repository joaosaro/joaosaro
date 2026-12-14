/** Site-wide facts used by more than one page. */

export const email = 'joaovlsaro@gmail.com';

/** The three sections, with the line the home and the 404 page set under each. */
export const sections = [
	{
		key: 'projects',
		title: 'Projects',
		href: '/projects',
		line: "Products I've helped build, and side projects",
	},
	{
		key: 'experience',
		title: 'Experience',
		href: '/experience',
		line: 'From business school to software · full CV',
	},
	{ key: 'contact', title: 'Contact', href: '/contact', line: 'Email, GitHub, LinkedIn' },
] as const;

export const sectionLine = (key: SectionKey) => sections.find((s) => s.key === key)?.line ?? '';

export type SectionKey = (typeof sections)[number]['key'];
