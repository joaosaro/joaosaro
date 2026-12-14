/**
 * Smoke test for the contact Worker (worker/index.ts): `npm run smoke:contact [base URL]`.
 * Default base: http://localhost:8787 (`npx wrangler dev` after `npm run build`).
 *
 * It only posts bodies the Worker refuses before sending (wrong input, too big, the honeypot, another
 * origin), so it never sends an email, locally or against production. Each encoding the form uses is
 * covered: JSON (the page's script), urlencoded and multipart (a plain post, no JavaScript).
 */
const base = (process.argv[2] ?? 'http://localhost:8787').replace(/\/$/, '');
const url = `${base}/api/contact`;
const json = { 'Content-Type': 'application/json', Accept: 'application/json' };
const invalid = { topic: 'hi', message: 'short', name: 'A', email: 'a,b@c.de' };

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
		check: async (r) => r.status === 422 && Boolean((await r.json()).errors?.email),
	},
	{
		name: "JSON, an apostrophe in the address passes the email rule (o'brien@…)",
		init: {
			method: 'POST',
			headers: json,
			body: JSON.stringify({ ...invalid, email: "o'brien@example.com" }),
		},
		check: async (r) => {
			const body = await r.json();

			return r.status === 422 && Boolean(body.errors?.message) && !body.errors?.email;
		},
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
		check: async (r) => r.status === 422 && Boolean((await r.json()).errors?.message),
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
		const response = await fetch(url, test.init);

		status = String(response.status);
		ok = await test.check(response);
	} catch (error) {
		status = error instanceof Error ? error.message : String(error);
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
