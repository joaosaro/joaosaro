/** Site-wide facts used by more than one page. */

export const email = 'joaovlsaro@gmail.com';

export const sections = [
	{ key: 'projects', title: 'Projects', href: '/projects' },
	{ key: 'experience', title: 'Experience', href: '/experience' },
	{ key: 'contact', title: 'Contact', href: '/contact' },
] as const;

export type SectionKey = (typeof sections)[number]['key'];
