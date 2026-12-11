// CMS content for the map panel. Descriptions and links are authored in the
// `cms_simple` table and matched to live map layers by map name + layer title.
// The whole table is loaded once and filtered in memory, so a map page never
// needs an id or a per-map query.

const CMS_TABLE_URL =
	'https://services3.arcgis.com/xpR2E2r2KmCE5hF3/arcgis/rest/services/cms_simple/FeatureServer/0';

// Fields the code reads. `*` is requested so adding or dropping a column never
// breaks the query; this list is only used to shout when one we depend on goes
// missing (a renamed key would otherwise just match nothing, silently).
const REQUIRED_FIELDS = [
	'map_title',
	'layer_title_inmap',
	'layer_title_display',
	'new_description',
	'source',
	'data_source_link',
	'inter_hub_link_name',
	'inter_hub_link_url'
];

/** @type {Promise<object[]> | null} */
let rowsPromise = null;

/**
 * Every CMS row (~100). Shared by all maps; pages filter by map name.
 * @returns {Promise<object[]>}
 */
export function loadCmsRows() {
	if (!rowsPromise) rowsPromise = fetchRows();
	return rowsPromise;
}

/** @returns {Promise<object[]>} */
async function fetchRows() {
	try {
		const params = new URLSearchParams({
			where: '1=1',
			outFields: '*',
			returnGeometry: 'false',
			resultRecordCount: '2000',
			f: 'json'
		});
		const response = await fetch(`${CMS_TABLE_URL}/query?${params}`);
		if (!response.ok) {
			console.warn('[CMS] Query failed:', response.status, await response.text());
			return [];
		}

		const data = await response.json();
		const rows = (data.features ?? []).map((/** @type {any} */ feature) => feature.attributes);

		const missing = REQUIRED_FIELDS.filter((name) => rows[0] && !(name in rows[0]));
		if (missing.length > 0) {
			console.warn('[CMS] Table is missing fields the sidebar reads:', missing.join(', '));
		}

		return rows;
	} catch (error) {
		console.warn('[CMS] Failed to load CMS rows:', error);
		return [];
	}
}

/** Optional display-title override for a row. @param {object | null | undefined} row */
export function cmsTitle(row) {
	return row?.layer_title_display?.trim() || null;
}

/** @param {object | null | undefined} row */
export function cmsDescription(row) {
	return row?.new_description?.trim() || null;
}

/**
 * Portal-owned links are authored as absolute URLs (a pasted deployment host).
 * Strip the origin from `/resources/<id>` so the related-resource banner keeps
 * working on any domain, preview build or production URL.
 * @param {string | null | undefined} url
 */
function portalPath(url) {
	if (!url || !/^https?:\/\//i.test(url)) return url;
	try {
		const parsed = new URL(url);
		return /^\/resources\/[^/]+\/?$/.test(parsed.pathname)
			? parsed.pathname + parsed.search + parsed.hash
			: url;
	} catch {
		return url;
	}
}

/** @param {object | null | undefined} row */
export function cmsLinks(row) {
	const sourceText = row?.source?.trim() || null;
	const sourceUrl = portalPath(row?.data_source_link?.trim() || null);
	const interName = row?.inter_hub_link_name?.trim() || null;
	const interUrl = portalPath(row?.inter_hub_link_url?.trim() || null);

	return {
		source: sourceText || sourceUrl ? { text: sourceText ?? sourceUrl, url: sourceUrl } : null,
		interHub: interName || interUrl ? { name: interName ?? interUrl, url: interUrl } : null
	};
}

/**
 * CMS row for a live map node: the map name plus the layer's title in the map.
 * Group names live in the same column, so groups and layers share a namespace.
 * @param {string | null | undefined} mapTitle
 * @param {string | null | undefined} layerTitle
 */
export async function matchCmsRow(mapTitle, layerTitle) {
	const wantedMap = normalize(mapTitle);
	const wantedLayer = normalize(layerTitle);
	if (!wantedMap || !wantedLayer) return null;

	const rows = await loadCmsRows();
	return (
		rows.find(
			(row) =>
				normalize(row.map_title) === wantedMap && normalize(row.layer_title_inmap) === wantedLayer
		) ?? null
	);
}

/** Titles come from Excel and AGOL, so ignore case and stray whitespace. */
function normalize(value) {
	return String(value ?? '')
		.replace(/\s+/g, ' ')
		.trim()
		.toLowerCase();
}

export function clearCmsCache() {
	rowsPromise = null;
}
