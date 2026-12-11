import { sectorById } from '$lib/sectors';

export const maps = {
	'natural-environment': {
		title: 'Natural Environment',
		mapId: 'aba702c5420e4a36ac645f14a00ba8f1'
	},
	'community-culture': {
		title: 'Community Culture',
		mapId: ''
	},
	'responsible-growth': {
		title: 'Responsible Growth',
		mapId: ''
	},
	'built-environment': {
		title: 'Built Environment',
		mapId: '25c75ac490b94b85b02aa4fd2f341fbb'
	},
	'regional-activity': {
		title: 'Regional Activity Map',
		// CMS `map_title` for this webmap. Kept separate from `title` so display
		// copy and the CMS key can't drift into each other.
		cmsTitle: 'Thrive Projects Activity Map Survey',
		mapId: '79e19dd5e63645beb992122c502b69e5'
	}
};

/**
 * Flip to false to serve the "Coming soon" page for the Regional Activity Map
 * instead of the live map. A `?ram=on|off` query param on `/regional-activity`
 * overrides this at runtime (handy during a demo).
 */
export const regionalActivityMapReady = true;

// Per-sector copy only; colour/icon/button/tint all come from `sectors.js`.
const sectorCopy = {
	'natural-environment': {
		description:
			'Known as the Cradle of Southern Appalachia, the tri-state region is home to unparalleled natural beauty and biodiversity. Its landscapes sustain residents with wholesome food, renewable forests, clean air, fresh water, and world-renowned outdoor recreation. Without thoughtful planning, growth and development can put these natural treasures, and the cities and towns that depend on them, at risk. When leaders and residents collaborate to protect them, the region strengthens its economic vitality and character and improves the health of its people.'
	},
	'community-culture': {
		description:
			'Explore arts, culture, urbanization, recreation, social vulnerability, and business opportunity data.'
	},
	'responsible-growth': {
		question:
			'How can our region grow in ways that create opportunity while protecting the qualities that make our communities unique?',
		description:
			'Explore zoning, carbon credit programs, and growth management data across the region.'
	},
	'built-environment': {
		description:
			"The tri-state region has seen billions of dollars in economic investment over the years. As industries and population grow, so do the demands on the region's built and digital infrastructure. The built systems that move people, products, and data determine how well the region can compete and how well communities can keep pace with a growing economy. Sound data helps address long-term infrastructure challenges, providing a clear understanding of the built environment that makes the region more competitive for infrastructure upgrades."
	}
};

export const sectorDefaults = Object.fromEntries(
	Object.entries(sectorCopy).map(([id, copy]) => [id, { ...sectorById[id], ...copy }])
);
