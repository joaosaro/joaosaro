/**
 * The site's Worker. Static files come straight from the assets (dist/); only /api/* runs this code
 * (`run_worker_first` in wrangler.jsonc).
 *
 * POST /api/contact: checks the form (the same rules as the page, src/data/contact.ts), drops bots
 * (honeypot), limits each visitor to a few sends a minute, then emails João through Resend with the
 * visitor's address as reply-to. JSON in → JSON out (the page's script); a plain form post (no
 * JavaScript) is answered with a redirect to /contact#sent or /contact#not-sent.
 *
 * Secrets (never in the repo): RESEND_API_KEY and CONTACT_TO, set with `wrangler secret put`, or in
 * .dev.vars for `wrangler dev`. CONTACT_FROM is a plain var; its domain must be verified in Resend.
 */
import {
	topicLabel,
	validateContact,
	type ContactErrors,
	type ContactFields,
} from '../src/data/contact';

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
}

type Outcome = { ok: true } | { ok: false; status: number; errors?: ContactErrors };

const oneLine = (value: string) => value.replace(/[\r\n]+/g, ' ').trim();

async function readBody(request: Request): Promise<Record<string, unknown> | null> {
	const type = request.headers.get('Content-Type') ?? '';

	try {
		if (type.includes('application/json')) {
			const body: unknown = await request.json();

			return body && typeof body === 'object' ? (body as Record<string, unknown>) : null;
		}

		if (
			type.includes('application/x-www-form-urlencoded') ||
			type.includes('multipart/form-data')
		) {
			return Object.fromEntries(await request.formData());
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

async function sendMail(env: Env, fields: ContactFields): Promise<boolean> {
	if (!env.RESEND_API_KEY || !env.CONTACT_TO) {
		console.error('contact: RESEND_API_KEY or CONTACT_TO is not set');

		return false;
	}

	const name = oneLine(fields.name);
	const email = oneLine(fields.email);
	const topic = topicLabel(fields.topic) ?? fields.topic;

	const response = await fetch('https://api.resend.com/emails', {
		method: 'POST',
		headers: {
			Authorization: `Bearer ${env.RESEND_API_KEY}`,
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			from: env.CONTACT_FROM ?? 'joaosaro.com <contact@joaosaro.com>',
			to: [env.CONTACT_TO],
			reply_to: email,
			subject: `${topic} — ${name}`,
			text: `${name} <${email}>\nAbout: ${topic}\n\n${fields.message.trim()}\n\n— Sent from joaosaro.com/contact`,
		}),
	});

	if (!response.ok) {
		console.error('contact: Resend answered', response.status, await response.text());
	}

	return response.ok;
}

async function handleContact(request: Request, env: Env): Promise<Outcome> {
	const url = new URL(request.url);
	const origin = request.headers.get('Origin');

	if (origin && new URL(origin).host !== url.host) {
		return { ok: false, status: 403 };
	}

	const body = await readBody(request);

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

	if (env.CONTACT_LIMIT) {
		const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
		const { success } = await env.CONTACT_LIMIT.limit({ key: ip });

		if (!success) {
			return { ok: false, status: 429 };
		}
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

		const outcome = await handleContact(request, env);
		const wantsJson = (request.headers.get('Accept') ?? '').includes('application/json');

		if (wantsJson) {
			return Response.json(outcome.ok ? { ok: true } : { ok: false, errors: outcome.errors }, {
				status: outcome.ok ? 200 : outcome.status,
			});
		}

		return Response.redirect(new URL(outcome.ok ? '/contact#sent' : '/contact#not-sent', url), 303);
	},
};
