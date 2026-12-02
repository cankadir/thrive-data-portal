<script>
	import { arcgisPortalUrl } from '$lib/storeLinks';
	import {
		mapView,
		mapLayers,
		mapLegend,
		mapLoading,
		mapPopup,
		clearMapState,
		syncLayerVisibility
	} from '$lib/mapStore';
	import {
		extractLayers,
		extractLegendLazy,
		watchMapLayerChanges
	} from '$lib/map/extractMapPanelData';
	import { clearSublayerMetadataCache } from '$lib/map/fetchSublayerMetadata';
	import { regionExtent } from '$lib/map/region';
	import { mark, report } from '$lib/timing';
	import Spinner from '$lib/components/Spinner.svelte';
	import MapPopup from '$lib/components/MapPopup.svelte';
	import WebMap from '@arcgis/core/WebMap.js';
	import MapView from '@arcgis/core/views/MapView.js';
	import '@arcgis/core/assets/esri/themes/light/main.css';

	let { mapId, defaultExtent = null, accentColor = '#a9b54d' } = $props();

	/** @param {import('@arcgis/core/views/MapView').default} view */
	async function extractPanel(view) {
		const layers = extractLayers(view).then((result) => {
			mark('panel:layers');
			return result;
		});
		const legend = extractLegendLazy(view).then((result) => {
			mark('panel:legend');
			return result;
		});
		return Promise.all([layers, legend]);
	}

	/**
	 * Visibility-only refresh: patch the store's `visible` flags rather than
	 * re-extracting layers + legend. Re-extraction builds a new LegendViewModel,
	 * which makes the view create a layer view per layer — a freshly created
	 * layer view paints a hidden layer for one frame, so siblings appear to
	 * "flash back to life" whenever an unrelated layer is toggled.
	 */
	async function updateVisibility() {
		syncLayerVisibility();
	}

	/**
	 * A hit-test graphic only carries the fields needed to draw it, so a popup
	 * template that reads other fields (or an Arcade expression) renders as
	 * "The information for this feature could not be displayed." Fetch the clicked
	 * feature again with all of its fields, and fall back to the hit graphic when
	 * the layer cannot be queried (GeoJSON layers, mask layers, …).
	 * @param {any} graphic
	 */
	async function withFullAttributes(graphic) {
		const layer = graphic?.layer;
		const objectIdField = layer?.objectIdField;
		const objectId = objectIdField ? graphic.attributes?.[objectIdField] : undefined;
		if (!objectId || typeof layer.queryFeatures !== 'function') return graphic;

		const { features } = await layer.queryFeatures({
			objectIds: [objectId],
			outFields: ['*'],
			returnGeometry: true
		});
		const feature = features?.[0];
		if (!feature) return graphic;

		feature.popupTemplate = graphic.popupTemplate ?? layer.popupTemplate;
		return feature;
	}

	/** @param {HTMLDivElement} container */
	function attachMap(container) {
		mark('map:attached');
		let view;
		let cancelled = false;
		let layerWatchHandle;
		let popupClickHandle;
		let layerViewHandle;

		/**
		 * Zoom to the `thrive_secondary_boundary` layer when the webmap has it,
		 * otherwise to the provided fallback extent so every sector map opens
		 * at the same view.
		 * @param {import('@arcgis/core/views/MapView').default} view
		 * @param {object | null} fallbackExtent
		 */
		async function zoomToSecondaryBoundary(view, fallbackExtent) {
			await view.when();
			if (cancelled) return;
			mark('map:view-ready');

			const layer = view.map.allLayers.find(
				(l) => l.id === 'thrive_secondary_boundary' || l.title === 'thrive_secondary_boundary'
			);

			let target = fallbackExtent;
			if (layer) {
				try {
					await layer.load();
				} catch {
					/* fall through to the fallback extent */
				}
				if (cancelled) return;
				if (layer.fullExtent) target = layer.fullExtent;
			}

			if (target) view.goTo(target);
		}

		clearMapState();
		mapLoading.set(true);
		loadMap();

		async function loadMap() {
			try {
				const webmap = new WebMap({
					portalItem: { id: mapId, portal: { url: arcgisPortalUrl } }
				});

				view = new MapView({
					container,
					map: webmap,
					extent: regionExtent,
					constraints: {
						geometry: regionExtent,
						minScale: 2500000,
						maxScale: 2000,
						rotationEnabled: false
					}
				});
				// Use our own popup shell, not the built-in Esri popup.
				view.popupEnabled = false;
				mapView.set(view);
				mark('map:view-created');

				layerViewHandle = view.on('layerview-create', () => {
					mark('map:first-layer-view');
					layerViewHandle?.remove?.();
					layerViewHandle = null;
				});

				popupClickHandle = view.on('click', async (event) => {
					try {
						const hit = await view.hitTest(event);
						const result = hit.results.find(
							(r) =>
								r.graphic?.layer &&
								r.graphic.layer.popupEnabled !== false &&
								(r.graphic.popupTemplate ?? r.graphic.layer?.popupTemplate)
						);

						if (!result?.graphic) {
							mapPopup.set(null);
							return;
						}

						const graphic = result.graphic;
						if (!graphic.popupTemplate && graphic.layer?.popupTemplate) {
							graphic.popupTemplate = graphic.layer.popupTemplate;
						}
						const feature = await withFullAttributes(graphic).catch(() => graphic);
						mapPopup.set({ feature, location: event.mapPoint });
						// Pan (not zoom) so the feature — and its popup — lands at the
						// centre of the view.
						view.goTo({ center: event.mapPoint });
					} catch (error) {
						console.error('Popup hit test failed:', error);
					}
				});

				zoomToSecondaryBoundary(view, defaultExtent);

				const [layers, legend] = await extractPanel(view);

				if (cancelled) return;

				mapLayers.set(layers);
				mapLegend.set(legend);

				layerWatchHandle = watchMapLayerChanges(view, () => updateVisibility());
			} catch (error) {
				console.error('Failed to load map:', error);
			} finally {
				if (!cancelled) {
					mapLoading.set(false);
					mark('ui:ready');
					report(2500);
				}
			}
		}

		return () => {
			cancelled = true;
			layerWatchHandle?.remove?.();
			popupClickHandle?.remove?.();
			layerViewHandle?.remove?.();
			mapPopup.set(null);
			view?.destroy();
			clearMapState();
			clearSublayerMetadataCache();
		};
	}
</script>

<div class="map-wrap">
	<div class="map" {@attach attachMap}></div>
	<MapPopup color={accentColor} />
	{#if $mapLoading}
		<Spinner overlay label="Loading map" />
	{/if}
</div>

<style>
	.map-wrap {
		position: relative;
		width: 100%;
		height: 100%;
	}

	.map {
		width: 100%;
		height: 100%;
		min-height: 31.25rem;
	}

	/* The SDK adds the `esri-view` class to the container element itself (our
	   `.map` div) — `container.classList.add("esri-view")` — so this must be a
	   global `.esri-view` rule, not a descendant of `.map`. It paints the focus
	   ring on `.esri-view-surface:focus::after` from `--esri-view-outline`
	   (default `2px solid var(--calcite-color-brand)` = blue). Kill the variables
	   and the pseudo-element. */
	/*Remove ESRI's default selected blue color.*/
	:global(.esri-view) {
		--esri-view-outline-color: none !important;
		--esri-view-outline: none !important;
		--esri-view-outline-offset: 0 !important;
	}

	:global(.esri-view .esri-view-surface:focus::after) {
		outline: none !important;
	}
</style>
