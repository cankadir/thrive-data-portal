import { fail, redirect } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { configured, isUnlocked, unlock, validPin } from '$lib/formsAccess';

const WINDOW = 10 * 60 * 1000;
const LIMIT = 10;

/** Best-effort throttle, production only: each serverless instance keeps its own copy. */
const attempts = new Map();

/** @param {string} ip @param {number} now */
function throttled(ip, now) {
	const record = attempts.get(ip);
	return Boolean(record) && now - record.first < WINDOW && record.count >= LIMIT;
}

/** @param {string} ip @param {number} now */
function recordFailure(ip, now) {
	const record = attempts.get(ip);
	if (!record || now - record.first > WINDOW) {
		if (attempts.size > 500) attempts.clear();
		attempts.set(ip, { first: now, count: 1 });
		return;
	}
	record.count += 1;
}

/** Only ever bounce back into /forms — never to an external URL. @param {unknown} value */
function safeNext(value) {
	const next = String(value ?? '');
	return next.startsWith('/forms') && !next.startsWith('/forms/unlock') ? next : '/forms';
}

export function load({ cookies, url }) {
	const next = safeNext(url.searchParams.get('next'));
	if (isUnlocked(cookies)) redirect(303, next);
	return { next };
}

export const actions = {
	default: async ({ request, cookies, getClientAddress }) => {
		const form = await request.formData();
		const next = safeNext(form.get('next'));

		if (!configured) {
			return fail(503, { error: 'No passcode is configured on the server (FORMS_PIN).', next });
		}

		const now = Date.now();
		const ip = getClientAddress();

		if (!dev && throttled(ip, now)) {
			return fail(429, { error: 'Too many attempts. Try again in a few minutes.', next });
		}

		if (!validPin(String(form.get('pin') ?? '').trim())) {
			recordFailure(ip, now);
			return fail(401, { error: 'Wrong passcode.', next });
		}

		attempts.delete(ip);
		unlock(cookies);
		redirect(303, next);
	}
};
