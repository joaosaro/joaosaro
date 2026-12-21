#!/usr/bin/env node
/**
 * Screenshots of the live projects for the /projects cards and dialogs.
 *   node design/tools/project-shots.mjs [slug …]
 * Writes src/assets/projects/<slug>.png (1440 × 900) with headless Chrome, driven over the DevTools
 * protocol (Node 22's WebSocket, no extra packages) so a site's first-visit dialogs can be dismissed
 * in localStorage before the shot. "joaosaro" (this site) is shot from a local preview: run
 * `npm run build && npx astro preview` first, or pass SITE_URL. CHROME overrides the browser path.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const chrome =
	process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const shots = {
	kintrae: {
		url: 'https://www.kintrae.org/en',
		storage: { 'kintrae:discovery-intro:v1': 'dismissed', 'kintrae:profile-nudge:v1': 'dismissed' },
		wait: 15000, // its headline changes word for a while before it settles
	},
	atlasguess: {
		url: 'https://atlasguess.vercel.app/',
		storage: { 'atlasguess:theme': 'light' }, // dark, its default, is hard to read when small
		click: { x: 745, y: 425 }, // drops a pin on the map
	},
	'a-bunch-of-dados': { url: 'https://abunchofdados.vercel.app/' },
	joaosaro: { url: process.env.SITE_URL ?? 'http://localhost:4321/' },
};

const wanted = process.argv.slice(2);
const port = 9333;
const profile = mkdtempSync(join(tmpdir(), 'project-shots-'));
const browser = spawn(chrome, [
	'--headless=new',
	'--hide-scrollbars',
	`--remote-debugging-port=${port}`,
	`--user-data-dir=${profile}`,
	'about:blank',
]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function target() {
	for (let i = 0; i < 50; i++) {
		try {
			const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
			const page = list.find((t) => t.type === 'page');

			if (page) {
				return page.webSocketDebuggerUrl;
			}
		} catch {
			// Chrome is still starting.
		}

		await sleep(200);
	}

	throw new Error('Chrome did not start');
}

const ws = new WebSocket(await target());

await new Promise((r) => ws.addEventListener('open', r, { once: true }));

let id = 0;
const pending = new Map();

ws.addEventListener('message', ({ data }) => {
	const msg = JSON.parse(data);

	if (msg.id && pending.has(msg.id)) {
		pending.get(msg.id)(msg);
		pending.delete(msg.id);
	}
});

const send = (method, params = {}) =>
	new Promise((r) => {
		pending.set(++id, r);
		ws.send(JSON.stringify({ id, method, params }));
	});

await send('Emulation.setDeviceMetricsOverride', {
	width: 1440,
	height: 900,
	deviceScaleFactor: 1,
	mobile: false,
});

try {
	for (const [slug, { url, storage, click, wait = 5000 }] of Object.entries(shots)) {
		if (wanted.length > 0 && !wanted.includes(slug)) {
			continue;
		}

		await send('Page.navigate', { url });
		await sleep(2500);

		if (storage) {
			const sets = Object.entries(storage)
				.map(([k, v]) => `localStorage.setItem(${JSON.stringify(k)}, ${JSON.stringify(v)})`)
				.join(';');

			await send('Runtime.evaluate', { expression: sets });
			await send('Page.reload');
		}

		await sleep(wait);

		if (click) {
			const at = { ...click, button: 'left', clickCount: 1 };

			await send('Input.dispatchMouseEvent', { type: 'mousePressed', ...at });
			await send('Input.dispatchMouseEvent', { type: 'mouseReleased', ...at });
			await sleep(1500);
		}

		const { result } = await send('Page.captureScreenshot', { format: 'png' });
		const file = fileURLToPath(new URL(`../../src/assets/projects/${slug}.png`, import.meta.url));

		writeFileSync(file, Buffer.from(result.data, 'base64'));
		console.log(`${slug}: ${url} → ${file}`);
	}
} finally {
	ws.close();
	browser.kill();
	await sleep(500);
	rmSync(profile, { recursive: true, force: true });
}
