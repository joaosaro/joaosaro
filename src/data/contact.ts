/**
 * /contact: the links and the form's copy and rules. The rules run twice: in the page (to show errors
 * as the visitor goes) and in the Worker (worker/index.ts), which never trusts the page.
 */

export const links = [
	{
		href: 'https://github.com/joaosaro',
		label: 'github.com/joaosaro',
		line: 'Code and side projects',
		profile: true, // João's own profile: the home's schema.org Person names it in sameAs
	},
	{
		href: 'https://www.linkedin.com/in/joaosaro',
		label: 'linkedin.com/in/joaosaro',
		line: 'Roles and the full CV',
		profile: true,
	},
	{
		href: 'https://joaosaro.netlify.app',
		label: 'The 2017 site',
		line: 'Where the lemon started',
		profile: false,
	},
] as const;

/** Step 1's choices. Each sets step 2's prompt, so the question fits what the visitor picked. */
export const topics = [
	{
		value: 'project',
		label: 'A product or project',
		prompt: 'What are you building, and where could I help?',
	},
	{
		value: 'team',
		label: 'A team or a role',
		prompt: "Tell me about the team and what it's working on.",
	},
	{
		value: 'hi',
		label: 'Just saying hi',
		prompt: 'Anything you like. A few lines are plenty.',
	},
] as const;

export type TopicValue = (typeof topics)[number]['value'];

export interface ContactFields {
	topic: string;
	message: string;
	name: string;
	email: string;
}

export type ContactField = keyof ContactFields;

export type ContactErrors = Partial<Record<ContactField, string>>;

export const limits = { messageMin: 10, messageMax: 4000, nameMax: 100, emailMax: 254 } as const;

/** What an address may not hold: spaces, a second @, and the marks that make one field read as a list or a
 * display name (`a,b@c.de`, `"x"@y.com`, `a<b>@c.de`) when it becomes the email's reply-to. An apostrophe
 * is fine: it is legal in an address (`o'brien@…`) and can't do either. */
const listOrName = String.raw`\s,;:<>\(\)\[\]"\\`;
const addressChar = `[^@${listOrName}]`;

/** The email rule, also the input's `pattern`, so the browser's own check (no JavaScript) agrees with it.
 * Valid in both the `u` and `v` regex modes (browsers compile `pattern` with `v`). */
export const emailPattern = String.raw`${addressChar}+@${addressChar}+\.${addressChar}{2,}`;

// `u`, like the browser's `v` for the `pattern`: both count characters, not UTF-16 halves (`a@b.😀` fails both).
const emailShape = new RegExp(`^${emailPattern}$`, 'u');
const forbiddenChar = new RegExp(`[${listOrName}]`, 'u');

/** Names the form in Turnstile: the page asks for a token with it, and the Worker accepts no other. */
export const turnstileAction = 'contact';

/** The Turnstile widget's site key (public; its secret is the Worker's TURNSTILE_SECRET). A build needs it. */
export const turnstileSiteKey = '0x4AAAAAAGwy0Ej8Vo24aDuM';

export function topicLabel(value: string): string | undefined {
	return topics.find((t) => t.value === value)?.label;
}

/** The errors for the given fields, each worded for the visitor. Empty when everything is fine. */
export function validateContact(fields: ContactFields, only?: ContactField[]): ContactErrors {
	const errors: ContactErrors = {};
	const check = (field: ContactField) => !only || only.includes(field);
	const message = fields.message.trim();
	const name = fields.name.trim();
	const email = fields.email.trim();

	if (check('topic') && !topicLabel(fields.topic)) {
		errors.topic = 'Pick one to go on.';
	}

	if (check('message')) {
		if (message.length < limits.messageMin) {
			errors.message = 'A few more words, please.';
		} else if (message.length > limits.messageMax) {
			errors.message = "That's a lot. Keep it under 4,000 characters.";
		}
	}

	if (check('name')) {
		if (!name) {
			errors.name = 'Your name, so I know who is writing.';
		} else if (name.length > limits.nameMax) {
			errors.name = 'A shorter name, please.';
		}
	}

	if (check('email')) {
		if (!email) {
			errors.email = 'Your email, so I can write back.';
		} else if (!email.includes('@')) {
			errors.email = "That doesn't look like an email address.";
		} else if (forbiddenChar.test(email)) {
			errors.email = "That email has a character an address can't hold, like a space or a comma.";
		} else if (email.indexOf('@') !== email.lastIndexOf('@')) {
			errors.email = 'An address has one @.';
		} else if (email.startsWith('@')) {
			errors.email = 'Add the part before the @.';
		} else if (email.length > limits.emailMax) {
			errors.email = 'That email is longer than an address can be.';
		} else if (!emailShape.test(email)) {
			errors.email = 'That email looks unfinished. Check the part after the @.';
		}
	}

	return errors;
}
