<script>
	let { children, panelWidth = '31.75rem' } = $props();
</script>

<div class="map-page" style="--panel-width: {panelWidth}">
	{@render children()}
</div>

<style>
	.map-page {
		height: calc(100vh - 3.75rem);
		display: flex;
	}
</style>
