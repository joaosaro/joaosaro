/**
 * Smoke test for the contact Worker (worker/index.ts): `npm run smoke:contact [base URL]`.
 * Default base: http://localhost:8787 (`npx wrangler dev` after `npm run build`).
 *
 * It only posts bodies the Worker refuses before sending (wrong input, too big, the honeypot, another
 * origin), so it never sends an email, locally or against production. Each encoding the form uses is
 * covered: JSON (the page's script), urlencoded and multipart (a plain post, no JavaScript).
 *
 * The guarantee holds three ways: every wrong body fails on two fields that never change with the limits
 * (a topic that doesn't exist, no name); before anything is posted, the site's own validateContact must
 * refuse each one, or the script stops; and the honeypot body is refused by the honeypot and validation.
 */
import { validateContact } from '../src/data/contact.ts';

const base = (process.argv[2] ?? 'http://localhost:8787').replace(/\/$/, '');
const url = `${base}/api/contact`;
const json = { 'Content-Type': 'application/json', Accept: 'application/json' };
const invalid = { topic: 'smoke-test', message: 'short', name: '', email: 'a,b@c.de' };
const apostrophe = { ...invalid, email: "o'brien@example.com" };

// Stop before posting anything if a body would pass: it would send a real email.
for (const body of [invalid, apostrophe]) {
	const errors = validateContact(body);

	if (!errors.topic || !errors.name) {
		throw new Error(`smoke: a test body would pass validation: ${JSON.stringify(body)}`);
	}
}

/** A body sent in chunks, with no Content-Length: the Worker must still stop it at its limit. */
function chunked(bytes) {
	const chunk = new TextEncoder().encode('a'.repeat(1000));
	let sent = 0;

	return new ReadableStream({
		pull(controller) {
			if (sent >= bytes) {
				controller.close();

				return;
			}

			controller.enqueue(chunk);
			sent += chunk.byteLength;
		},
	});
}

function form(fields) {
	const data = new FormData();

	for (const [key, value] of Object.entries(fields)) {
		data.append(key, value);
	}

	return data;
}

const cases = [
	{
		name: 'JSON, wrong input → 422 with the errors',
		init: { method: 'POST', headers: json, body: JSON.stringify(invalid) },
		check: async (r) => {
			if (r.status !== 422) {
				return false;
			}

			const { errors } = await r.json();

			return Boolean(errors?.topic && errors.name && errors.email);
		},
	},
	{
		name: "JSON, an apostrophe in the address passes the email rule (o'brien@…)",
		init: { method: 'POST', headers: json, body: JSON.stringify(apostrophe) },
		check: async (r) => {
			if (r.status !== 422) {
				return false;
			}

			const { errors } = await r.json();

			return Boolean(errors?.topic) && !errors.email;
		},
	},
	{
		name: 'JSON that does not parse → 400',
		init: { method: 'POST', headers: json, body: '{"topic":' },
		check: (r) => r.status === 400,
	},
	{
		name: 'an unknown Content-Type → 400',
		init: {
			method: 'POST',
			headers: { 'Content-Type': 'text/plain', Accept: 'application/json' },
			body: 'hello',
		},
		check: (r) => r.status === 400,
	},
	{
		name: 'urlencoded, no JavaScript, wrong input → 303 to /contact#not-valid',
		init: {
			method: 'POST',
			body: new URLSearchParams(invalid),
			redirect: 'manual',
		},
		check: (r) =>
			r.status === 303 && (r.headers.get('Location') ?? '').endsWith('/contact#not-valid'),
	},
	{
		name: 'multipart, wrong input → 422 (the body parses)',
		init: { method: 'POST', headers: { Accept: 'application/json' }, body: form(invalid) },
		check: async (r) => r.status === 422 && Boolean((await r.json()).errors?.topic),
	},
	{
		name: 'too big, with Content-Length → 413',
		init: { method: 'POST', headers: json, body: 'a'.repeat(25_000) },
		check: (r) => r.status === 413,
	},
	{
		name: 'too big, chunked, no Content-Length → 413',
		init: { method: 'POST', headers: json, body: chunked(50_000), duplex: 'half' },
		check: (r) => r.status === 413,
	},
	{
		name: 'the honeypot filled → 200 ok, nothing sent',
		init: { method: 'POST', headers: json, body: JSON.stringify({ website: 'x' }) },
		check: async (r) => r.status === 200 && (await r.json()).ok === true,
	},
	{
		name: 'another origin → 403',
		init: {
			method: 'POST',
			headers: { ...json, Origin: 'https://elsewhere.example' },
			body: JSON.stringify(invalid),
		},
		check: (r) => r.status === 403,
	},
	{
		name: 'its own origin → past the origin check, 422',
		init: {
			method: 'POST',
			headers: { ...json, Origin: new URL(base).origin },
			body: JSON.stringify(invalid),
		},
		check: (r) => r.status === 422,
	},
	{
		name: 'GET → 405',
		init: { method: 'GET' },
		check: (r) => r.status === 405,
	},
];

let failed = 0;

for (const test of cases) {
	let ok = false;
	let status = 'no answer';

	try {
		// A server that takes the connection but never answers fails the case instead of hanging the script.
		const response = await fetch(url, { ...test.init, signal: AbortSignal.timeout(10_000) });

		status = String(response.status);
		ok = await test.check(response);
	} catch (error) {
		// Keep the status when the answer came but its body didn't read: that is the fact to see first.
		const message = error instanceof Error ? error.message : String(error);

		status = status === 'no answer' ? message : `${status}, ${message}`;
	}

	failed += ok ? 0 : 1;
	console.log(`${ok ? 'ok  ' : 'FAIL'}  ${test.name}${ok ? '' : `  (got ${status})`}`);
}

console.log(
	failed
		? `\n${failed} of ${cases.length} failed (${url})`
		: `\nAll ${cases.length} passed (${url})`,
);

process.exitCode = failed ? 1 : 0;
