<script>
	import { resolve } from '$app/paths';
	import { sectors } from '$lib/sectors';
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

	const lorem =
		'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.';

	const faq = [
		{ question: 'About the information in this tool.', icon: faqAbout, answer: lorem },
		{ question: "What's in the Tool?", icon: faqWhatsInTool, answer: lorem },
		{ question: "What's Next?", icon: faqWhatsNext, answer: lorem },
		{ question: 'Have a Project for the Regional Activity Map?', icon: faqProject, answer: lorem },
		{ question: 'Contact Us', icon: faqContact, answer: lorem }
	];
</script>

<main class="landing">
	<section class="hero" style="background-image: url({heroBanner})">
		<div class="hero-inner">
			<div class="hero-logo"><ThriveLogoColorWhite variant="hero" /></div>
			<div class="hero-headline">
				<p class="beta-pill">Beta</p>
				<h1>Regional Resource Hub</h1>
				<p class="hero-sub">
					An interactive data and mapping tool for communities in the tri-state, greater Chattanooga
					region.
				</p>
			</div>
		</div>
	</section>

	<section class="notice">
		<div class="main-wrap">
			<p class="publication">
				<strong>The Regional Resource Hub is currently in beta testing.</strong>
				Over the coming months, the Thrive team will continue to build and improve functionality, user
				experience, and data relevance for a full launch in Summer 2027. Please contact us to schedule
				a demonstration. As you explore the resource, your feedback is appreciated. To suggest improvements
				or ideas, please contact <a href="mailto:info@thriveregion.org">info@thriveregion.org</a>.
			</p>

			<div class="directory">
				<div class="entry">
					<div class="entry-purpose">
						<p class="entry-num">01</p>
						<p class="entry-title">Sector Profile Maps</p>
						<p class="entry-copy">Understand the state of the region across 4 sectors</p>
					</div>
					<div class="entry-actions">
						{#each sectors as sector (sector.id)}
							<a
								class="pill"
								href={resolve('/maps/[id]', { id: sector.id })}
								style="--pill: {sector.color}; --pill-hover: {sector.hover}"
							>
								<span class="pill-main">
									<img class="pill-icon" src={sector.icon} alt="" />
									<span class="pill-label">{sector.label}</span>
								</span>
								<span class="pill-go"><img src={arrowDownRight} alt="" /></span>
							</a>
						{/each}
					</div>
				</div>

				<div class="entry">
					<div class="entry-purpose">
						<p class="entry-num">02</p>
						<p class="entry-copy">See the work that's happening across the region</p>
					</div>
					<div class="entry-actions">
						<a class="pill pill-plain" href={resolve('/regional-activity')}>
							<span class="pill-label">Regional Activity Map</span>
							<span class="pill-go"><img src={arrowDownRight} alt="" /></span>
						</a>
						<p class="participate">
							Participate: add your projects to the map:
							<span class="participate-link">www.link.com</span>
						</p>
					</div>
				</div>

				<div class="entry">
					<div class="entry-purpose">
						<p class="entry-num">03</p>
						<p class="entry-copy">Go deep into data and more analysis</p>
					</div>
					<div class="entry-actions">
						<a class="pill pill-plain pill-library" href={resolve('/resources')}>
							<span class="pill-label">Resource library</span>
							<span class="pill-go"><img src={arrowDownRight} alt="" /></span>
						</a>
						<p class="entry-copy entry-copy-last">
							Find interactive maps and apps, tools, storymaps and more that provide deep dives into
							the topics data and analysis
						</p>
					</div>
				</div>
			</div>

			<p class="start-here">
				<a href={resolve('/maps/natural-environment')}>Start here</a> or jump in wherever you want
			</p>
		</div>
	</section>

	<section class="about">
		<div class="main-wrap">
			<div class="about-grid">
				<h2>About the<br />Resource Hub Beta Launch,<br />October, 2026</h2>
				<div class="about-copy">
					<p>
						It takes informed people from all corners of a community and a region to build a shared
						future. The Resource Hub, powered by Thrive, is a data portal that provides
						decision-makers a single, trusted source for relevant information, such as population
						trends, land use patterns, transportation assets, and more.
					</p>
					<p>
						This regional data portal builds local capacity by pulling scattered information into
						one place and providing tools such as maps, visualizations, and research for community
						leaders, policymakers, and organizations to access and interpret.
					</p>
					<p>
						The Resource Hub reflects Thrive's core value to be "knowledge-driven" and the
						organization's commitment to placing high-quality, relevant, actionable knowledge
						directly into the hands of local communities of every size to pursue strategies for a
						strong, resilient, and connected future.
					</p>
				</div>
			</div>

			<div class="faq">
				{#each faq as item (item.question)}
					<details class="faq-item">
						<summary>
							<img class="faq-icon" src={item.icon} alt="" />
							<span class="faq-question">{item.question}</span>
							<img class="faq-open" src={accordionOpen} alt="" />
							<img class="faq-close" src={accordionClose} alt="" />
						</summary>
						<p class="faq-answer">{item.answer}</p>
					</details>
				{/each}
			</div>
		</div>
	</section>

	<section class="how">
		<div class="main-wrap how-grid">
			<div class="how-copy">
				<h2>How Data is Presented in the Resource Hub</h2>
				<ol>
					<li>
						<strong>Within Thrive's core 16 county boundary.</strong>
						County data is represented for the 16 counties of the tri-state, greater Chattanooga region.
						Some maps may also include counties adjacent to the region.
					</li>
					<li>
						<strong>By Watershed.</strong>
						Watershed boundaries are used to define areas of environmental and ecological concern. These
						are the core watershed areas of the Thrive region.
					</li>
					<li>
						<strong>In Sidebar Navigation.</strong>
						Use the sidebar to read more about topics of interest and turn data layers on and off.
					</li>
				</ol>
			</div>
			<div class="how-map">
				<img src={aboutMap} alt="Map of the Thrive region" />
			</div>
		</div>
	</section>

	<section class="tagline">
		<div class="wide-wrap">
			<h2>Tag line</h2>
			<p>
				Find the data you need. A curated selection of datasets is available to download in multiple
				formats for use in projects. Download at this page with an easy to use interface that allows
				you to search and customize your downloads.
			</p>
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
		width: min(75rem, calc(100% - 4rem));
		margin: 0 auto;
	}

	/* Hero */
	.hero {
		/* The header is an absolute overlay, so the hero owns the first screen. */
		height: 100vh;
		height: 100svh;
		padding: 12rem 0 4rem;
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
	}

	.hero-logo :global(.logo.hero) {
		width: 25rem;
	}

	.hero-headline {
		margin-top: 8rem;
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

	/* Beta notice + directory */
	.notice {
		padding: 7.6875rem 0 0;
	}

	.publication {
		margin: 0;
		font-size: 1.125rem;
		line-height: 1.75rem;
	}

	.publication strong {
		font-weight: 700;
	}

	.publication a {
		color: inherit;
	}

	.directory {
		display: flex;
		flex-direction: column;
		gap: 3.8125rem;
		margin-top: 4.0625rem;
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
		margin: 0 0 1.5rem;
		font-size: 1.25rem;
		font-weight: 700;
		line-height: 1.375rem;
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
		padding: 0.75rem 1rem;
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
		margin: 0;
		font-size: 1.25rem;
		font-weight: 500;
		line-height: 1.9375rem;
	}

	.participate-link {
		text-decoration: underline;
		text-underline-position: from-font;
	}

	.entry-copy-last {
		font-size: 1.25rem;
		line-height: 1.625rem;
	}

	.start-here {
		margin: 3.8125rem 0 0;
		font-size: 1.5rem;
		font-weight: 700;
		line-height: 1.5625rem;
	}

	.start-here a {
		color: inherit;
		text-decoration: underline;
	}

	/* About + FAQ */
	.about {
		padding: 13.125rem 0 0;
	}

	.about-grid {
		display: grid;
		grid-template-columns: 37.22% minmax(0, 1fr);
		gap: 2rem;
		align-items: start;
	}

	.about h2 {
		margin: 0;
		font-size: 3rem;
		font-weight: 700;
		line-height: 3.375rem;
		color: #625181;
	}

	.about-copy p {
		margin: 0 0 0.75rem;
		font-size: 1rem;
		line-height: 1.5;
	}

	.about-copy p:last-child {
		margin-bottom: 0;
	}

	.faq {
		margin-top: 4rem;
	}

	.faq-item {
		border-top: 1px solid #000;
	}

	.faq-item:last-child {
		border-bottom: 1px solid #000;
	}

	.faq-item summary {
		display: flex;
		align-items: flex-start;
		gap: 0.75rem;
		padding: 0.875rem 0.25rem;
		cursor: pointer;
		list-style: none;
	}

	.faq-item summary::-webkit-details-marker {
		display: none;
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

	.faq-close,
	.faq-item[open] .faq-open {
		display: none;
	}

	.faq-item[open] .faq-close {
		display: block;
	}

	.faq-answer {
		margin: 0;
		padding: 0 2rem 1rem 3.125rem;
		font-size: 1rem;
		line-height: 1.35;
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

	.how h2 {
		margin: 0 0 0.75rem;
		font-size: 3rem;
		font-weight: 700;
		line-height: 3.375rem;
		color: #625181;
	}

	.how ol {
		margin: 0;
		padding-left: 1.2em;
		font-size: 1rem;
		line-height: 1.5;
	}

	.how li {
		margin-bottom: 0.75rem;
	}

	.how li:last-child {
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
		margin-top: 11.25rem;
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

	.tagline p {
		max-width: 51.9375rem;
		margin: 0;
		font-size: 1.125rem;
		line-height: 1.75rem;
	}

	.tagline hr {
		margin: 10.5625rem 0 0;
		border: none;
		border-top: 1px solid #fff;
	}

	.footer-logo {
		margin-top: 2rem;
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

		.start-here {
			margin-top: 2rem;
		}

		.about h2,
		.how h2 {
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
