import { getMaps } from '$lib/server/webflow';
import { normalizeMaps } from '$lib/webflowContent';

export async function load() {
	return { mapContent: normalizeMaps(await getMaps()) };
}
