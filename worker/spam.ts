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

// What tells a pitch from a client is who offers: "we can boost your traffic", not "we need more traffic".
// So SEO, traffic or rankings alone are no sign; the writer offering them is.
const site = String.raw`(?:web ?site|site|page|business|company|shop|store)`;
// Not a question ("how can we improve…").
const offer = String.raw`(?<!\b(?:how|so|can|could|should) )\b(?:we|i|our (?:team|agency|company))(?:'ll| can| will| could|'d like to| would like to)?(?: also)?(?: help(?: you| your ${site}| businesses| companies)?(?: to)?)? (?:offer(?:s|ing)?|provides?|speciali[sz]es?|sells?|boost|increase|improve|bring|drive|guarantee|get you|rank)\b`;
// What is offered, in the same sentence, and not the writer's own ("we sell shoes and need more traffic").
const gap = String.raw`(?:(?!\b(?:our|my|need|needs|want)\b)[^.!?]){0,60}`;

// 2 points: hardly ever in a real message. 1 point: needs a second sign. Text is lowercased first.
const signs: Sign[] = [
	{
		name: 'search ranking',
		points: 2,
		pattern: new RegExp(
			[
				String.raw`(?:${offer}|\byour ${site}\b)${gap}\b(?:first|1st|top) page (?:of|on|in) google\b`,
				String.raw`${offer} (?:on|in|at)\b${gap}\bgoogle\b`,
				String.raw`${offer}${gap}\b(?:google|search) rankings?\b`,
				String.raw`\b(?:we|i)\b.{0,30}\brank (?:#|number |no\.? ?)?(?:1|one|higher|first)\b.{0,20}\b(?:google|search)\b`,
				String.raw`\brank your ${site}\b`,
				String.raw`\byour ${site}\b.{0,30}\brank(?:s|ed|ing|ings)?\b.{0,40}\b(?:google|search)\b`,
				String.raw`\b(?:improve|boost|increase) your (?:google |search )?rankings?\b`,
				String.raw`\b(?:google|search) rankings? (?:for|of) your ${site}\b`,
				String.raw`\bprimeira p[áa]gina do google\b`,
			].join('|'),
			'u',
		),
	},
	{
		name: 'links for sale',
		points: 2,
		pattern:
			/\bback-?links?\b|\bback links\b|\blink[- ]building\b|\bguest[- ]post(?:s|ing)?\b|\bsponsored (?:post|article)s?\b|\bdomain authority\b/u,
	},
	{
		name: 'SEO or traffic offer',
		points: 2,
		pattern: new RegExp(
			[
				String.raw`${offer}${gap}\b(?:seo|search engine optimi[sz]ation|traffic|leads)\b`,
				String.raw`\band can (?:boost|increase|improve|bring|drive)\b.{0,40}\b(?:seo|traffic|leads)\b`,
				String.raw`\b(?:traffic|leads|visitors) (?:to|for) your ${site}\b`,
				String.raw`\b(?:free|affordable|cheap|professional) seo\b`,
				String.raw`\b(?:our|offering|offer|offers) seo (?:services|packages)\b`,
				String.raw`\b(?:i am|i'm|we are|we're) an? seo (?:experts?|company|agency|specialists?|consultant)\b`,
				String.raw`\b(?:somos|empresa de) .{0,20}servi[çc]os de seo\b`,
				String.raw`\byour ${site}\b.{0,50}\bseo (?:issues|errors|problems)\b`,
				String.raw`\boferecemos\b.{0,40}\b(?:seo|tr[áa]fego)\b`,
				String.raw`\bmais (?:tr[áa]fego|visitas|clientes) para o (?:seu|teu)\b`,
			].join('|'),
			'u',
		),
	},
	{
		name: 'web or marketing services',
		points: 1,
		pattern: new RegExp(
			String.raw`${offer}${gap}\b(?:web ?(?:site )?(?:design|development)|(?:re)?design(?:ing)? (?:services|web ?sites)|redesigns?|app development|marketing (?:services|packages))\b`,
			'u',
		),
	},
	{
		name: 'cold opening',
		points: 1,
		pattern:
			/\b(?:came across|visited|visiting|reviewed|reviewing|checked|looking at|found) your (?:web ?site|site|page)\b|\b(?:errors|issues|problems) (?:on|with|in) your (?:web ?site|site)\b/u,
	},
	{
		name: 'sales terms',
		points: 1,
		pattern:
			/\b(?:we|i) (?:can )?(?:offer|provide) (?:you )?(?:a )?free (?:audit|quote|consultation|proposal|report|analysis)\b|\bfree (?:web ?site|site) (?:audit|report|analysis)\b|\baffordable (?:price|rate|cost|package)s?\b|\bour (?:packages|price list)\b/u,
	},
	{ name: 'opt-out line', points: 1, pattern: /\bunsubscribe\b|\bopt[- ]out\b/u },
];

/** The signs found, when together they read as a pitch; empty for any other message. */
export function spamSigns(name: string, message: string): string[] {
	const text = `${name}\n${message}`
		.normalize('NFKC')
		.replace(/\p{Cf}/gu, '') // invisible characters that split words
		.replace(/\s+/gu, ' ')
		.replace(/’/gu, "'")
		.toLowerCase();

	const found = signs.filter((sign) => sign.pattern.test(text));
	let points = found.reduce((sum, sign) => sum + sign.points, 0);
	const reasons = found.map((sign) => sign.name);
	const links = text.match(/\bhttps?:\/\/(?:www\.)?|\bwww\./gu)?.length ?? 0;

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
