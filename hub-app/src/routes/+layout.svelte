<script>
	import favicon from '$lib/assets/favicon.png';
	import HeaderNav from '$lib/components/HeaderNav.svelte';

	let { children, data } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<HeaderNav isBeta={data.isSiteInBeta} />

{@render children()}

<style>
	:global(*),
	:global(*)::before,
	:global(*)::after {
		box-sizing: border-box;
	}

	:global(:root) {
		/* Side panel width — shared by the map sidebars and the nav logo column. */
		--panel-width: 31.75rem;

		/* Interaction animation timing (edit freely). */
		--anim-duration: 150ms;
		--anim-ease: ease;
	}

	:global(html) {
		/* Root size drives all rem type + spacing. The Figma frames are 1600px
		   wide, so 1600 is the 1:1 design point; below it the root steps down with
		   the viewport. Tune these values to change the ramp. */
		font-size: 16px;
	}

	/* 16px at the 1600 design width, fluid to 14px at 1400. */
	@media (max-width: 1600px) {
		:global(html) {
			font-size: clamp(14px, 1vw, 16px);
		}
	}

	@media (max-width: 1400px) {
		:global(html) {
			font-size: 14px;
		}
	}

	@media (max-width: 1200px) {
		:global(html) {
			font-size: 13px;
		}
	}

	@media (max-width: 900px) {
		:global(html) {
			font-size: 12px;
		}
	}

	/* Phones. */
	@media (max-width: 720px) {
		:global(html) {
			font-size: 11px;
		}
	}

	:global(html),
	:global(body) {
		margin: 0;
		padding: 0;
		font-family: 'Montserrat', sans-serif;
		/* Baseline weight: text stays 400 unless a component specifies otherwise. */
		font-weight: 400;
		-webkit-tap-highlight-color: transparent;
	}

	/* Kill the browser's default blue focus ring. Mouse/touch get nothing;
	   keyboard users still get a neutral ring via :focus-visible. */
	:global(:focus) {
		outline: none;
	}

	:global(:focus-visible) {
		outline: 2px solid #000;
		outline-offset: 2px;
	}

	:global(h1, h2, h3, h4, h5, h6) {
		font-family: 'Montserrat', sans-serif;
		font-weight: 400;
	}
</style>
