import { normalizeSectorToken } from '$lib/resourceUtils';

/**
 * Registry of data-entry surveys backed by an ArcGIS FeatureServer layer.
 *
 * Each entry becomes a page at /forms/<slug> that lists every feature and links
 * it to its editable Survey123 response. To add a form, append an entry here.
 *
 * Entry shape:
 *   title           Heading shown on the page.
 *   description     Optional short intro.
 *   serviceUrl      FeatureServer root (no trailing slash).
 *   layerId         Layer index within the service.
 *   globalIdField   Field holding the GlobalID used as the Survey123 `globalId` param.
 *   objectIdField   OID field, used for stable pagination ordering.
 *   labelField      Main field shown as the (clickable) record label.
 *   columns         Fields shown as columns. Each entry is either a field name
 *                   (renders the raw value) or an object for a derived/tag column:
 *                     { name, label, sources?, value?, styles?, empty?, geometry? }
 *                   `sources` lists raw fields the value needs (added to outFields);
 *                   `value(attrs)` derives the cell; `styles` maps a raw value to
 *                   { label, tone } (tone: green/red/blue/grey) so it renders as a tag,
 *                   with `empty` for null/empty; `geometry: true` renders Yes/No from
 *                   whether the feature actually has geometry (forces returnGeometry);
 *                   `attachments: true` renders Yes/No from whether the row has any
 *                   attachments (resolved in bulk via queryAttachments);
 *                   `truncate: true` gives the cell a wider grid track and folds its
 *                   text over up to two lines before showing an ellipsis.
 *   statusField     Legacy single-status shortcut: column name + statusStyles/
 *                   emptyStatus. Prefer object columns for new forms.
 *   statusStyles    Map of raw value → { label, tone } for statusField.
 *   emptyStatus     Tag used when a statusField cell is null/empty.
 *   surveyUrl       Survey123 share URL (no query string).
 *   allowNewRecords Optional. Set false to hide the "Add new data" button for forms that
 *                   only exist to edit existing records (e.g. an approval form).
 *   attachments     Optional. Enables the /forms/<slug>/photos/<globalId> page and the
 *                   "Photos" button on each row. Shape:
 *                   { creditsField?, slots: [{ keyword, label, kind }] } — when
 *                   creditsField is set, the page shows a "Photo credits" box that
 *                   writes to that feature field.
 *                   where keyword is the Survey123 question name (e.g. photo_1) and
 *                   kind is 'image' (resized client-side) or 'video' (uploaded as-is).
 *                   The photo page uploads with a `portal_` prefix on the keyword so
 *                   Survey123 does not treat the file as survey-related (and so does
 *                   not delete it on edit); it still lists any legacy photo_1 files.
 */
/**
 * Friendly labels for the `sector` values used in the Regional Activity Map dataset.
 * Lookup is by normalized token (`natural_environment`), so `Natural Environment`,
 * `natural_environment` and ` NATURAL  ENVIRONMENT ` all land here. The pre-rename
 * keys stay until the older Esri rows are rewritten.
 */
const SECTOR_LABELS = {
	responsible_growth: 'Responsible Growth',
	natural_environment: 'The Natural Environment',
	built_environment: 'The Built Environment',
	community_culture: 'Community Culture',
	all: 'All sectors',
	all_sectors: 'All sectors',
	other: 'Other',
	// Pre-rename values still stored in Esri.
	natural_treasures: 'The Natural Environment',
	transportation_infrastructure: 'The Built Environment',
	transportation_and_infrastructu: 'The Built Environment',
	community_prosperity: 'Community Culture'
};

/** `"a,b"` or `"Snake_case"` → `"Friendly, Labels"`. Unknown values pass through. */
function formatSectors(value) {
	if (!value) return '';
	return String(value)
		.split(',')
		.map(normalizeSectorToken)
		.filter(Boolean)
		.map((token) => SECTOR_LABELS[token] ?? token)
		.join(', ');
}

export const forms = {
	'regional-activity-map': {
		title: 'Regional Activity Map — Project Editor',
		description:
			'Every project polygon in the Regional Activity Map dataset, linked to its editable Survey123 response.',
		serviceUrl:
			'https://services3.arcgis.com/xpR2E2r2KmCE5hF3/arcgis/rest/services/260919_RAM_Data_Polygons_Can_2/FeatureServer',
		layerId: 0,
		globalIdField: 'GlobalID_2',
		objectIdField: 'ObjectId',
		labelField: 'project_name',
		columns: [
			{
				name: 'sector',
				label: 'Sector',
				sources: ['sector'],
				value: (attrs) => formatSectors(attrs.sector),
				truncate: true
			},
			'organization',
			'review_status',
			{
				name: 'has_geometry',
				label: 'Has geometry',
				geometry: true,
				styles: {
					yes: { label: 'Yes', tone: 'green' },
					no: { label: 'No', tone: 'red' }
				}
			},
			{
				name: 'has_attachments',
				label: 'Attachments',
				attachments: true,
				styles: {
					yes: { label: 'Yes', tone: 'green' },
					no: { label: 'No', tone: 'red' }
				}
			},
			{
				name: 'activity_map_project',
				label: 'Activity map project',
				sources: ['activity_map_project'],
				value: (attrs) => {
					const value = String(attrs.activity_map_project ?? '')
						.trim()
						.toUpperCase();
					return value === 'TRUE' ? 'yes' : value === 'FALSE' ? 'no' : '';
				},
				styles: {
					yes: { label: 'Yes', tone: 'green' },
					no: { label: 'No', tone: 'red' }
				}
			}
		],
		statusField: 'review_status',
		statusStyles: {
			yes: { label: 'Yes', tone: 'green' },
			no: { label: 'No', tone: 'red' },
			in_review: { label: 'In review', tone: 'blue' },
			needs_review: { label: 'Needs Review', tone: 'grey' }
		},
		emptyStatus: { label: 'Not Reviewed', tone: 'grey' },
		surveyUrl: 'https://survey123.arcgis.com/share/e7199db2f8354ce7a2eecc55cafa6d5a',
		attachments: {
			creditsField: 'photo_credits',
			slots: [
				{ keyword: 'photo_1', label: 'Photo 1', kind: 'image' },
				{ keyword: 'photo_2', label: 'Photo 2', kind: 'image' },
				{ keyword: 'photo_3', label: 'Photo 3', kind: 'image' },
				{ keyword: 'short_video', label: 'Short video', kind: 'video' }
			]
		}
	},

	'cms-simple': {
		title: 'CMS Simple — Map Content Editor',
		description:
			'One row per group and layer in the sector maps, matched to the sidebar by map name + layer title in map.',
		serviceUrl:
			'https://services3.arcgis.com/xpR2E2r2KmCE5hF3/arcgis/rest/services/cms_simple/FeatureServer',
		layerId: 0,
		globalIdField: 'GlobalID',
		objectIdField: 'FID',
		labelField: 'layer_title_inmap',
		columns: [
			'map_title',
			'layer_title_inmap',
			'layer_title_display',
			{
				name: 'description_filled',
				label: 'Description filled',
				sources: ['new_description'],
				value: (attrs) => ((attrs.new_description ?? '').trim() ? 'yes' : 'no'),
				styles: {
					yes: { label: 'Yes', tone: 'green' },
					no: { label: 'No', tone: 'red' }
				}
			},
			{
				name: 'source',
				label: 'Source',
				sources: ['source', 'data_source_link'],
				value: (attrs) =>
					(attrs.source ?? '').trim() || (attrs.data_source_link ?? '').trim() ? 'yes' : 'no',
				styles: {
					yes: { label: 'Yes', tone: 'green' },
					no: { label: 'No', tone: 'red' }
				}
			},
			{
				name: 'inter_hub_link',
				label: 'Inter-hub link',
				sources: ['inter_hub_link_name', 'inter_hub_link_url'],
				value: (attrs) =>
					(attrs.inter_hub_link_name ?? '').trim() || (attrs.inter_hub_link_url ?? '').trim()
						? 'yes'
						: 'no',
				styles: {
					yes: { label: 'Yes', tone: 'green' },
					no: { label: 'No', tone: 'red' }
				}
			}
		],
		surveyUrl: 'https://survey123.arcgis.com/share/6861990033924816a89431c6915815dc'
	},

	/**
	 * Reviewer side of the same table as `hub-data-submission`: every record, each row
	 * opening the admin approval survey in edit mode to set `is_the_tool_approved`.
	 * Reads `_results` (public); the approval survey writes to the parent hosted layer.
	 */
	'hub-data-submission-approval': {
		title: 'Resource Library Content - Admin Approval Form',
		description:
			'Every submission to the resource library needs to be approved using this form. This is not a public form.',
		serviceUrl:
			'https://services3.arcgis.com/xpR2E2r2KmCE5hF3/arcgis/rest/services/survey123_46ca68a2d700413a86df84e23eca68f9_results/FeatureServer',
		layerId: 0,
		globalIdField: 'globalid',
		objectIdField: 'objectid',
		labelField: 'title',
		columns: ['author', 'is_the_tool_approved'],
		allowNewRecords: false,
		statusField: 'is_the_tool_approved',
		statusStyles: {
			Y: { label: 'Approved', tone: 'green' },
			N: { label: 'Rejected', tone: 'red' }
		},
		emptyStatus: { label: 'Pending', tone: 'red' },
		surveyUrl: 'https://survey123.arcgis.com/share/4c5e66fe43fe4e80ab01d272c377723d'
	},

	'hub-data-submission': {
		title: 'Resource Library Content Submission Form',
		description: 'Every tool submitted to the Hub, linked to its editable Survey123 response.',
		serviceUrl:
			'https://services3.arcgis.com/xpR2E2r2KmCE5hF3/arcgis/rest/services/survey123_46ca68a2d700413a86df84e23eca68f9_results/FeatureServer',
		layerId: 0,
		globalIdField: 'globalid',
		objectIdField: 'objectid',
		labelField: 'title',
		columns: [
			'author',
			{ name: 'contact_perseon', label: 'Contact person', sources: ['contact_perseon'] },
			'is_the_tool_approved'
		],
		statusField: 'is_the_tool_approved',
		statusStyles: {
			Y: { label: 'Yes', tone: 'green' },
			N: { label: 'No', tone: 'red' }
		},
		emptyStatus: { label: 'Needs review', tone: 'grey' },
		surveyUrl: 'https://survey123.arcgis.com/share/46ca68a2d700413a86df84e23eca68f9'
	}
};

export function formBySlug(slug) {
	return forms[slug] ?? null;
}

/** Build the Survey123 edit URL for a given feature's global id. */
export function surveyEditUrl(form, globalId) {
	const url = new URL(form.surveyUrl);
	url.searchParams.set('mode', 'edit');
	url.searchParams.set('globalId', globalId);
	return url.toString();
}
