/**
 * Spots sales pitches (SEO, backlinks, "we redesign your site") that a person, or a bot in a real
 * browser, sends through the form. It never blocks: the Worker only marks the email's subject, so a real
 * message with an unlucky word still arrives. Each sign adds its points once; `threshold` marks it.
 */

interface Sign {
	name: string;
	points: number;
	pattern: RegExp;
}

const threshold = 2;

// 2 points: hardly ever in a real message. 1 point: needs a second sign. Text is lowercased first.
const signs: Sign[] = [
	{
		name: 'search ranking',
		points: 2,
		pattern:
			/\b(?:first|1st|top) page (?:of|on|in) google\b|\brank(?:ing|ings|ed)?\b.{0,40}\b(?:google|search engines?|search results)\b|\bgoogle rankings?\b|\bprimeira p[áa]gina do google\b/u,
	},
	{
		name: 'links for sale',
		points: 2,
		pattern:
			/\bback-?links?\b|\blink[- ]building\b|\bguest[- ]post(?:s|ing)?\b|\bsponsored (?:post|article)s?\b|\bdomain authority\b/u,
	},
	{
		name: 'SEO offer',
		points: 2,
		pattern:
			/\bseo (?:services?|packages?|audits?|experts?|company|proposal|report)\b|\bservi[çc]os de seo\b/u,
	},
	{ name: 'mentions SEO', points: 1, pattern: /\bseo\b|\bsearch engine optimi[sz]ation\b/u },
	{
		name: 'traffic or leads',
		points: 1,
		pattern:
			/\b(?:more|increase|boost|drive|organic|targeted)\b.{0,30}\b(?:traffic|leads|visitors)\b|\bmais (?:tr[áa]fego|visitas|clientes)\b/u,
	},
	{
		name: 'cold opening',
		points: 1,
		pattern:
			/\b(?:came across|visited|visiting|reviewed|reviewing|checked|looking at|found) your (?:web ?site|site|page)\b|\b(?:errors|issues|problems) (?:on|with|in) your (?:web ?site|site)\b/u,
	},
	{
		name: 'sales offer',
		points: 1,
		pattern:
			/\bfree (?:audit|quote|consultation|proposal|report|analysis)\b|\baffordable (?:price|rate|cost|package)s?\b|\bwe (?:offer|provide|speciali[sz]e)\b|\bour (?:packages|price list)\b|\bdigital marketing\b/u,
	},
	{ name: 'opt-out line', points: 1, pattern: /\bunsubscribe\b|\bopt[- ]out\b/u },
];

/** The signs found, when together they read as a pitch; empty for any other message. */
export function spamSigns(name: string, message: string): string[] {
	const text = `${name}\n${message}`
		.normalize('NFKC')
		.replace(/[\u00AD\u200B\u2060\uFEFF]/gu, '') // invisible characters that split words
		.replace(/\s+/gu, ' ')
		.toLowerCase();

	const found = signs.filter((sign) => sign.pattern.test(text));
	let points = found.reduce((sum, sign) => sum + sign.points, 0);
	const reasons = found.map((sign) => sign.name);
	const links = text.match(/\bhttps?:\/\/|\bwww\./gu)?.length ?? 0;

	// One or two links are normal (a project, a job post).
	if (links > 2) {
		points += 1;
		reasons.push(`${links} links`);
	}

	if (/https?:\/\/|www\./iu.test(name)) {
		points += 2;
		reasons.push('a link as the name');
	}

	return points >= threshold ? reasons : [];
}
