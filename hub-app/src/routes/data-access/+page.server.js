import { getAccessPage } from '$lib/server/webflow';
import { normalizeAccessPage } from '$lib/webflowContent';

export async function load() {
	return { content: normalizeAccessPage(await getAccessPage('data-access'), 'data-access') };
}
