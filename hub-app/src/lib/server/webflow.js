/**
 * Server-only Webflow CMS reader. Items are drafts until the client publishes,
 * which is fine: the API returns them with `isDraft: true`, so the portal always
 * reads the latest saved CMS content.
 */
import { env } from '$env/dynamic/private';

const API = 'https://api.webflow.com/v2';
// Token has cms:read only (no sites:read), so the site id is fixed here.
const SITE_ID = '6ae8b574d3c368ab0ef95140';
// Short cache keeps CMS edits visible without a restart; far below the rate limit.
const TTL = 60_000;

const cache = new Map();

async function fetchJson(path) {
	const key = env.CSM_API_KEY;
	if (!key) throw new Error('CSM_API_KEY is not configured.');
	const response = await fetch(`${API}${path}`, {
		headers: { authorization: `Bearer ${key}`, accept: 'application/json' }
	});
	if (!response.ok) throw new Error(`Webflow request failed (${response.status}): ${path}`);
	return response.json();
}

function cached(key, run) {
	const hit = cache.get(key);
	if (hit && Date.now() - hit.at < TTL) return hit.promise;
	const promise = run();
	cache.set(key, { at: Date.now(), promise });
	promise.catch(() => cache.delete(key));
	return promise;
}

async function getCollectionId(slug) {
	const ids = await cached('collections', async () => {
		const data = await fetchJson(`/sites/${SITE_ID}/collections`);
		return Object.fromEntries((data.collections ?? []).map((c) => [c.slug, c.id]));
	});
	const id = ids[slug];
	if (!id) throw new Error(`Webflow collection "${slug}" not found.`);
	return id;
}

function getItems(collectionSlug) {
	return cached(`items:${collectionSlug}`, async () => {
		const id = await getCollectionId(collectionSlug);
		const data = await fetchJson(`/collections/${id}/items?limit=100`);
		return data.items ?? [];
	});
}

function findItem(items, slug) {
	return items.find((item) => item.fieldData?.slug === slug) ?? null;
}

export async function getLanding() {
	// One item per page collection, so the first row is the landing page.
	const items = await getItems('landing-page-content');
	return items[0] ?? null;
}

export async function getAccessPage(slug) {
	return findItem(await getItems('access-pages'), slug);
}

export async function getMaps() {
	return getItems('maps');
}
