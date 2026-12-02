<script>
	import { enhance } from '$app/forms';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>Passcode · Thrive Data Portal</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="unlock">
	<h1>Data entry forms</h1>
	<p class="intro">Enter the passcode to continue.</p>

	<form method="POST" use:enhance>
		<input type="hidden" name="next" value={data.next} />

		<label>
			Passcode
			<!-- svelte-ignore a11y_autofocus -->
			<input
				type="password"
				name="pin"
				inputmode="numeric"
				autocomplete="current-password"
				maxlength="12"
				required
				autofocus
			/>
		</label>

		{#if form?.error}
			<p class="error">{form.error}</p>
		{/if}

		<button type="submit">Unlock</button>
	</form>
</main>

<style>
	.unlock {
		max-width: 22rem;
		margin: 0 auto;
		padding: 5rem 1.5rem;
	}

	h1 {
		margin: 0 0 0.5rem;
		font-size: 2rem;
	}

	.intro {
		margin: 0 0 2rem;
		color: #656364;
	}

	form {
		display: grid;
		gap: 1rem;
	}

	label {
		display: grid;
		gap: 0.5rem;
		font-weight: 600;
	}

	input {
		width: 100%;
		padding: 0.75rem;
		border: 1px solid #d6d6ce;
		border-radius: 0.5rem;
		font: inherit;
		font-size: 1.25rem;
	}

	input:focus {
		outline: 2px solid #3064b2;
		outline-offset: 1px;
	}

	.error {
		margin: 0;
		color: #d9542b;
		font-weight: 600;
	}

	button {
		width: 100%;
		padding: 0.7rem 1.2rem;
		border: 0;
		border-radius: 0.5rem;
		background: #3064b2;
		color: #fff;
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}
</style>
