<script>
	import headerLogo from '$lib/assets/landing/logo/header-logo.svg';
	import heroLogo from '$lib/assets/landing/logo/hero-logo.svg';
	import footerLogo from '$lib/assets/landing/logo/footer-logo.svg';

	let { variant = 'header', class: className = '' } = $props();

	const logos = { header: headerLogo, hero: heroLogo, footer: footerLogo };
</script>

<img class="logo {variant} {className}" src={logos[variant]} alt="Thrive Regional Partnership" />

<style>
	.logo {
		display: block;
		flex-shrink: 0;
		height: auto;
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
</style>
