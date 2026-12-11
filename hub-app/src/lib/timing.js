/**
 * Opt-in page-load timing. Add `?timing=1` to any URL; without the parameter every
 * call is a no-op, so the marks can stay in place.
 *
 * `mark()` records a named milestone; `report()` prints a console table of marks
 * (ms since navigation start, plus the delta from the previous mark) and of the
 * requests behind them, grouped by host.
 */
const active = typeof location !== 'undefined' && location.search.includes('timing');

/** Marks recorded here, in order. */
const marks = [];

export const timingEnabled = active;

/** @param {string} name */
export function mark(name) {
	if (!active) return;
	performance.mark(name);
	marks.push({ name, at: performance.now() });
}

/** `host/…/last-two-path-segments` for a resource entry. */
function label(entry) {
	try {
		const url = new URL(entry.name);
		return `${url.host}/${url.pathname.split('/').filter(Boolean).slice(-2).join('/')}`;
	} catch {
		return entry.name.slice(0, 60);
	}
}

const kb = (bytes) => Math.round((bytes ?? 0) / 1024);

function reportNow() {
	const rows = marks.map((entry, index) => ({
		mark: entry.name,
		ms: Math.round(entry.at),
		delta: Math.round(entry.at - (marks[index - 1]?.at ?? 0))
	}));

	const resources = performance.getEntriesByType('resource');
	/** @type {Map<string, { host: string, requests: number, kB: number, ms: number }>} */
	const hosts = new Map();
	for (const entry of resources) {
		let host = 'unknown';
		try {
			host = new URL(entry.name).host;
		} catch {
			/* keep the placeholder */
		}
		const bucket = hosts.get(host) ?? { host, requests: 0, kB: 0, ms: 0 };
		bucket.requests += 1;
		bucket.kB += kb(entry.transferSize);
		bucket.ms += entry.duration;
		hosts.set(host, bucket);
	}

	const slowest = [...resources]
		.sort((a, b) => b.duration - a.duration)
		.slice(0, 12)
		.map((entry) => ({
			resource: label(entry),
			start: Math.round(entry.startTime),
			ms: Math.round(entry.duration),
			kB: kb(entry.transferSize)
		}));

	const byHost = [...hosts.values()].map((bucket) => ({
		...bucket,
		kB: Math.round(bucket.kB),
		ms: Math.round(bucket.ms)
	}));

	const total = Math.round(performance.now());
	console.group(`[timing] ${location.pathname} — ${total} ms total`);
	console.table(rows);
	console.table(slowest);
	console.table(byHost);
	console.groupEnd();

	const payload = {
		url: location.pathname,
		dev: import.meta.env?.DEV ?? null,
		total,
		rows,
		slowest,
		byHost
	};
	/** @type {any} */ (window).__timing = payload;
	console.log('[timing] copy me:', JSON.stringify(payload));
}

/** Log the report once the page has settled. @param {number} delay */
export function report(delay = 2500) {
	if (!active) return;
	setTimeout(reportNow, delay);
}

mark('boot');
