// Usage: node design/tools/seal.mjs  (from the repo root; rewrites every file of the seal)
// Two drawings of the same "j" on a lemon disc:
//   small  up to 32 px: even stroke, 2 px at 16 px, sitting on the pixel grid (tabs, and project marks at 32–40 px)
//   pen    48 px and up: the stroke starts heavy and eases off to a fine tail, like the option lines
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp'; // comes with Astro

const lemon = '#FFDF54';
const ink = '#2C4251';

/** The pen "j" in a 64 box: a stem, then a hook, outlined at a width that eases from w0 to w1. */
function penJ(colour) {
	const n = 40, w0 = 6.4, w1 = 1.5, easeFrom = 0.2;
	const hook = [[34, 43], [34, 51.5], [29.5, 55], [20.5, 53.2]];
	const points = [];

	for (let i = 0; i <= n; i++) points.push([34, 24 + (19 * i) / n, 0, 1]);

	for (let i = 1; i <= n; i++) {
		const t = i / n, u = 1 - t;
		const at = (k) => u ** 3 * hook[0][k] + 3 * u * u * t * hook[1][k] + 3 * u * t * t * hook[2][k] + t ** 3 * hook[3][k];
		const slope = (k) => 3 * u * u * (hook[1][k] - hook[0][k]) + 6 * u * t * (hook[2][k] - hook[1][k]) + 3 * t * t * (hook[3][k] - hook[2][k]);
		const length = Math.hypot(slope(0), slope(1));

		points.push([at(0), at(1), slope(0) / length, slope(1) / length]);
	}

	const travelled = [0];

	for (let i = 1; i < points.length; i++) {
		travelled.push(travelled[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
	}

	const left = [], right = [];

	points.forEach(([x, y, dx, dy], i) => {
		const t = Math.max(0, (travelled[i] / travelled.at(-1) - easeFrom) / (1 - easeFrom));
		const half = (w0 + (w1 - w0) * t * t * (3 - 2 * t)) / 2;

		left.push(`${(x - dy * half).toFixed(2)} ${(y + dx * half).toFixed(2)}`);
		right.unshift(`${(x + dy * half).toFixed(2)} ${(y - dx * half).toFixed(2)}`);
	});

	const cap = (width, to) => `A${width / 2} ${width / 2} 0 0 0 ${to}`;
	const d = `M${left.join('L')}${cap(w1, right[0])}L${right.slice(1).join('L')}${cap(w0, left[0])}Z`;

	return `<path d="${d}" fill="${colour}"/><circle cx="34" cy="12.8" r="4.9" fill="${colour}"/>`;
}

const svg = (box, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 ${box} ${box}">${body}</svg>\n`;
const small = (ground, letter) => svg(16, `<circle cx="8" cy="8" r="8" fill="${ground}"/><path d="M9 6.6V10.4C9 12.3 8 13 6.3 13" stroke="${letter}" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="9" cy="3" r="1.2" fill="${letter}"/>`);
const pen = svg(64, `<circle cx="32" cy="32" r="32" fill="${lemon}"/>${penJ(ink)}`);
/** Full bleed: phones cut their own shape out of it. */
const tile = svg(64, `<path d="M0 0H64V64H0Z" fill="${lemon}"/>${penJ(ink)}`);

const png = (source, size) => sharp(Buffer.from(source), { density: 576 }).resize(size, size).png().toBuffer();

/** An .ico is a small directory followed by the PNGs. */
function ico(images) {
	const head = Buffer.alloc(6 + 16 * images.length);
	let offset = head.length;

	head.writeUInt16LE(1, 2);
	head.writeUInt16LE(images.length, 4);
	images.forEach(({ size, data }, i) => {
		const at = 6 + 16 * i;

		head.writeUInt8(size, at);
		head.writeUInt8(size, at + 1);
		head.writeUInt16LE(1, at + 4);
		head.writeUInt16LE(32, at + 6);
		head.writeUInt32LE(data.length, at + 8);
		head.writeUInt32LE(offset, at + 12);
		offset += data.length;
	});

	return Buffer.concat([head, ...images.map(({ data }) => data)]);
}

const seal = small(lemon, ink);

await mkdir('public/icons', { recursive: true });
await writeFile('design/brand/logo-seal.svg', pen);
await writeFile('public/favicon.svg', seal);
await writeFile('src/assets/projects/marks/joaosaro.svg', seal);
await writeFile('src/assets/projects/marks/joaosaro-on-lemon.svg', small(ink, lemon));
await writeFile('public/favicon.ico', ico([
	{ size: 16, data: await png(seal, 16) },
	{ size: 32, data: await png(seal, 32) },
	{ size: 48, data: await png(pen, 48) },
]));
await writeFile('public/apple-touch-icon.png', await png(tile, 180));
await writeFile('public/icons/seal-192.png', await png(pen, 192));
await writeFile('public/icons/seal-512.png', await png(pen, 512));
await writeFile('public/icons/seal-maskable-512.png', await png(tile, 512));
