import { redirect } from '@sveltejs/kit';
import { isUnlocked } from '$lib/formsAccess';

/** Every /forms page (including the photo pages) needs the passcode cookie. */
export function load({ cookies, url }) {
	if (url.pathname === '/forms/unlock') return {};
	if (!isUnlocked(cookies)) {
		redirect(307, `/forms/unlock?next=${encodeURIComponent(url.pathname + url.search)}`);
	}
	return {};
}
