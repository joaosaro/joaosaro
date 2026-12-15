/**
 * Tests for the contact Worker: `npm test`. They call it directly with a stand-in for `fetch`, so nothing
 * leaves the machine: no Turnstile check, no email. The smoke test (smoke.mjs) covers a running server.
 */
import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import worker from './index.ts';
import { spamSigns } from './spam.ts';

const realFetch = globalThis.fetch;
const realError = console.error;

const valid = {
	topic: 'project',
	message: 'We are building a booking app and need help with the interface.',
	name: 'Ana',
	email: 'ana@example.com',
	'cf-turnstile-response': 'a-token',
};

const env = {
	RESEND_API_KEY: 'key',
	CONTACT_TO: 'inbox@example.com',
	TURNSTILE_SECRET: 'secret',
	TURNSTILE_HOSTNAMES: 'joaosaro.com',
};

const passed = { success: true, action: 'contact', hostname: 'joaosaro.com' };

let check; // what Siteverify answers
let checks; // calls to Siteverify
let emails; // bodies sent to Resend

beforeEach(() => {
	check = () => Response.json(passed);
	checks = [];
	emails = [];
	console.error = () => undefined;

	globalThis.fetch = (url, init) => {
		if (String(url).startsWith('https://challenges.cloudflare.com/')) {
			checks.push(init.body);

			return Promise.resolve().then(check);
		}

		assert.equal(String(url), 'https://api.resend.com/emails');
		emails.push(JSON.parse(init.body));

		return Promise.resolve(Response.json({ id: '1' }));
	};
});

afterEach(() => {
	globalThis.fetch = realFetch;
	console.error = realError;
});

const post = (fields, vars = env) =>
	worker.fetch(
		new Request('https://joaosaro.com/api/contact', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Accept: 'application/json',
				'CF-Connecting-IP': '192.0.2.1',
			},
			body: JSON.stringify(fields),
		}),
		vars,
	);

test('a checked visitor: the token is verified and the email sent, unmarked', async () => {
	assert.equal((await post(valid)).status, 200);
	assert.equal(checks[0].get('response'), 'a-token');
	assert.equal(checks[0].get('secret'), 'secret');
	assert.equal(checks[0].get('remoteip'), '192.0.2.1');
	assert.equal(emails.length, 1);
	assert.equal(emails[0].subject, '[joaosaro.com] A product or project — Ana');
});

const refused = [
	['no token', { token: undefined, asks: 0 }],
	['a token that is too long', { token: 'a'.repeat(2049), asks: 0 }],
	['no secret set', { vars: { ...env, TURNSTILE_SECRET: undefined }, asks: 0 }],
	['no hostnames set', { vars: { ...env, TURNSTILE_HOSTNAMES: '' }, asks: 0 }],
	[
		'a refused or reused token',
		{ answer: () => Response.json({ success: false, 'error-codes': ['timeout-or-duplicate'] }) },
	],
	['another action', { answer: () => Response.json({ ...passed, action: 'login' }) }],
	['no action', { answer: () => Response.json({ ...passed, action: undefined }) }],
	['another hostname', { answer: () => Response.json({ ...passed, hostname: 'evil.example' }) }],
	['Siteverify failing', { answer: () => new Response('oops', { status: 500 }) }],
	['Siteverify answering with HTML', { answer: () => new Response('<html>') }],
	[
		'Siteverify out of reach',
		{
			answer: () => {
				throw new TypeError('network');
			},
		},
	],
];

for (const [name, { answer, vars, asks = 1, ...rest }] of refused) {
	test(`${name} → 403, no email`, async () => {
		check = answer ?? check;

		const fields = 'token' in rest ? { ...valid, 'cf-turnstile-response': rest.token } : valid;

		assert.equal((await post(fields, vars)).status, 403);
		assert.equal(checks.length, asks);
		assert.equal(emails.length, 0);
	});
}

test("Cloudflare's test keys (no action in the answer) pass, on a listed hostname only", async () => {
	check = () =>
		Response.json({
			success: true,
			hostname: 'example.com',
			metadata: { result_with_testing_key: true },
		});

	assert.equal((await post(valid)).status, 403);
	assert.equal((await post(valid, { ...env, TURNSTILE_HOSTNAMES: 'example.com' })).status, 200);
});

test('wrong input is answered before the token is used up', async () => {
	assert.equal((await post({ ...valid, name: '' })).status, 422);
	assert.equal(checks.length, 0);
});

test('a pitch is still sent, with its subject marked and the reasons in the text', async () => {
	const message = 'We can get you on the first page of Google with quality backlinks.';

	assert.equal((await post({ ...valid, message })).status, 200);
	assert.match(emails[0].subject, /^\[Possible spam\] \[joaosaro\.com\] /);
	assert.match(emails[0].text, /search ranking, links for sale/);
});

const pitches = [
	'I came across your website and noticed it has SEO issues.',
	'We offer affordable packages to increase traffic to your business.',
	'Would you accept a guest post on your blog?',
	'Get your site ranked higher on Google in 30 days!',
	'Quality back\u200Blinks at a good price.',
	'Oferecemos serviços de SEO para o seu site.',
];

for (const message of pitches) {
	test(`pitch: ${message}`, () => {
		assert.notDeepEqual(spamSigns('Sam', message), []);
	});
}

const genuine = [
	'We need someone to rebuild our site: better performance, accessibility and SEO.',
	'I came across your website and loved the portrait. Are you open to a team role?',
	'The job post is at https://example.com/jobs/1 and our product at https://example.com.',
	'I work at Google and our team is looking for front-end people. Free for a call?',
	'Our shop gets more traffic every month and the checkout is slow. Could you help?',
	'Olá João, gostava de falar sobre um projeto novo.',
];

for (const message of genuine) {
	test(`genuine: ${message}`, () => {
		assert.deepEqual(spamSigns('Ana', message), []);
	});
}

test('a link as the name is marked', () => {
	assert.notDeepEqual(spamSigns('https://example.com', 'Hello there, how are you?'), []);
});
