import { getLanding } from '$lib/server/webflow';
import { normalizeLanding } from '$lib/webflowContent';

export async function load() {
	return { landing: normalizeLanding(await getLanding()) };
}
