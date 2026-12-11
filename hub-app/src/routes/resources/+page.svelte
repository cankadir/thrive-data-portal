<script>
	import { page } from '$app/state';
	import ResourceCard from '$lib/components/ResourceCard.svelte';
	import ThinkingIndicator from '$lib/components/ThinkingIndicator.svelte';
	import ThriveLogoColorWhite from '$lib/components/ThriveLogoColorWhite.svelte';
	import { sectorById } from '$lib/sectors';
	import { isDataResource } from '$lib/resourceUtils';
	import allSectorsIcon from '$lib/assets/icons/sector/all-sectors-people.svg';

	const PROMPTS = [
		'Where are freight bottlenecks?',
		"I'm working on health care access.",
		"I'm looking for demographic data.",
		'Where is population growing the fastest?',
		'Does everyone in the region have access to broadband?',
		'Where are utility costs rising?',
		'Are senior services meeting needs in my area?',
		'What areas are most important to conserve for biodiversity?',
		'Where are at risk species?',
		'Where are invasive species a problem?',
		'Where are there gaps in health insurance and access to health care?'
	];

	const TOPIC_ORDER = [
		'responsible-growth',
		'transportation-infrastructure',
		'natural-treasures',
		'community-prosperity'
	];

	const TYPE_ORDER = ['Map', 'Story Map', 'Report', 'Interactive App', 'Dashboard', 'Web Site'];

	let query = $state('');
	let submitted = $state('');
	let rankedIds = $state(null);
	let reasoning = $state('');
	let loading = $state(false);
	let error = $state('');
	let outOfContext = $state(false);

	let typed = $state('');
	let focused = $state(false);

	let selectedTopics = $state([]);
	let selectedType = $state('');

	// Data submissions belong on /data-access, not in the Resource Library.
	const approvedTools = $derived(page.data.approvedTools.filter((tool) => !isDataResource(tool)));

	const topicOptions = TOPIC_ORDER.map((id) => {
		const sector = sectorById[id];
		return {
			id,
			label: sector.label.replace(/^The /, ''),
			color: sector.cardColor,
			labelColor: sector.navColor,
			icon: sector.icon
		};
	}).concat({
		id: '__all',
		label: 'All Sectors',
		color: '#ffc425',
		labelColor: '#f05133',
		icon: allSectorsIcon
	});

	const typeOptions = $derived.by(() => {
		const counts = new Map();
		for (const tool of approvedTools) {
			const type = clean(tool.attributes.tool_type);
			if (type) counts.set(type, (counts.get(type) ?? 0) + 1);
		}
		return [...counts.keys()]
			.sort((a, b) => {
				const ai = TYPE_ORDER.indexOf(a);
				const bi = TYPE_ORDER.indexOf(b);
				return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
			})
			.map((label) => ({ label }));
	});

	const hasFilters = $derived(
		!!query.trim() || !!submitted || selectedTopics.length > 0 || !!selectedType
	);

	const filteredTools = $derived.by(() => approvedTools.filter(matchesFilters));

	const visibleTools = $derived.by(() => {
		if (rankedIds === null) return filteredTools;

		const byId = {};
		for (const tool of approvedTools) byId[tool.attributes.globalid] = tool;

		return rankedIds
			.map((id) => byId[id])
			.filter(Boolean)
			.filter(matchesFilters);
	});

	function clean(value) {
		if (value === null || value === undefined) return '';
		const s = String(value).trim();
		if (!s || /^(none|n\/a|null)$/i.test(s)) return '';
		return s;
	}

	function sectorIdsFromTags(tags) {
		const value = clean(tags).toLowerCase();
		const ids = new Set();
		if (value.includes('all')) ids.add('__all');
		if (value.includes('natural')) ids.add('natural-treasures');
		if (value.includes('community')) ids.add('community-prosperity');
		if (value.includes('responsible') || value.includes('growth')) ids.add('responsible-growth');
		if (value.includes('built') || value.includes('transport'))
			ids.add('transportation-infrastructure');
		return [...ids];
	}

	function matchesFilters(tool) {
		const attrs = tool.attributes;
		if (selectedType && clean(attrs.tool_type).toLowerCase() !== selectedType.toLowerCase()) {
			return false;
		}
		if (!selectedTopics.length) return true;
		const ids = sectorIdsFromTags(attrs.sector_tags);
		return selectedTopics.some((id) => ids.includes(id));
	}

	function toggleTopic(id) {
		if (id === '__all') {
			selectedTopics = [];
			return;
		}
		selectedTopics = selectedTopics.includes(id)
			? selectedTopics.filter((topic) => topic !== id)
			: [...selectedTopics, id];
	}

	function toggleType(label) {
		selectedType = selectedType === label ? '' : label;
	}

	function isTopicActive(id) {
		return id === '__all' ? selectedTopics.length === 0 : selectedTopics.includes(id);
	}

	$effect(() => {
		if (query || focused) return;

		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			typed = PROMPTS[0];
			return;
		}

		let promptIndex = 0;
		let charIndex = 0;
		let deleting = false;
		let timer;

		const tick = () => {
			const full = PROMPTS[promptIndex];

			if (deleting) {
				charIndex -= 1;
				typed = full.slice(0, charIndex);
				if (charIndex === 0) {
					deleting = false;
					promptIndex = (promptIndex + 1) % PROMPTS.length;
					timer = setTimeout(tick, 400);
				} else {
					timer = setTimeout(tick, 25);
				}
				return;
			}

			charIndex += 1;
			typed = full.slice(0, charIndex);
			if (charIndex === full.length) {
				deleting = true;
				timer = setTimeout(tick, 1800);
			} else {
				timer = setTimeout(tick, 55);
			}
		};

		tick();
		return () => clearTimeout(timer);
	});

	async function submit() {
		const q = query.trim();
		error = '';
		reasoning = '';
		rankedIds = null;
		outOfContext = false;

		if (!q) {
			submitted = '';
			return;
		}

		submitted = q;
		loading = true;
		try {
			const res = await fetch('/api/search-resources', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ query: q, tools: approvedTools })
			});
			const data = await res.json();
			if (!res.ok) {
				error = data.error || `Request failed (${res.status})`;
			} else if (data.outOfContext) {
				outOfContext = true;
			} else {
				rankedIds = data.ids ?? [];
				reasoning = data.reasoning;
			}
		} catch {
			error = 'Could not reach the search service.';
		} finally {
			loading = false;
		}
	}

	function clearFilters() {
		query = '';
		submitted = '';
		rankedIds = null;
		reasoning = '';
		error = '';
		outOfContext = false;
		selectedTopics = [];
		selectedType = '';
	}
</script>

<div class="hub">
	<section class="top">
		<div class="wrap">
			<div class="headline-row">
				<h1>Resource Library</h1>
				<button class="clear-filters" type="button" onclick={clearFilters} disabled={!hasFilters}
					>Clear filters</button
				>
			</div>
			<p class="lead">What are you working on today?</p>
			<hr />

			<div class="controls">
				<div class="search-col">
					<form
						class="search"
						onsubmit={(e) => {
							e.preventDefault();
							submit();
						}}
					>
						<div class="search-box">
							<input
								type="search"
								aria-label="Search resources"
								bind:value={query}
								onfocus={() => (focused = true)}
								onblur={() => (focused = false)}
							/>
							{#if !query && !focused}
								<span class="typewriter" aria-hidden="true">{typed}<span class="caret"></span></span
								>
							{/if}
						</div>
					</form>

					{#if submitted}
						<div class="search-return">
							{#if loading}
								<ThinkingIndicator />
							{:else if error}
								<p class="search-error">{error}</p>
							{:else if outOfContext}
								<p>
									<span class="return-label">Search return:</span>
									Query out of Context. Try a query about regional planning or the resources in this library.
								</p>
							{:else if reasoning}
								<p><span class="return-label">Search return:</span> {reasoning}</p>
							{/if}
						</div>
					{/if}
				</div>

				<div class="filters">
					<div class="filter-col">
						<p class="filter-title">Filter resources by topic</p>
						<div class="filter-list">
							{#each topicOptions as topic (topic.id)}
								<button
									class="topic-item"
									class:active={isTopicActive(topic.id)}
									type="button"
									aria-pressed={isTopicActive(topic.id)}
									onclick={() => toggleTopic(topic.id)}
									style="--topic-color: {topic.color}; --topic-label: {topic.labelColor}"
								>
									<span class="topic-icon"><img src={topic.icon} alt="" /></span>
									<span class="topic-label">{topic.label}</span>
								</button>
							{/each}
						</div>
					</div>

					<div class="filter-col">
						<p class="filter-title">Filter by Resource Type</p>
						<div class="filter-list">
							{#each typeOptions as type (type.label)}
								<button
									class="type-item"
									class:active={selectedType === type.label}
									type="button"
									aria-pressed={selectedType === type.label}
									onclick={() => toggleType(type.label)}
								>
									<span class="radio-dot"></span>
									<span class="type-label">{type.label}</span>
								</button>
							{/each}
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>

	<section class="cards">
		<div class="grid">
			{#each visibleTools as tool (tool.attributes.globalid)}
				<ResourceCard {tool} />
			{/each}
		</div>

		{#if visibleTools.length === 0}
			<p class="empty">No resources match these filters.</p>
		{/if}
	</section>

	<section class="tagline">
		<div class="tagline-wrap">
			<h2>more info about resource library</h2>
			<p>
				Provide links back to other parts of resource hub here as well as link to data only page
				where users can filter, search for, and download data
			</p>
		</div>
	</section>

	<footer class="footer">
		<div class="footer-logo"><ThriveLogoColorWhite variant="footer" /></div>
	</footer>
</div>

<style>
	.hub {
		min-height: 100vh;
		padding-top: 0.9375rem;
		background: #ecece8;
		color: #000;
	}

	.wrap {
		width: min(94.5rem, calc(100% - 5.5rem));
		margin: 0 auto;
	}

	.tagline-wrap {
		width: min(71.5rem, calc(100% - 4rem));
		margin: 0 auto;
	}

	.headline-row {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 2rem;
	}

	.headline-row h1 {
		margin: 0;
		font-size: clamp(3rem, 4vw, 4rem);
		font-weight: 700;
		line-height: 1.05;
		color: #625181;
	}

	.clear-filters {
		flex-shrink: 0;
		width: 11rem;
		height: 3.5rem;
		padding: 0 1rem;
		font-family: inherit;
		font-size: 1.125rem;
		font-weight: 700;
		color: #848283;
		background: #fff;
		border: none;
		border-radius: 1rem;
		cursor: pointer;
		transition: color var(--anim-duration) var(--anim-ease);
	}

	.clear-filters:not(:disabled) {
		color: #000;
	}

	.clear-filters:disabled {
		cursor: default;
	}

	.clear-filters:not(:disabled):hover {
		box-shadow: 0 0 0 2px #000;
	}

	.lead {
		margin: 1rem 0 0;
		font-size: clamp(1.75rem, 2.2vw, 2.25rem);
		font-weight: 700;
		line-height: 1.1;
		color: #625181;
	}

	.top hr {
		margin: 2.375rem 0 0;
		border: none;
		border-top: 1px solid #c1c1c1;
	}

	.controls {
		display: grid;
		grid-template-columns: minmax(0, 696.5fr) minmax(0, 746.5fr);
		gap: 4.3125rem;
		margin-top: 2.6875rem;
		align-items: start;
	}

	.search-col {
		min-width: 0;
	}

	.search-box {
		position: relative;
		font-size: 2rem;
	}

	.search-box input {
		width: 100%;
		height: 3.375rem;
		padding: 0.5rem 1.25rem;
		font-family: inherit;
		font-size: 2rem;
		font-weight: 700;
		line-height: 1.1;
		color: #000;
		background: #fff;
		border: none;
		border-radius: 1.5625rem;
		outline: none;
	}

	.search-box input:focus {
		box-shadow: 0 0 0 2px #000;
	}

	.typewriter {
		position: absolute;
		top: 50%;
		left: 1.25rem;
		transform: translateY(-50%);
		overflow: hidden;
		max-width: calc(100% - 2.5rem);
		font-size: 1.5rem;
		font-weight: 600;
		line-height: 1.1;
		color: #848283;
		white-space: nowrap;
		text-overflow: ellipsis;
		pointer-events: none;
	}

	.caret {
		display: inline-block;
		width: 0.125rem;
		height: 1em;
		margin-left: 0.125rem;
		background: currentColor;
		vertical-align: -0.12em;
		animation: blink 1s steps(1) infinite;
	}

	@keyframes blink {
		50% {
			opacity: 0;
		}
	}

	.search-return {
		margin-top: 1.625rem;
		font-size: 1.25rem;
		line-height: 1.75rem;
	}

	.search-return p {
		margin: 0;
	}

	.return-label {
		font-weight: 600;
	}

	.search-error {
		padding: 0.75rem 1.125rem;
		background: #ffeae6;
		border-radius: 0.75rem;
		color: #f05133;
		font-weight: 600;
	}

	.filters {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: 1rem;
		min-width: 0;
	}

	.filter-col {
		min-width: 0;
	}

	.filter-title {
		margin: 0 0 0.5rem;
		font-size: 1.25rem;
		font-weight: 700;
		line-height: 1.45;
	}

	.filter-list {
		display: flex;
		flex-direction: column;
	}

	.topic-item,
	.type-item {
		display: flex;
		align-items: center;
		gap: 1rem;
		width: 100%;
		padding: 0.25rem 0;
		font-family: inherit;
		text-align: left;
		background: none;
		border: none;
		border-bottom: 0.5px solid #c1c1c1;
		cursor: pointer;
	}

	.topic-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2rem;
		height: 2rem;
		flex-shrink: 0;
		background: var(--topic-color);
		border: 1px solid #000;
		border-radius: 999px;
	}

	.topic-icon img {
		width: 1.375rem;
		height: 1.375rem;
		object-fit: contain;
	}

	.topic-label,
	.type-label {
		font-size: 1rem;
		font-weight: 700;
		line-height: 1.4;
		color: #000;
	}

	.topic-item.active .topic-label {
		color: var(--topic-label);
	}

	.topic-item.active .topic-icon {
		box-shadow: 0 0 0 2px #000;
	}

	.topic-item:hover .topic-icon,
	.type-item:hover .radio-dot {
		filter: brightness(0.92);
	}

	.radio-dot {
		position: relative;
		width: 1.5rem;
		height: 1.5rem;
		flex-shrink: 0;
		background: #fff;
		border: 1px solid #000;
		border-radius: 999px;
	}

	.type-item .radio-dot::after {
		position: absolute;
		inset: 20.83%;
		content: '';
		background: #a5a5a5;
		border-radius: 999px;
		opacity: 0;
	}

	.type-item.active .radio-dot::after {
		opacity: 1;
	}

	.cards {
		margin-top: 5rem;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		column-gap: 1.5rem;
		row-gap: 2rem;
		width: min(94.5rem, calc(100% - 5.5rem));
		margin: 0 auto;
	}

	.empty {
		width: min(94.5rem, calc(100% - 5.5rem));
		margin: 0 auto;
		font-size: 1.25rem;
	}

	.tagline {
		padding: 4rem 0 6rem;
	}

	.tagline-wrap {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 1.5rem;
		text-align: right;
	}

	.tagline h2 {
		margin: 0;
		font-size: clamp(2rem, 3vw, 3rem);
		font-weight: 700;
		line-height: 1.05;
	}

	.tagline p {
		max-width: 53.625rem;
		margin: 0;
		font-size: 1.25rem;
		line-height: 1.75rem;
	}

	.footer {
		display: flex;
		align-items: center;
		min-height: 9.3125rem;
		padding: 1.25rem 2.9375rem;
		background: #656364;
	}

	.footer-logo :global(.logo.footer) {
		width: 16.8125rem;
	}

	@media (max-width: 1200px) {
		.controls {
			grid-template-columns: 1fr;
			gap: 2.5rem;
		}

		.filters {
			max-width: 46rem;
		}

		.grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	@media (max-width: 900px) {
		.hub {
			padding-top: 0.75rem;
		}

		.headline-row {
			align-items: flex-start;
			flex-direction: column;
			gap: 1rem;
		}

		.clear-filters {
			align-self: flex-end;
		}

		.controls {
			margin-top: 2rem;
		}

		.grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.footer {
			padding: 1.25rem;
		}

		.footer-logo :global(.logo.footer) {
			width: 12rem;
		}
	}

	@media (max-width: 600px) {
		.filters {
			grid-template-columns: 1fr;
			gap: 1.5rem;
		}

		.grid {
			grid-template-columns: 1fr;
		}

		.tagline-wrap {
			align-items: flex-start;
			text-align: left;
		}
	}
</style>
