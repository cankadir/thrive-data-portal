<script>
	let { prompts = [], active = true } = $props();
	let typed = $state('');

	$effect(() => {
		if (!active || prompts.length === 0) {
			typed = '';
			return;
		}

		const list = prompts;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			typed = list[0];
			return;
		}

		let promptIndex = 0;
		let charIndex = 0;
		let deleting = false;
		let timer;

		const tick = () => {
			const full = list[promptIndex];

			if (deleting) {
				charIndex -= 1;
				typed = full.slice(0, charIndex);
				if (charIndex === 0) {
					deleting = false;
					promptIndex = (promptIndex + 1) % list.length;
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
</script>

{#if active && prompts.length > 0}
	<span class="typewriter" aria-hidden="true">{typed}<span class="caret"></span></span>
{/if}

<style>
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
</style>
