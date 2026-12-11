<script>
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import logoGrey from '$lib/assets/logo-grey.svg';
	import headerDivider from '$lib/assets/landing/header-divider.svg';
	import ThriveLogoColorWhite from '$lib/components/ThriveLogoColorWhite.svelte';
	import { maps } from '$lib/store';
	import { sectorById } from '$lib/sectors';

	const isLanding = $derived(page.route.id === '/');
	const isMapPage = $derived(page.route.id === '/maps/[id]');
	// Pages whose sidebar is the shared panel: the logo column must match its width.
	const usesPanelLayout = $derived(isMapPage || page.route.id === '/regional-activity');
	const sectorId = $derived(isMapPage ? page.params.id : null);

	const sectorOrder = [
		'responsible-growth',
		'built-environment',
		'community-culture',
		'natural-environment'
	];

	const sectors = sectorOrder.map((id) => ({ ...sectorById[id], title: maps[id].title }));

	const defaultSectorId = sectors[0].id;
	const activeSector = $derived(sectors.find((sector) => sector.id === sectorId) ?? null);
	const sectorColor = $derived(activeSector?.color ?? 'transparent');
	const toggleLabel = $derived(activeSector?.title ?? 'Sector Maps');
</script>

<nav class="nav" class:landing={isLanding}>
	<div class="nav-logo" class:on-map={usesPanelLayout} class:landing-logo={isLanding}>
		<a href={resolve('/')} target="_blank" rel="noopener noreferrer" class="logo-link">
			{#if isLanding}
				<ThriveLogoColorWhite variant="header" />
			{:else}
				<img class="logo" src={logoGrey} alt="Thrive" />
			{/if}
		</a>

		<span class="logo-divider"><img src={headerDivider} alt="" /></span>
		<span class="resource-hub">
			<span class="resource-hub-title">The Resource Hub [beta]</span>
			<span class="resource-hub-tagline">Better community decisions start with better data.</span>
		</span>
	</div>

	<div class="nav-menu">
		<div class="nav-items">
			<div class="nav-item nav-sector">
				<a
					class="sector-toggle"
					href={resolve('/maps/[id]', { id: sectorId ?? defaultSectorId })}
					style:background-color={isLanding ? 'transparent' : sectorColor}
				>
					{toggleLabel}
				</a>

				<!-- Sector maps -->
				<div class="sector-dropdown">
					{#each sectors as sector (sector.id)}
						<a
							class="dropdown-item"
							href={resolve('/maps/[id]', { id: sector.id })}
							style="background-color: {sector.navColor ?? sector.color}"
						>
							{isLanding ? sector.label.replace(/^The /, '') : sector.title}
						</a>
					{/each}
				</div>
			</div>

			<a
				class="nav-item nav-activity"
				class:active={page.route.id === '/regional-activity'}
				href={resolve('/regional-activity')}>Regional Activity Map</a
			>

			<a
				class="nav-item nav-resources"
				class:active={page.route.id === '/resources'}
				href={resolve('/resources')}>Resource Library</a
			>

			<a
				class="nav-item nav-data"
				class:active={page.route.id === '/data-access'}
				href={resolve('/data-access')}>Data Access</a
			>
		</div>
	</div>
</nav>

<style>
	.nav {
		display: flex;
		align-items: stretch;
		height: 3.75rem;
		background: #ecece8;
		border: none;
		border-bottom: 1px solid #c1c1c1;
	}

	.nav-logo {
		/* The Figma header gives the logo + lockup 706/1600 of the bar (~44%). */
		flex: 0 1 clamp(15.625rem, 44%, 50%);
		min-width: 15.625rem;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0 1.25rem;
	}

	/* On map pages the logo column matches the side panel width.
	   -1px accounts for the nav's own left border, which the panel doesn't have. */
	.nav-logo.on-map {
		flex: 0 0 calc(var(--panel-width, 31.75rem) - 1px);
		width: calc(var(--panel-width, 31.75rem) - 1px);
	}

	.logo-link {
		display: flex;
		flex-shrink: 0;
		align-items: center;
	}

	.logo-link > img.logo {
		width: 8.9375rem;
		height: auto;
	}

	.nav-menu {
		flex: 1 1 0;
		display: flex;
		align-items: stretch;
		justify-content: space-between;
		min-width: 0;
	}

	.nav-items {
		flex: 1 1 0;
		display: flex;
		align-items: stretch;
		height: 100%;
		min-width: 0;
		padding: 0 0.5rem;
		gap: 1rem;
		/* Inherited by every nav link + dropdown item. */
		line-height: 1.5rem;
	}

	/* Shared by every nav link + dropdown item — only the colours differ. */
	.nav-item,
	.sector-toggle,
	.dropdown-item {
		display: flex;
		align-items: center;
		justify-content: center;
		text-decoration: none;
		font-family: 'Montserrat', sans-serif;
		font-weight: 500;
		font-size: 1.125rem;
		color: #000;
		text-align: center;
	}

	.nav-item {
		flex: 0 1 auto;
		min-width: 0;
		padding: 0 0.75rem;
		white-space: nowrap;
		transition: background 0.15s;
	}

	.nav-activity {
		flex: 0 0 15rem;
		width: 15rem;
	}

	.nav-sector {
		flex: 0 0 14rem;
		width: 14rem;
	}

	/* Per-item colours. */
	.nav-activity {
		--nav-hover: #ffd051;
		--nav-active: #ffc425;
	}

	.nav-resources {
		--nav-hover: #f69785;
		--nav-active: #f3745c;
	}

	.nav-data {
		--nav-hover: #81749a;
		--nav-active: #a197b3;
	}

	.nav-item:not(.nav-sector):hover {
		background: var(--nav-hover);
	}

	.nav-item.active {
		background: var(--nav-active);
		font-weight: 700;
	}

	.nav-sector {
		position: relative;
		flex-direction: column;
		align-items: stretch;
		padding: 0;
	}

	.sector-toggle {
		flex: 1;
		padding: 1px 0.5rem;
		white-space: normal;
		overflow-wrap: break-word;
		transition: filter 0.15s;
	}

	.nav-sector:hover .sector-toggle {
		filter: brightness(0.96);
	}

	/* The design replaces the selector with the list, anchored at its top,
	   so the panel is narrower than the nav slot and overlays the toggle. */
	.sector-dropdown {
		position: absolute;
		top: 0;
		left: 0;
		width: 14rem;
		z-index: 50;
		display: none;
		flex-direction: column;
	}

	.nav-sector:hover .sector-dropdown,
	.nav-sector:focus-within .sector-dropdown {
		display: flex;
	}

	.dropdown-item {
		min-height: 3.75rem;
		border: none;
		font-weight: 700;
		white-space: normal;
		overflow-wrap: break-word;
		padding: 0.375rem 0.5rem;
		transition: filter 0.15s;
	}

	.dropdown-item:hover {
		filter: brightness(1.08);
	}

	/* Landing header: transparent, overlays the hero. */
	.nav.landing {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		z-index: 30;
		height: 3.75rem;
		padding: 0 0.75rem;
		background: transparent;
		border: none;
	}

	.nav-logo.landing-logo {
		flex: 0 0 auto;
		min-width: 0;
		gap: 0.75rem;
		padding: 0 1rem;
	}

	.logo-divider {
		display: flex;
		flex-shrink: 0;
		align-items: center;
	}

	.logo-divider img {
		display: block;
		width: 1px;
		height: 1.875rem;
	}

	.resource-hub {
		display: flex;
		flex-shrink: 0;
		flex-direction: column;
		color: #000;
	}

	/* The map logo column is only as wide as the sidebar panel. */
	.nav-logo.on-map .resource-hub-tagline {
		display: none;
	}

	.resource-hub-title {
		font-size: 1rem;
		font-weight: 700;
		line-height: 1.25rem;
		white-space: nowrap;
	}

	.resource-hub-tagline {
		font-size: 1rem;
		font-weight: 400;
		line-height: 1.25rem;
		white-space: nowrap;
		color: #656364;
	}

	.nav.landing .resource-hub {
		color: #fff;
	}

	.nav.landing .resource-hub-tagline {
		color: rgba(255, 255, 255, 0.72);
	}

	.nav.landing .nav-items {
		justify-content: flex-end;
		gap: 0.5rem;
		padding: 0;
	}

	.nav.landing .nav-item,
	.nav.landing .sector-toggle {
		font-weight: 500;
		color: #fff;
	}

	.nav.landing .nav-item {
		flex: 0 0 auto;
		padding: 0 0.75rem;
	}

	.nav.landing .sector-toggle {
		padding: 0 0.5rem;
	}

	.nav.landing .nav-activity {
		flex: 0 0 16rem;
		width: 16rem;
	}

	.nav.landing .nav-sector {
		flex: 0 0 15.984375rem;
		width: 15.984375rem;
	}

	.nav.landing .nav-item:not(.nav-sector):hover,
	.nav.landing .nav-item.active {
		background: transparent;
		text-decoration: underline;
	}

	.nav.landing .nav-sector:hover .sector-toggle {
		filter: none;
		text-decoration: underline;
	}

	/* Narrow laptops: four links + the tagline stop fitting on one row. Let the
	   logo block size to its content, drop the tagline and free the two fixed
	   link widths so the text can't overflow the bar. */
	@media (max-width: 1100px) {
		.nav-logo,
		.nav-logo.landing-logo {
			flex: 0 1 auto;
		}

		.resource-hub-tagline {
			display: none;
		}

		.nav .nav-item,
		.nav.landing .nav-item {
			font-size: 1rem;
		}

		.nav .nav-activity,
		.nav .nav-sector,
		.nav.landing .nav-activity,
		.nav.landing .nav-sector {
			flex: 0 0 auto;
			width: auto;
		}
	}

	@media (max-width: 900px) {
		.nav,
		.nav.landing {
			height: auto;
			flex-wrap: wrap;
			padding: 0.5rem;
		}

		.nav-logo,
		.nav-logo.on-map {
			flex: 1 1 100%;
			width: auto;
			min-width: 0;
			padding: 0 0.5rem;
			gap: 0.5rem;
		}

		.resource-hub-tagline {
			display: none;
		}

		.nav .nav-menu {
			flex: 1 1 100%;
		}

		.nav .nav-items {
			justify-content: space-between;
			gap: 0;
			padding: 0;
		}

		.nav .nav-item,
		.nav .nav-activity,
		.nav .nav-sector {
			flex: 0 0 auto;
			width: auto;
		}

		.nav .nav-item {
			padding: 0.5rem 0.375rem;
			font-size: 0.9375rem;
		}
	}

	/* Shrink the nav labels earlier than the root font-size step. */
	@media (max-width: 960px) {
		.nav-item,
		.sector-toggle,
		.dropdown-item {
			font-size: 1rem;
		}
	}

	/* Phones: four links never fit one row, so let them wrap under the logo.
	   The `.nav.landing` variants need matching selectors or their fixed widths
	   (16rem activity, 15.98rem sector) win on specificity. */
	@media (max-width: 620px) {
		.nav .nav-items,
		.nav.landing .nav-items {
			flex-wrap: wrap;
			justify-content: center;
			row-gap: 0.25rem;
			column-gap: 0.25rem;
		}

		.nav .nav-item,
		.nav.landing .nav-item {
			flex: 0 0 calc(50% - 0.25rem);
			width: auto;
			padding: 0.25rem 0.25rem;
			font-size: 0.875rem;
		}

		.nav .nav-activity,
		.nav .nav-sector,
		.nav.landing .nav-activity,
		.nav.landing .nav-sector {
			flex: 0 0 calc(50% - 0.25rem);
			width: auto;
		}

		.nav .sector-toggle,
		.nav.landing .sector-toggle {
			padding: 0.25rem 0.5rem;
			font-size: 0.875rem;
		}
	}
</style>
