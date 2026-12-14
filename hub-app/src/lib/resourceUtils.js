/** Shared helpers for splitting approved Survey123 resources into tools vs data. */

export function cleanResourceValue(value) {
	if (value === null || value === undefined) return '';
	const s = String(value).trim();
	if (!s || /^(none|n\/a|null)$/i.test(s)) return '';
	return s;
}

/**
 * Survey123 resource type. Data submissions go to /data-access; everything else
 * stays in the Resource Library.
 */
export function isDataResource(tool) {
	const type = cleanResourceValue(tool?.attributes?.tool_type).toLowerCase();
	return type === 'data' || type === 'dataset' || type === 'datasets';
}

/** `"Built Environment"`, `"built_environment"`, `" BUILT  ENVIRONMENT "` → `built_environment`. */
export function normalizeSectorToken(value) {
	return cleanResourceValue(value)
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '_')
		.replace(/^_+|_+$/g, '');
}

/**
 * Normalized sector token → sector id. Canonical keys first, then the pre-rename
 * spellings that still sit in older Esri rows. See `opencode-docs/sector-rename.md`.
 */
const TAG_SECTOR_IDS = {
	all: '__all',
	allsector: '__all',
	all_sectors: '__all',
	responsible_growth: 'responsible-growth',
	natural_environment: 'natural-environment',
	natural_treasures: 'natural-environment',
	built_environment: 'built-environment',
	transportation_infrastructure: 'built-environment',
	transportation_and_infrastructu: 'built-environment',
	community_culture: 'community-culture',
	community_prosperity: 'community-culture'
};

/** Survey123 `sector_tags` token → sector id, tolerant of spacing/case/underscores. */
export function sectorIdFromTag(tag) {
	return TAG_SECTOR_IDS[normalizeSectorToken(tag)] ?? null;
}

/** Client-side topic matching for the Resource Library filters. */
export function sectorIdsFromTags(tags) {
	const ids = cleanResourceValue(tags)
		.split(',')
		.map((tag) => sectorIdFromTag(tag))
		.filter(Boolean);
	return [...new Set(ids)];
}

export function fmtResourceMonth(ms) {
	if (!ms) return '';
	return new Date(ms).toLocaleDateString(undefined, {
		year: 'numeric',
		month: 'long'
	});
}
