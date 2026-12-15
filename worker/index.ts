/**
 * The site's Worker. Static files come straight from the assets (dist/); only /api/* runs this code
 * (`run_worker_first` in wrangler.jsonc).
 *
 * POST /api/contact: checks the form (the same rules as the page, src/data/contact.ts), drops bots
 * (honeypot), limits each visitor to a few sends a minute, checks the page's Turnstile token, then emails
 * João through Resend with the visitor's address as reply-to. A sales pitch is sent too, with its subject
 * marked (spam.ts). JSON in → JSON out (the page's script). A plain form post (sent before that script is
 * ready) has no token, so it never sends: it is answered with a redirect to /contact#not-valid (wrong input)
 * or #not-sent.
 *
 * Secrets (never in the repo): RESEND_API_KEY, CONTACT_TO and TURNSTILE_SECRET, set with `wrangler secret put`, or in
 * .dev.vars for `wrangler dev`. CONTACT_FROM is a plain var; its domain must be verified in Resend.
 * TURNSTILE_HOSTNAMES is one too: the sites, comma-separated, whose tokens count.
 */
import {
	topicLabel,
	turnstileAction,
	validateContact,
	type ContactErrors,
	type ContactFields,
} from '../src/data/contact.ts'; // the extension lets Node run the tests without a build
import { spamSigns } from './spam.ts';

interface AssetsBinding {
	fetch: (request: Request) => Promise<Response>;
}

interface RateLimitBinding {
	limit: (options: { key: string }) => Promise<{ success: boolean }>;
}

interface Env {
	ASSETS: AssetsBinding;
	CONTACT_LIMIT?: RateLimitBinding;
	RESEND_API_KEY?: string;
	CONTACT_TO?: string;
	CONTACT_FROM?: string;
	TURNSTILE_SECRET?: string;
	TURNSTILE_HOSTNAMES?: string;
}

type Outcome = { ok: true } | { ok: false; status: number; errors?: ContactErrors };

const maxBody = 20_000; // bytes

const oneLine = (value: string) => value.replace(/[\r\n]+/g, ' ').trim();

/** The body's bytes, read up to `max`: null past it. Content-Length can be absent (a chunked post) or
 * wrong, so the limit holds while reading, not only on the header. */
async function readLimited(request: Request, max: number): Promise<Uint8Array<ArrayBuffer> | null> {
	if (!request.body) {
		return new Uint8Array();
	}

	const reader = request.body.getReader();
	const chunks: Uint8Array[] = [];
	let size = 0;

	for (;;) {
		const { done, value } = await reader.read();

		if (done) {
			break;
		}

		size += value.byteLength;

		if (size > max) {
			await reader.cancel();

			return null;
		}

		chunks.push(value);
	}

	const bytes = new Uint8Array(size);
	let at = 0;

	for (const chunk of chunks) {
		bytes.set(chunk, at);
		at += chunk.byteLength;
	}

	return bytes;
}

type Body = Record<string, unknown> | 'too-big' | null;

async function readBody(request: Request): Promise<Body> {
	const type = request.headers.get('Content-Type') ?? '';
	const bytes = await readLimited(request, maxBody);

	if (!bytes) {
		return 'too-big';
	}

	try {
		if (type.includes('application/json')) {
			const body: unknown = JSON.parse(new TextDecoder().decode(bytes));

			return body && typeof body === 'object' ? (body as Record<string, unknown>) : null;
		}

		if (
			type.includes('application/x-www-form-urlencoded') ||
			type.includes('multipart/form-data')
		) {
			// formData() parses both encodings; it needs the original Content-Type (multipart's boundary).
			const form = await new Response(bytes, { headers: { 'Content-Type': type } }).formData();

			return Object.fromEntries(form);
		}
	} catch {
		return null;
	}

	return null;
}

const text = (body: Record<string, unknown>, key: string) => {
	const value = body[key];

	return typeof value === 'string' ? value : '';
};

interface TurnstileResult {
	success?: boolean;
	action?: string;
	hostname?: string;
	'error-codes'?: string[];
	metadata?: { result_with_testing_key?: boolean };
}

/** Asks Turnstile whether the page's token is real. Anything unclear (no secret, no answer) is a no. */
async function isHuman(env: Env, token: string, ip: string | null): Promise<boolean> {
	const hostnames = (env.TURNSTILE_HOSTNAMES ?? '')
		.split(',')
		.map((hostname) => hostname.trim())
		.filter(Boolean);

	if (!env.TURNSTILE_SECRET || hostnames.length === 0) {
		console.error('contact: TURNSTILE_SECRET or TURNSTILE_HOSTNAMES is not set');

		return false;
	}

	if (!token || token.length > 2048) {
		return false;
	}

	const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token });

	if (ip) {
		body.set('remoteip', ip);
	}

	let result: TurnstileResult;

	try {
		const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
			method: 'POST',
			signal: AbortSignal.timeout(10_000),
			body,
		});

		if (!response.ok) {
			throw new Error(`Siteverify answered ${response.status}`);
		}

		result = (await response.json()) as TurnstileResult;
	} catch (error) {
		console.error('contact: could not check the Turnstile token', error);

		return false;
	}

	// Cloudflare's test keys answer without an action; a real secret never sets this flag.
	const rightAction =
		result.action === turnstileAction || result.metadata?.result_with_testing_key === true;

	if (result.success && rightAction && hostnames.includes(result.hostname ?? '')) {
		return true;
	}

	console.warn('contact: Turnstile refused', result['error-codes'], result.action, result.hostname);

	return false;
}

async function sendMail(env: Env, fields: ContactFields): Promise<boolean> {
	if (!env.RESEND_API_KEY || !env.CONTACT_TO) {
		console.error('contact: RESEND_API_KEY or CONTACT_TO is not set');

		return false;
	}

	const name = oneLine(fields.name);
	const email = oneLine(fields.email);
	const topic = topicLabel(fields.topic) ?? fields.topic;
	const signs = spamSigns(name, fields.message);
	const mark = signs.length > 0 ? '[Possible spam] ' : '';
	const why = signs.length > 0 ? `\nMarked as possible spam: ${signs.join(', ')}` : '';

	let response: Response;

	try {
		response = await fetch('https://api.resend.com/emails', {
			method: 'POST',
			signal: AbortSignal.timeout(10_000),
			headers: {
				Authorization: `Bearer ${env.RESEND_API_KEY}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				from: env.CONTACT_FROM ?? 'joaosaro.com <contact@joaosaro.com>',
				to: [env.CONTACT_TO],
				reply_to: email,
				subject: `${mark}[joaosaro.com] ${topic} — ${name}`,
				text: `${name} <${email}>\nAbout: ${topic}\n\n${fields.message.trim()}\n\n— Sent from joaosaro.com/contact${why}`,
			}),
		});
	} catch (error) {
		// Network failure or the 10 s timeout: the visitor gets "not sent", never an error page.
		console.error('contact: could not reach Resend', error);

		return false;
	}

	if (!response.ok) {
		console.error('contact: Resend answered', response.status, await response.text());
	}

	return response.ok;
}

async function handleContact(request: Request, env: Env): Promise<Outcome> {
	const url = new URL(request.url);
	const origin = request.headers.get('Origin');

	// A string compare: `Origin: null` (sandboxed frames, some privacy tools) is refused, not parsed.
	if (origin && origin !== url.origin) {
		return { ok: false, status: 403 };
	}

	// The form's fields fit in a few KB; anything far bigger isn't a visitor.
	if (Number(request.headers.get('Content-Length') ?? 0) > maxBody) {
		return { ok: false, status: 413 };
	}

	const body = await readBody(request);

	if (body === 'too-big') {
		return { ok: false, status: 413 };
	}

	if (!body) {
		return { ok: false, status: 400 };
	}

	// The honeypot: a person never sees it, so anything in it is a bot. Say thanks and send nothing.
	if (text(body, 'website')) {
		return { ok: true };
	}

	const fields: ContactFields = {
		topic: text(body, 'topic'),
		message: text(body, 'message'),
		name: text(body, 'name'),
		email: text(body, 'email'),
	};

	const errors = validateContact(fields);

	if (Object.keys(errors).length > 0) {
		return { ok: false, status: 422, errors };
	}

	const ip = request.headers.get('CF-Connecting-IP');

	if (env.CONTACT_LIMIT) {
		const { success } = await env.CONTACT_LIMIT.limit({ key: ip ?? 'unknown' });

		if (!success) {
			return { ok: false, status: 429 };
		}
	}

	// After the rules: a token works once, so wrong input shouldn't use it up.
	if (!(await isHuman(env, text(body, 'cf-turnstile-response'), ip))) {
		return { ok: false, status: 403 };
	}

	return (await sendMail(env, fields)) ? { ok: true } : { ok: false, status: 502 };
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);

		if (url.pathname !== '/api/contact') {
			return url.pathname.startsWith('/api/')
				? new Response('Not found', { status: 404 })
				: env.ASSETS.fetch(request);
		}

		if (request.method !== 'POST') {
			return new Response('Method not allowed', { status: 405, headers: { Allow: 'POST' } });
		}

		let outcome: Outcome;

		try {
			outcome = await handleContact(request, env);
		} catch (error) {
			console.error('contact: unexpected error', error);
			outcome = { ok: false, status: 500 };
		}

		const wantsJson = (request.headers.get('Accept') ?? '').includes('application/json');

		if (wantsJson) {
			return Response.json(outcome.ok ? { ok: true } : { ok: false, errors: outcome.errors }, {
				status: outcome.ok ? 200 : outcome.status,
			});
		}

		// Without JavaScript: wrong input says what to fix; anything else says it didn't send.
		const target = outcome.ok ? '#sent' : outcome.status === 422 ? '#not-valid' : '#not-sent';

		return Response.redirect(new URL(`/contact${target}`, url), 303);
	},
};
