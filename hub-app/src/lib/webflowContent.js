/** Pure helpers turning Webflow CMS item fields into page-ready copy. */

const NAMED_ENTITIES = {
	amp: '&',
	lt: '<',
	gt: '>',
	quot: '"',
	apos: "'",
	nbsp: ' ',
	rsquo: '\u2019',
	lsquo: '\u2018',
	rdquo: '\u201d',
	ldquo: '\u201c',
	mdash: '\u2014',
	ndash: '\u2013'
};

function decodeEntities(value) {
	return String(value ?? '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
		if (entity[0] === '#') {
			const code =
				entity[1].toLowerCase() === 'x'
					? Number.parseInt(entity.slice(2), 16)
					: Number.parseInt(entity.slice(1), 10);
			return Number.isFinite(code) ? String.fromCodePoint(code) : match;
		}
		return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
	});
}

export function stripHtml(value) {
	return decodeEntities(
		String(value ?? '')
			.replace(/<[^>]*>/g, ' ')
			.replace(/\s+/g, ' ')
			.trim()
	);
}

export function cleanText(value) {
	return String(value ?? '').trim();
}

export function cleanRichText(value) {
	if (!value) return '';
	return String(value)
		.replace(/\u200d/g, '')
		.replace(/<p>\s*(?:&nbsp;|\s|<br\s*\/?>)*<\/p>/gi, '')
		.replace(/(?:<br\s*\/?>\s*)+(?=<\/(?:h[1-6]|p)>)/gi, '')
		.trim();
}

/** Some Webflow rich text ended up with entity-escaped list markup. */
function repairEncodedList(html) {
	if (!/&lt;(?:ol|ul)&gt;/i.test(html)) return html;
	return html
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&amp;/g, '&')
		.replace(/<br\s*\/?>/gi, '')
		.replace(/<p>\s*(<(?:ol|ul)>[\s\S]*?<\/(?:ol|ul)>)\s*<\/p>/i, '$1');
}

export function splitLeadingHeading(value) {
	const html = cleanRichText(value);
	const match = html.match(/^\s*<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>\s*/i);
	if (!match) return { heading: '', body: html };
	return { heading: match[2].trim(), body: html.slice(match[0].length).trim() };
}

export function parseLinks(value) {
	const html = cleanRichText(value);
	return [...html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)]
		.map((match) => ({ href: decodeEntities(match[1]), label: stripHtml(match[2]) }))
		.filter((link) => link.label);
}

export function parseListItems(value) {
	const html = cleanRichText(value);
	const items = [...html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)]
		.map((match) => stripHtml(match[1]))
		.filter(Boolean);
	if (items.length) return items;
	const text = stripHtml(html);
	return text ? [text] : [];
}

/** Bold paragraphs are accordion titles; every block up to the next one is the answer. */
export function parseAccordions(value) {
	const html = cleanRichText(value);
	const titlePattern = /<p\b[^>]*>\s*<(?:strong|b)\b[^>]*>([\s\S]*?)<\/(?:strong|b)>\s*<\/p>/gi;
	const items = [];
	let previousTitleEnd = 0;
	let current = null;

	for (const match of html.matchAll(titlePattern)) {
		if (current) current.answer = html.slice(previousTitleEnd, match.index).trim();
		current = { title: stripHtml(match[1]), answer: '' };
		items.push(current);
		previousTitleEnd = match.index + match[0].length;
	}
	if (current) current.answer = html.slice(previousTitleEnd).trim();
	return items;
}

function linkUrl(value) {
	if (!value) return '';
	if (typeof value === 'string') return value;
	return value.url ?? '';
}

export function normalizeLanding(item) {
	const fields = item?.fieldData ?? {};
	const step1Html = cleanRichText(fields['step-1-card-title-2']);
	const step1Paragraphs = step1Html.match(/<p\b[^>]*>[\s\S]*?<\/p>/gi) ?? [];
	const step1Title = step1Paragraphs.shift() ?? step1Html;
	const step1Copy = cleanRichText(fields['step-1-card-content']) || step1Paragraphs.join('');
	const about = splitLeadingHeading(fields['about-content']);
	const tagline = splitLeadingHeading(fields['tagline']);
	const image = fields['data-section-image'];

	return {
		isBeta: Boolean(fields['is-site-in-beta']),
		heroTitle: cleanText(fields['landing-hero-title']),
		heroSubtitleHtml: cleanRichText(fields['landing-hero-subtitle']),
		betaNoticeHtml: cleanRichText(fields['beta-notice-or-note-2']),
		step1: {
			titleHtml: step1Title,
			contentHtml: step1Copy,
			links: parseLinks(fields['step-1-link'])
		},
		step2: {
			titleHtml: cleanRichText(fields['step-2-card-title']),
			contentHtml: cleanRichText(fields['step-2-card-content']),
			href: linkUrl(fields['step-2-link'])
		},
		step3: {
			titleHtml: cleanRichText(fields['step-3-card-title']),
			contentHtml: cleanRichText(fields['step-3-card-content']),
			href: linkUrl(fields['step-3-link'])
		},
		about: {
			headingHtml: about.heading,
			bodyHtml: about.body.replace(/<br\s*\/?>/gi, '</p><p>'),
			accordions: parseAccordions(fields['about-accordions'])
		},
		how: {
			html: repairEncodedList(cleanRichText(fields['how-data-is-presented-section'])),
			imageUrl: typeof image === 'object' ? (image?.url ?? '') : '',
			imageAlt: typeof image === 'object' ? (image?.alt ?? '') : ''
		},
		tagline
	};
}

export function normalizeAccessPage(item, slug) {
	const fields = item?.fieldData ?? {};
	const titles = { resources: 'Resource Library', 'data-access': 'Data Access' };
	return {
		title: cleanText(fields.title) || titles[slug] || '',
		subtitle: cleanText(fields.subtitle),
		prompts: parseListItems(fields['typewriter-prompts']),
		moreInfoHtml: cleanRichText(fields['more-info'])
	};
}

export function normalizeMaps(items) {
	const maps = {};
	for (const item of items ?? []) {
		const fields = item?.fieldData ?? {};
		const slug = fields.slug;
		if (!slug) continue;
		maps[slug] = {
			title: cleanText(fields['map-title']),
			question: cleanText(fields['map-question']),
			answerHtml: cleanRichText(fields['map-answer'])
		};
	}
	return maps;
}
