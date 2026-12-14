import { getLanding } from '$lib/server/webflow';

export async function load() {
	try {
		const item = await getLanding();
		return { isSiteInBeta: item?.fieldData?.['is-site-in-beta'] ?? true };
	} catch (error) {
		console.error('Webflow beta flag load failed:', error);
		return { isSiteInBeta: true };
	}
}
