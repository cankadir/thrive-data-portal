<script>
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { slide } from 'svelte/transition';
	import { SvelteSet } from 'svelte/reactivity';
	import { sectors, sectorById } from '$lib/sectors';
	import ThriveLogoColorWhite from '$lib/components/ThriveLogoColorWhite.svelte';
	import heroBanner from '$lib/assets/landing/hero-banner.webp';
	import aboutMap from '$lib/assets/landing/about-map.jpg';
	import arrowDownRight from '$lib/assets/landing/icons/arrow-down-right.svg';
	import accordionOpen from '$lib/assets/landing/icons/accordion-open.svg';
	import accordionClose from '$lib/assets/landing/icons/accordion-close.svg';
	import faqAbout from '$lib/assets/landing/icons/faq-about.svg';
	import faqWhatsInTool from '$lib/assets/landing/icons/faq-whats-in-tool.svg';
	import faqWhatsNext from '$lib/assets/landing/icons/faq-whats-next.svg';
	import faqProject from '$lib/assets/landing/icons/faq-project.svg';
	import faqContact from '$lib/assets/landing/icons/faq-contact.svg';

	const content = $derived(page.data.landing);
	const faqIcons = [faqAbout, faqWhatsInTool, faqWhatsNext, faqProject, faqContact];
	const openFaq = new SvelteSet();

	function toggleFaq(index) {
		if (openFaq.has(index)) openFaq.delete(index);
		else openFaq.add(index);
	}

	function findSector(link) {
		const path = link.href
			.replace(/^https?:\/\/[^/]+/, '')
			.replace(/^\/?maps\//, '')
			.replace(/^\//, '')
			.replace(/\/$/, '');
		if (sectorById[path]) return sectorById[path];
		const label = link.label.replace(/^The /i, '').toLowerCase();
		return sectors.find((s) => s.label.replace(/^The /i, '').toLowerCase() === label) ?? null;
	}

	const step1Links = $derived(
		(content.step1.links ?? []).map((link) => {
			const sector = findSector(link);
			return {
				...link,
				sector,
				href: sector ? resolve('/maps/[id]', { id: sector.id }) : link.href
			};
		})
	);

	const faqItems = $derived(
		(content.about.accordions ?? []).map((item, index) => ({
			...item,
			icon: faqIcons[index] ?? faqIcons[faqIcons.length - 1]
		}))
	);
</script>

<main class="landing">
	<section class="hero" style="background-image: url({heroBanner})">
		<div class="hero-inner">
			<div class="hero-logo"><ThriveLogoColorWhite variant="hero" /></div>
			<div class="hero-headline">
				{#if content.isBeta}
					<p class="beta-pill">Beta</p>
				{/if}
				<h1>{content.heroTitle}</h1>
				<div class="hero-sub">{@html content.heroSubtitleHtml}</div>
			</div>
		</div>
	</section>

	<section class="notice">
		<div class="main-wrap">
			{#if content.isBeta && content.betaNoticeHtml}
				<div class="publication">{@html content.betaNoticeHtml}</div>
			{/if}

			<div class="directory">
				<div class="entry">
					<div class="entry-purpose">
						<p class="entry-num">01</p>
						<div class="entry-title">{@html content.step1.titleHtml}</div>
						{#if content.step1.contentHtml}
							<div class="entry-copy">{@html content.step1.contentHtml}</div>
						{/if}
					</div>
					<div class="entry-actions">
						{#each step1Links as link (link.href)}
							<a
								class="pill"
								href={link.href}
								style="--pill: {link.sector?.color ?? '#ffc425'}; --pill-hover: {link.sector
									?.hover ?? '#ffd051'}"
							>
								<span class="pill-main">
									{#if link.sector}
										<img class="pill-icon" src={link.sector.icon} alt="" />
									{/if}
									<span class="pill-label">{link.label}</span>
								</span>
								<span class="pill-go"><img src={arrowDownRight} alt="" /></span>
							</a>
						{/each}
					</div>
				</div>

				<div class="entry">
					<div class="entry-purpose">
						<p class="entry-num">02</p>
						<div class="entry-copy">{@html content.step2.titleHtml}</div>
					</div>
					<div class="entry-actions">
						<a class="pill pill-plain" href={content.step2.href || resolve('/regional-activity')}>
							<span class="pill-label">Regional Activity Map</span>
							<span class="pill-go"><img src={arrowDownRight} alt="" /></span>
						</a>
						{#if content.step2.contentHtml}
							<div class="participate">{@html content.step2.contentHtml}</div>
						{/if}
					</div>
				</div>

				<div class="entry">
					<div class="entry-purpose">
						<p class="entry-num">03</p>
						<div class="entry-copy">{@html content.step3.titleHtml}</div>
					</div>
					<div class="entry-actions">
						<a
							class="pill pill-plain pill-library"
							href={content.step3.href || resolve('/resources')}
						>
							<span class="pill-label">Resource library</span>
							<span class="pill-go"><img src={arrowDownRight} alt="" /></span>
						</a>
						{#if content.step3.contentHtml}
							<div class="entry-copy entry-copy-last">{@html content.step3.contentHtml}</div>
						{/if}
					</div>
				</div>
			</div>
		</div>
	</section>

	<section class="about">
		<div class="main-wrap">
			<div class="about-grid">
				<h2>{@html content.about.headingHtml}</h2>
				<div class="about-copy">{@html content.about.bodyHtml}</div>
			</div>

			<div class="faq">
				{#each faqItems as item, index (index)}
					<div class="faq-item">
						<button
							class="faq-summary"
							type="button"
							aria-expanded={openFaq.has(index)}
							onclick={() => toggleFaq(index)}
						>
							<img class="faq-icon" src={item.icon} alt="" />
							<span class="faq-question">{item.title}</span>
							<img class="faq-open" src={accordionOpen} alt="" />
							<img class="faq-close" src={accordionClose} alt="" />
						</button>
						{#if openFaq.has(index)}
							<div class="faq-answer" transition:slide={{ duration: 200 }}>{@html item.answer}</div>
						{/if}
					</div>
				{/each}
			</div>
		</div>
	</section>

	<section class="how">
		<div class="main-wrap how-grid">
			<div class="how-copy">{@html content.how.html}</div>
			<div class="how-map">
				<img
					src={content.how.imageUrl || aboutMap}
					alt={content.how.imageAlt || 'Map of the Thrive region'}
				/>
			</div>
		</div>
	</section>

	<section class="tagline">
		<div class="wide-wrap">
			<h2>{@html content.tagline.heading}</h2>
			<div class="tagline-body">{@html content.tagline.body}</div>
			<hr />
			<div class="footer-logo"><ThriveLogoColorWhite variant="footer" /></div>
		</div>
	</section>
</main>

<style>
	.landing {
		background: #ecece8;
		color: #000;
	}

	.main-wrap {
		width: min(62.5rem, calc(100% - 4rem));
		margin: 0 auto;
	}

	.wide-wrap {
		width: min(72.8125rem, calc(100% - 4rem));
		margin: 0 auto;
	}

	/* Hero */
	.hero {
		/* The header is an absolute overlay, so the hero owns the first screen. */
		height: 100vh;
		height: 100svh;
		padding: 14.5rem 0 4rem;
		background-color: #008fa8;
		background-size: cover;
		background-position: center;
	}

	.hero-inner {
		width: min(75rem, calc(100% - 4rem));
		margin: 0 auto;
	}

	.hero-logo {
		display: block;
		margin-top: 5rem;
	}

	.hero-logo :global(.logo.hero) {
		width: min(32.4375rem, 50vh);
	}

	.hero-headline {
		margin-top: 9.875rem;
	}

	.beta-pill {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 3.3125rem;
		margin: 0;
		padding: 0.75rem 1.25rem;
		background: #ffc425;
		border-radius: 1.25rem;
		font-size: 1.5rem;
		font-weight: 700;
		line-height: 1;
		color: #fff;
	}

	.hero h1 {
		margin: 1.4375rem 0 0;
		font-size: clamp(3.5rem, 11vh, 6.75rem);
		font-weight: 600;
		line-height: 1.03;
		letter-spacing: -0.3375rem;
		color: #fff;
	}

	.hero-sub {
		max-width: 51.25rem;
		margin: 1.4375rem 0 0;
		font-size: 1.75rem;
		font-weight: 700;
		line-height: 1.4;
		color: #fff;
	}

	.hero-sub :global(p) {
		margin: 0;
	}

	/* Beta notice + directory */
	.notice {
		padding: 7.6875rem 0 0;
	}

	.publication {
		margin: 0;
		font-size: 1.125rem;
		line-height: 1.75rem;
	}

	.publication :global(p) {
		margin: 0;
	}

	.publication :global(strong) {
		font-weight: 700;
	}

	.publication :global(a) {
		color: inherit;
	}

	.directory {
		display: flex;
		flex-direction: column;
		gap: 3.8125rem;
		margin-top: 4.0625rem;
	}

	.directory:first-child {
		margin-top: 0;
	}

	.entry {
		display: grid;
		grid-template-columns: 23.25rem minmax(0, 1fr);
		gap: 4rem;
		align-items: start;
	}

	.entry-num {
		margin: 0 0 1.5rem;
		font-size: 4.5rem;
		font-weight: 700;
		line-height: 0.95;
		color: #008fa8;
	}

	.entry-title {
		margin: 0;
		font-size: 1.3125rem;
		font-weight: 700;
		line-height: 1.4;
	}

	.entry-title :global(p),
	.entry-copy :global(p) {
		margin: 0;
	}

	.entry-copy {
		margin: 0;
		font-size: 1.3125rem;
		font-weight: 500;
		line-height: 1.4;
	}

	.entry-actions {
		display: flex;
		flex-direction: column;
		gap: 1.125rem;
		min-width: 0;
	}

	.pill {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		min-height: 3.125rem;
		padding: 0.25rem 0.75rem;
		background: var(--pill, #ffc425);
		border-radius: 1rem;
		color: #fff;
		text-decoration: none;
		transition: background-color var(--anim-duration) var(--anim-ease);
	}

	.pill:hover {
		background: var(--pill-hover, #ffd051);
	}

	.pill-main {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
	}

	.pill-icon {
		width: 1.875rem;
		height: 1.875rem;
		flex-shrink: 0;
		object-fit: contain;
	}

	.pill-label {
		font-size: 1.25rem;
		font-weight: 700;
		line-height: 1.375rem;
	}

	.pill-go {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.875rem;
		height: 1.875rem;
		flex-shrink: 0;
	}

	.pill-go img {
		width: 1.25rem;
		height: 1.25rem;
		transform: rotate(-90deg);
		transition: transform var(--anim-duration) var(--anim-ease);
	}

	.pill:hover .pill-go img {
		transform: rotate(0deg);
	}

	.pill-plain {
		--pill: #ffc425;
		--pill-hover: #ffd051;
		padding: 0.5rem 1rem;
	}

	.pill-plain .pill-label {
		font-size: 1.375rem;
		line-height: 2rem;
	}

	.pill-library {
		--pill: #f05133;
		--pill-hover: #f3745c;
	}

	.participate {
		margin: -0.4375rem 0 0;
		font-size: 1.25rem;
		font-weight: 500;
		line-height: 1.9375rem;
	}

	.participate :global(p) {
		margin: 0;
	}

	.participate :global(a) {
		color: inherit;
		text-decoration: underline;
		text-underline-position: from-font;
	}

	.entry-copy-last {
		margin-top: 0.25rem;
		font-size: 1.25rem;
		line-height: 1.625rem;
	}

	.entry:nth-child(2) .entry-num {
		margin-bottom: -0.625rem;
	}

	.entry:nth-child(3) .entry-num {
		margin-bottom: -0.3125rem;
	}

	/* About + FAQ */
	.about {
		padding: 14.625rem 0 0;
	}

	.about-grid {
		display: grid;
		grid-template-columns: 37.22% minmax(0, 1fr);
		column-gap: 3.2rem;
		row-gap: 2rem;
		align-items: start;
	}

	.about h2 {
		margin: 0;
		font-size: 3rem;
		font-weight: 700;
		line-height: 3.375rem;
		color: #625181;
	}

	.about-copy {
		padding: 0.625rem;
	}

	.about-copy :global(p) {
		margin: 0 0 0.75rem;
		font-size: 1rem;
		line-height: 1.5;
	}

	.about-copy :global(p:last-child) {
		margin-bottom: 0;
	}

	.faq {
		margin-top: 1.6875rem;
		padding-top: 4px;
	}

	.faq-item {
		border-top: 1px solid #000;
		margin-bottom: 2.125rem;
	}

	.faq-item:last-child {
		margin-bottom: 0;
	}

	.faq-summary {
		display: flex;
		align-items: flex-start;
		gap: 0.75rem;
		width: 100%;
		padding: 0.8125rem 0.25rem 1.125rem;
		font: inherit;
		color: inherit;
		text-align: left;
		background: none;
		border: none;
		cursor: pointer;
	}

	.faq-icon {
		width: 2rem;
		height: 2rem;
		flex-shrink: 0;
	}

	.faq-question {
		flex: 1;
		font-size: 1.25rem;
		font-weight: 700;
		line-height: 1.75rem;
	}

	.faq-open,
	.faq-close {
		width: 1.25rem;
		height: 1.25rem;
		flex-shrink: 0;
		margin-top: 0.125rem;
	}

	.faq-open {
		width: 1.3125rem;
		height: 1.3125rem;
	}

	.faq-close,
	.faq-summary[aria-expanded='true'] .faq-open {
		display: none;
	}

	.faq-summary[aria-expanded='true'] .faq-close {
		display: block;
	}

	.faq-answer {
		margin: 0;
		padding: 0 2rem 1rem 3.125rem;
		font-size: 1rem;
		line-height: 1.35;
	}

	.faq-answer :global(p) {
		margin: 0 0 0.5rem;
	}

	.faq-answer :global(p:last-child) {
		margin-bottom: 0;
	}

	/* How data is presented */
	.how {
		padding: 13.125rem 0 0;
	}

	.how-grid {
		display: grid;
		grid-template-columns: 22.5rem 37.5625rem;
		justify-content: space-between;
		gap: 2rem;
		align-items: start;
	}

	.how :global(h2),
	.how :global(h3) {
		margin: 0 0 0.75rem;
		font-size: 3rem;
		font-weight: 700;
		line-height: 3.375rem;
		color: #625181;
	}

	.how :global(ol) {
		margin: 0;
		padding-left: 1.2em;
		font-size: 1rem;
		line-height: 1.5;
	}

	.how :global(li) {
		margin-bottom: 0.75rem;
	}

	.how :global(li:last-child) {
		margin-bottom: 0;
	}

	.how-map {
		height: 34.875rem;
		overflow: hidden;
		background: #fff;
		border: 1px solid #000;
		border-radius: 1rem;
	}

	.how-map img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	/* Tagline + footer */
	.tagline {
		margin-top: 11.375rem;
		padding: 10.6875rem 0 4.5rem;
		background: #81749a;
		color: #fff;
	}

	.tagline h2 {
		margin: 0 0 1.25rem;
		font-size: 3.875rem;
		font-weight: 700;
		line-height: 1.08;
		letter-spacing: -0.155rem;
	}

	.tagline-body :global(p) {
		max-width: 51.9375rem;
		margin: 0;
		font-size: 1.125rem;
		line-height: 1.75rem;
	}

	.tagline hr {
		margin: 12.5625rem 0 0;
		border: none;
		border-top: 1px solid #fff;
	}

	.footer-logo {
		margin-top: 1.8125rem;
	}

	@media (max-width: 900px) {
		.hero {
			height: 100vh;
			height: 100svh;
			/* The lockup holds the top, the copy sits in the middle-lower band and
			   the spare height splits above and below it — the same 46/72/28 split
			   the desktop frame has at 1600x1000. */
			padding: 9rem 0 4rem;
			display: flex;
			flex-direction: column;
		}

		.hero-inner {
			display: flex;
			flex-direction: column;
			flex: 1;
			min-height: 0;
		}

		.hero-logo :global(.logo.hero) {
			width: 18rem;
		}

		.hero-headline {
			margin-block: auto;
		}

		.hero h1 {
			font-size: clamp(2.75rem, 9vw, 4.5rem);
			letter-spacing: -0.15rem;
		}

		.hero-sub {
			font-size: 1.25rem;
		}

		.entry,
		.about-grid,
		.how-grid {
			grid-template-columns: 1fr;
			gap: 1.5rem;
		}

		.about,
		.how {
			padding-top: 5rem;
		}

		.about h2,
		.how :global(h2),
		.how :global(h3) {
			font-size: 2.25rem;
			line-height: 1.15;
		}

		.how-map {
			height: 22rem;
		}

		.tagline {
			margin-top: 5rem;
			padding: 5rem 0 3rem;
		}

		.tagline h2 {
			font-size: 2.5rem;
		}

		.tagline hr {
			margin-top: 4rem;
		}
	}

	/* Phones: the nav wraps to two rows, so give the hero logo room below it. */
	@media (max-width: 620px) {
		.hero {
			padding-top: 10.5rem;
		}
	}

	/* Short phones held sideways: the copy shrinks to fixed sizes so the whole
	   block still fits the fixed-height hero. 9rem keeps the logo clear of the
	   two-row nav (91px at these widths). */
	@media (max-width: 620px) and (max-height: 480px) {
		.hero {
			padding-top: 9rem;
		}

		.hero-logo :global(.logo.hero) {
			width: 15rem;
		}

		.hero h1 {
			font-size: 2rem;
		}

		.hero-sub {
			font-size: 1rem;
		}
	}

	/* Short desktop windows: the copy centres in whatever height is left. */
	@media (max-height: 760px) and (min-width: 901px) {
		.hero {
			padding: 6rem 0 2rem;
			display: flex;
			flex-direction: column;
		}

		.hero-inner {
			display: flex;
			flex-direction: column;
			flex: 1;
			min-height: 0;
		}

		.hero-headline {
			margin-block: auto;
		}
	}

	/* Very short landscape screens need less padding still. 5.5rem just clears
	   the single-row nav (~5.1rem once the root font steps down). The headline
	   keeps its auto margins from the rules above, so the copy stays centred. */
	@media (max-height: 560px) and (min-width: 621px) {
		.hero {
			padding: 5.5rem 0 2rem;
		}

		.hero h1,
		.hero-sub {
			margin-top: 1rem;
		}
	}
</style>
