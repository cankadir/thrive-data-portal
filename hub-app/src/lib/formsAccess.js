/**
 * Passcode gate for the /forms section. Server-only: this module imports
 * `node:crypto` and `$env/dynamic/private`, so never import it from a
 * `.svelte` file.
 *
 * The passcode lives in `FORMS_PIN` (hub-app/.env locally, a Vercel environment
 * variable in production) and is never written here — there is no fallback, so a
 * deployment without it shows a "not configured" message instead of guessing.
 * The cookie holds an HMAC keyed on the passcode, not the passcode itself, so
 * changing `FORMS_PIN` invalidates every issued cookie.
 */
import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '$env/dynamic/private';
import { dev } from '$app/environment';

const COOKIE = 'forms_access';
const MAX_AGE = 60 * 60 * 12;

const pin = env.FORMS_PIN ?? '';

export const configured = pin.length > 0;

/** Bearer value for `forms_access`. */
const token = createHmac('sha256', pin).update('forms-access').digest('hex');

/** @param {string} a @param {string} b */
function same(a, b) {
	const left = Buffer.from(a);
	const right = Buffer.from(b);
	return left.length === right.length && timingSafeEqual(left, right);
}

/** @param {import('@sveltejs/kit').Cookies} cookies */
export function isUnlocked(cookies) {
	if (!configured) return false;
	const value = cookies.get(COOKIE);
	return Boolean(value) && same(value, token);
}

/** @param {import('@sveltejs/kit').Cookies} cookies */
export function unlock(cookies) {
	cookies.set(COOKIE, token, {
		path: '/forms',
		httpOnly: true,
		sameSite: 'lax',
		secure: !dev,
		maxAge: MAX_AGE
	});
}

/** @param {string} candidate */
export function validPin(candidate) {
	return configured && same(candidate, pin);
}
