<script>
	import { page } from '$app/state';
	import ThriveLogoColorWhite from '$lib/components/ThriveLogoColorWhite.svelte';
	import accordionOpen from '$lib/assets/landing/icons/accordion-open.svg';
	import accordionClose from '$lib/assets/landing/icons/accordion-close.svg';
	import datasetIcon from '$lib/assets/icons/sector/dataset.svg';
	import { sectorById } from '$lib/sectors';
	import {
		cleanResourceValue,
		fmtResourceMonth,
		isDataResource,
		sectorIdsFromTags
	} from '$lib/resourceUtils';

	let query = $state('');

	const dataTools = $derived(page.data.approvedTools.filter((tool) => isDataResource(tool)));

	const datasets = $derived.by(() =>
		dataTools.map((tool) => {
			const a = tool.attributes;
			const ids = sectorIdsFromTags(a.sector_tags).filter((id) => id !== '__all');
			const sector = sectorById[ids[0]];
			const meta = [
				{ label: 'Published date', value: fmtResourceMonth(a.tool_creation_date) },
				{ label: 'Last updated', value: fmtResourceMonth(a.EditDate) },
				{
					label: 'Sector',
					value: ids.length
						? ids
								.map((id) => sectorById[id])
								.filter(Boolean)
								.map((s) => s.label.replace(/^The /, ''))
								.join(' + ')
						: ''
				},
				{ label: 'Author/partner', value: cleanResourceValue(a.author) }
			].filter((row) => row.value);

			return {
				id: cleanResourceValue(a.globalid),
				title: cleanResourceValue(a.title),
				summary: cleanResourceValue(a.summary) || cleanResourceValue(a.field_9),
				icon: sector?.icon ?? datasetIcon,
				meta,
				url: cleanResourceValue(a.rest_api_url)
			};
		})
	);

	const matches = $derived.by(() => {
		const q = query.trim().toLowerCase();
		if (!q) return datasets;
		return datasets.filter((dataset) =>
			[dataset.title, dataset.summary, ...dataset.meta.map((row) => row.value)]
				.join(' ')
				.toLowerCase()
				.includes(q)
		);
	});

	const searchReturn = $derived.by(() => {
		if (datasets.length === 0) return 'No datasets are available yet.';
		const q = query.trim();
		if (!q) {
			return `${datasets.length} ${datasets.length === 1 ? 'dataset is' : 'datasets are'} available.`;
		}
		if (matches.length === 0) return `No datasets match "${q}".`;
		return `${matches.length} ${matches.length === 1 ? 'dataset matches' : 'datasets match'} "${q}".`;
	});
</script>

<div class="hub">
	<section class="headline">
		<div class="wrap">
			<h1>Data Access</h1>
			<p class="lead">What are you working on today?</p>

			<div class="search-box">
				<input type="search" aria-label="Search datasets" bind:value={query} placeholder="SEARCH" />
			</div>

			<p class="search-return"><span>Search return:</span> {searchReturn}</p>
		</div>
	</section>

	<section class="datasets">
		<div class="wrap">
			{#if datasets.length === 0}
				<p class="empty">Approved datasets will appear here.</p>
			{:else}
				{#each matches as dataset (dataset.id)}
					<details class="dataset-item">
						<summary>
							<img class="dataset-icon" src={dataset.icon} alt="" />
							<span class="dataset-title">{dataset.title}</span>
							<img class="dataset-open" src={accordionOpen} alt="" />
							<img class="dataset-close" src={accordionClose} alt="" />
						</summary>
						<div class="dataset-body">
							{#if dataset.summary}
								<p>{dataset.summary}</p>
							{/if}
							{#each dataset.meta as row (row.label)}
								<p>{row.label}: {row.value}</p>
							{/each}
							{#if dataset.url}
								<a href={dataset.url} target="_blank" rel="noopener noreferrer">
									a link to the datasets
								</a>
							{/if}
						</div>
					</details>
				{/each}
			{/if}
		</div>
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
		padding-top: 7.625rem;
		background: #ecece8;
		color: #000;
	}

	.wrap {
		width: min(71.5rem, calc(100% - 4rem));
		margin: 0 auto;
	}

	.tagline-wrap {
		width: min(71.5rem, calc(100% - 4rem));
		margin: 0 auto;
	}

	.headline h1 {
		margin: 0;
		font-size: clamp(3.5rem, 6vw, 5rem);
		font-weight: 700;
		line-height: 1.05;
	}

	.lead {
		margin: 1.5rem 0 0;
		font-size: clamp(1.75rem, 2.5vw, 2.25rem);
		font-weight: 700;
		line-height: 1.1;
	}

	.search-box {
		margin-top: 1.625rem;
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

	.search-box input::placeholder {
		color: #000;
		opacity: 1;
	}

	.search-box input:focus {
		box-shadow: 0 0 0 2px #000;
	}

	.search-return {
		margin: 1.625rem 0 0;
		font-size: 1.25rem;
		line-height: 1.75rem;
	}

	.search-return span {
		font-weight: 600;
	}

	.datasets {
		margin-top: 5rem;
	}

	.empty {
		margin: 0;
		font-size: 1.25rem;
	}

	.dataset-item {
		border-top: 0.5px solid #000;
	}

	.dataset-item:last-child {
		border-bottom: 0.5px solid #000;
	}

	.dataset-item summary {
		display: flex;
		align-items: flex-start;
		gap: 0.75rem;
		padding: 0.875rem 0.25rem;
		cursor: pointer;
		list-style: none;
	}

	.dataset-item summary::-webkit-details-marker {
		display: none;
	}

	.dataset-icon {
		width: 2rem;
		height: 2rem;
		flex-shrink: 0;
		object-fit: contain;
	}

	.dataset-title {
		flex: 1;
		font-size: 1.25rem;
		font-weight: 700;
		line-height: 1.75rem;
	}

	.dataset-open,
	.dataset-close {
		width: 1.25rem;
		height: 1.25rem;
		flex-shrink: 0;
		margin-top: 0.25rem;
	}

	.dataset-close,
	.dataset-item[open] .dataset-open {
		display: none;
	}

	.dataset-item[open] .dataset-close {
		display: block;
	}

	.dataset-body {
		padding: 0 2rem 1rem 3.125rem;
		font-size: 1rem;
		line-height: 1.35;
	}

	.dataset-body p {
		margin: 0 0 0.75rem;
	}

	.dataset-body a {
		display: inline-block;
		margin-top: 0.25rem;
		color: inherit;
		font-size: 1rem;
		line-height: 1.75rem;
		text-decoration: underline;
		text-underline-position: from-font;
	}

	.tagline {
		padding: 6rem 0;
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

	@media (max-width: 900px) {
		.hub {
			padding-top: 5rem;
		}

		.search-box input {
			font-size: 1.5rem;
		}

		.tagline-wrap {
			align-items: flex-start;
			text-align: left;
		}

		.footer {
			padding: 1.25rem;
		}

		.footer-logo :global(.logo.footer) {
			width: 12rem;
		}
	}
</style>
