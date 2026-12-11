<script>
	import arrowIcon from '$lib/assets/icons/arrow-right.svg';
	import datasetIcon from '$lib/assets/icons/sector/dataset.svg';
	import allSectorsIcon from '$lib/assets/icons/sector/all-sectors-people.svg';
	import { sectorById } from '$lib/sectors';

	let { tool } = $props();

	const NEUTRAL = { color: '#c0c0b9', hover: '#a5a5a5', icon: datasetIcon };
	// "All sectors" and multi-sector cards share the people icon.
	const ALL_SECTORS = { color: '#ffc425', hover: '#ffd051', icon: allSectorsIcon };
	const MULTI_SECTOR = { color: '#f3745c', hover: '#f05133', icon: allSectorsIcon };

	function clean(value) {
		if (value === null || value === undefined) return '';
		const s = String(value).trim();
		if (!s || /^(none|n\/a|null)$/i.test(s)) return '';
		return s;
	}

	function sectorId(token) {
		const t = token.toLowerCase().replace(/[^a-z]+/g, '');
		if (t.includes('allsector')) return '__all';
		if (t.includes('natural')) return 'natural-treasures';
		if (t.includes('community')) return 'community-prosperity';
		if (t.includes('responsible') || t.includes('growth')) return 'responsible-growth';
		if (t.includes('built') || t.includes('transport')) return 'transportation-infrastructure';
		return null;
	}

	function fmtDate(ms) {
		if (!ms) return '';
		return new Date(ms).toLocaleDateString(undefined, {
			year: 'numeric',
			month: 'long'
		});
	}

	const d = $derived.by(() => {
		const a = tool.attributes;

		const tags = clean(a.sector_tags);
		const ids = tags
			? [
					...new Set(
						tags
							.split(',')
							.map((t) => sectorId(t))
							.filter(Boolean)
					)
				]
			: [];
		const sectors = ids
			.filter((id) => id !== '__all')
			.map((id) => sectorById[id])
			.filter(Boolean);
		const isAll = ids.includes('__all');
		const isMulti = sectors.length > 1;

		const style = isAll ? ALL_SECTORS : isMulti ? MULTI_SECTOR : (sectors[0] ?? NEUTRAL);
		const meta = [
			{ label: 'Published date', value: fmtDate(a.tool_creation_date) },
			{ label: 'Last updated', value: fmtDate(a.EditDate) },
			{
				label: 'Sector',
				value: sectors.length
					? sectors.map((s) => s.label.replace(/^The /, '')).join(' + ')
					: isAll
						? 'All sectors'
						: ''
			},
			{ label: 'Author/partner', value: clean(a.author) }
		].filter((row) => row.value);

		return {
			color: style.cardColor ?? style.color,
			hover: style.cardHover ?? style.hover,
			icon: style.icon,
			typeLabel: clean(a.tool_type) || 'Resource',
			title: clean(a.title),
			description: clean(a.summary) || clean(a.field_9),
			meta,
			url: clean(a.rest_api_url),
			id: clean(a.globalid)
		};
	});
</script>

<a
	class="card"
	style="--card: {d.color}; --card-hover: {d.hover}"
	href={d.url && d.id ? `/resources/${d.id}` : undefined}
>
	<div class="card-head">
		<img class="card-icon" src={d.icon} alt="" />
		<span class="card-type">{d.typeLabel}</span>
	</div>

	{#if d.title}
		<h3 class="card-title">{d.title}</h3>
	{/if}

	{#if d.description}
		<p class="card-desc">{d.description}</p>
	{/if}

	{#each d.meta as row (row.label)}
		<p class="card-meta"><span class="meta-label">{row.label}:</span> {row.value}</p>
	{/each}

	{#if d.url}
		<span class="go-btn" aria-hidden="true">
			<img class="go-arrow" src={arrowIcon} alt="" />
		</span>
	{/if}
</a>

<style>
	.card {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 18.75rem;
		padding: 1.25rem 1.25rem 3.625rem;
		background-color: var(--card);
		border-radius: 1.25rem;
		box-shadow: 0.5rem 0.5rem 0.25rem rgba(0, 0, 0, 0.25);
		color: #000;
		text-decoration: none;
		transition:
			background-color var(--anim-duration) var(--anim-ease),
			transform var(--anim-duration) var(--anim-ease),
			box-shadow var(--anim-duration) var(--anim-ease);
	}

	.card:hover {
		background-color: var(--card-hover);
		transform: translate(-2px, -2px);
		box-shadow: 0.625rem 0.625rem 0.375rem rgba(0, 0, 0, 0.25);
	}

	.card-head {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 0.5rem;
	}

	.card-icon {
		width: 1.875rem;
		height: 1.875rem;
		flex-shrink: 0;
		object-fit: contain;
	}

	.card-type {
		font-size: 1.125rem;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: 1.26px;
		text-transform: uppercase;
	}

	.card-title {
		display: -webkit-box;
		overflow: hidden;
		margin: 0 0 0.5rem;
		font-size: 1.5rem;
		font-weight: 700;
		line-height: 1.375rem;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
	}

	.card-desc {
		display: -webkit-box;
		overflow: hidden;
		margin: 0 0 0.5rem;
		font-size: 1rem;
		line-height: 1.375rem;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 4;
	}

	.card-meta {
		margin: 0;
		font-size: 1rem;
		line-height: 1.375rem;
	}

	.meta-label {
		font-weight: 700;
	}

	.go-btn {
		position: absolute;
		right: 0.875rem;
		bottom: 1rem;
		width: 2rem;
		height: 2rem;
		background: #fff;
		border: 1px solid #000;
		border-radius: 0.5rem;
	}

	.go-arrow {
		position: absolute;
		top: 50%;
		left: 50%;
		width: 1.25rem;
		height: 1.25rem;
		transform: translate(-50%, -50%) rotate(0deg);
		transition: transform var(--anim-duration) var(--anim-ease);
	}

	.card:hover .go-arrow {
		transform: translate(-50%, -50%) rotate(-45deg);
	}

	@media (prefers-reduced-motion: reduce) {
		.card,
		.go-arrow {
			transition: none;
		}
	}
</style>
