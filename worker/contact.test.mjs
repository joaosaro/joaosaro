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
	'I visited your website. We provide web design and marketing services for small companies.',
	'We sell high quality back links at a good price.',
	'Quality back\u200Clinks at a good price.',
	'Quality back\u200Dlinks at a good price.',
	'We can rank your website at the top of Google.',
	'I can improve your Google rankings.',
	'We help businesses rank #1 on Google. Interested?',
	'We can help you rank higher in search results.',
	'Improve Google rankings for your website with our team.',
	'I will boost your organic traffic with SEO. Reply for prices.',
	'We do SEO and can bring more leads to your business.',
	'I noticed problems with your website. We offer redesign services.',
	'I reviewed your website. We specialize in redesigning websites for small companies.',
	'I’ll increase your traffic in a month.',
	'Our agency offers SEO services. We have helped 200 companies.',
	'We are an SEO company offering SEO packages from $99.',
	'I am an SEO expert. I reviewed your website and can fix it.',
	'Somos uma empresa de serviços de SEO.',
	'We can help your business increase traffic.',
	'We will help you to rank on Google',
	'We can get you on the first page of Google.',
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
	'I came across your website. See https://www.example.com and https://www.example.org.',
	'I came across your website and think you would fit our team. We offer remote work and a great benefits package.',
	'I came across your website and loved it. At Acme we provide payment services to banks and are hiring a front-end developer.',
	'We are redesigning our shop and want better SEO and more traffic from search. Could you help?',
	'I work on search ranking at Google and our team is hiring.',
	'I came across your website and love it. We are rebuilding our shop and care about SEO. Can you help?',
	'I found your site through a friend. Our shop needs more traffic and a faster checkout.',
	'I came across your website. Could I get a free quote for a booking app?',
	'I found your site and love it. I lead a digital marketing team and we are hiring a front-end developer.',
	'Our SEO expert says our shop is slow. Could you help us rebuild it?',
	'An SEO audit of our site found slow pages. Can you help fix them?',
	'The back link on your projects page does not work on my phone.',
	'How would you rank your favourite frameworks?',
	'How does your company rank candidates?',
	'We sell shoes online and our shop needs more traffic.',
	'We provide accounting software and need better SEO. Could you help?',
	'How can we improve our SEO and get more traffic?',
	'Our shop is not on the first page of Google any more. Could you help us fix that?',
	'How can I improve Google rankings for my shop? Looking for help.',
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
