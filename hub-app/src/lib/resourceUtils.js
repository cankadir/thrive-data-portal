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

/** Client-side topic matching for the Resource Library filters. */
export function sectorIdsFromTags(tags) {
	const value = cleanResourceValue(tags).toLowerCase();
	const ids = new Set();
	if (value.includes('all')) ids.add('__all');
	if (value.includes('natural')) ids.add('natural-treasures');
	if (value.includes('community')) ids.add('community-prosperity');
	if (value.includes('responsible') || value.includes('growth')) ids.add('responsible-growth');
	if (value.includes('built') || value.includes('transport'))
		ids.add('transportation-infrastructure');
	return [...ids];
}

export function fmtResourceMonth(ms) {
	if (!ms) return '';
	return new Date(ms).toLocaleDateString(undefined, {
		year: 'numeric',
		month: 'long'
	});
}
