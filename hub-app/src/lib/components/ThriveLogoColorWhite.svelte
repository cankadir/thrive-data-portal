<script>
	import header1 from '$lib/assets/landing/logo/header-1.svg';
	import header2 from '$lib/assets/landing/logo/header-2.svg';
	import header3 from '$lib/assets/landing/logo/header-3.svg';
	import header4 from '$lib/assets/landing/logo/header-4.svg';
	import hero1 from '$lib/assets/landing/logo/hero-1.svg';
	import hero2 from '$lib/assets/landing/logo/hero-2.svg';
	import hero3 from '$lib/assets/landing/logo/hero-3.svg';
	import hero4 from '$lib/assets/landing/logo/hero-4.svg';
	import footer1 from '$lib/assets/landing/logo/footer-1.svg';
	import footer2 from '$lib/assets/landing/logo/footer-2.svg';
	import footer3 from '$lib/assets/landing/logo/footer-3.svg';
	import footer4 from '$lib/assets/landing/logo/footer-4.svg';

	let { variant = 'header', class: className = '' } = $props();

	const header = [header1, header2, header3, header4];
	const hero = [hero1, hero2, hero3, hero4];
	const footer = [footer1, footer2, footer3, footer4];
	const groups = $derived(variant === 'hero' ? hero : variant === 'footer' ? footer : header);
</script>

<span class="logo {variant} {className}" role="img" aria-label="Thrive Regional Partnership">
	{#each groups as src, index (src)}
		<span class="part part-{index + 1}"><img {src} alt="" /></span>
	{/each}
</span>

<style>
	.logo {
		position: relative;
		display: block;
		flex-shrink: 0;
	}

	.logo.header {
		width: 8.9375rem;
		aspect-ratio: 143 / 41;
	}

	.logo.hero {
		width: 32.4375rem;
		aspect-ratio: 519 / 185;
	}

	.logo.footer {
		width: 21.8125rem;
		aspect-ratio: 349 / 101;
	}

	.part {
		position: absolute;
	}

	.part img {
		display: block;
		width: 100%;
		height: 100%;
		max-width: none;
	}

	.header .part-1 {
		inset: 18.48% 69.19% 0 0;
	}

	.header .part-2 {
		inset: 51.61% 69.25% 27.67% 4.5%;
	}

	.header .part-3 {
		inset: 0 75.09% 10.32% 5.15%;
	}

	.header .part-4 {
		inset: 15.79% 0 17.87% 13.97%;
	}

	.hero .part-1 {
		inset: 26.13% 68.72% 8.66% 0.64%;
	}

	.hero .part-2 {
		inset: 52.64% 68.78% 30.79% 5.12%;
	}

	.hero .part-3 {
		inset: 11.35% 74.58% 16.91% 5.77%;
	}

	.hero .part-4 {
		inset: 23.98% -0.09% 22.95% 14.54%;
	}

	.footer .part-1 {
		inset: 18.43% 69.19% 0 0;
	}

	.footer .part-2 {
		inset: 51.56% 69.24% 27.72% 4.51%;
	}

	.footer .part-3 {
		inset: 0 75.08% 10.31% 5.15%;
	}

	.footer .part-4 {
		inset: 15.74% 0 17.8% 13.98%;
	}
</style>
