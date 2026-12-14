import responsibleGrowthIcon from '$lib/assets/icons/sector/responsible-growth.svg';
import naturalEnvironmentIcon from '$lib/assets/icons/sector/natural-environment.svg';
import builtEnvironmentIcon from '$lib/assets/icons/sector/built-environment.svg';
import communityCultureIcon from '$lib/assets/icons/sector/community-culture.svg';

export const sectors = [
	{
		id: 'responsible-growth',
		label: 'Responsible Growth',
		color: '#f68a46',
		hover: '#f8a16b',
		rowHover: '#f8a16b',
		button: '#f68a46',
		navColor: '#f68a46',
		cardColor: '#f68a46',
		cardHover: '#f8a16b',
		tint: '#fbd0b5',
		icon: responsibleGrowthIcon
	},
	{
		id: 'natural-environment',
		label: 'The Natural Environment',
		color: '#93a221',
		sidebarColor: '#a9b54d',
		hover: '#a9b54d',
		rowHover: '#a9b54d',
		button: '#93a221',
		navColor: '#93a221',
		cardColor: '#a9b54d',
		cardHover: '#93a221',
		tint: '#d0d88d',
		icon: naturalEnvironmentIcon
	},
	{
		id: 'built-environment',
		label: 'The Built Environment',
		color: '#008fa8',
		sidebarColor: '#58bed0',
		hover: '#33a5b9',
		rowHover: '#33a5b9',
		button: '#008fa8',
		navColor: '#33a5b9',
		cardColor: '#33a5b9',
		cardHover: '#008fa8',
		tint: '#99d2dc',
		icon: builtEnvironmentIcon
	},
	{
		id: 'community-culture',
		label: 'Community Culture',
		color: '#625181',
		hover: '#81749a',
		rowHover: '#81749a',
		button: '#625181',
		navColor: '#81749a',
		cardColor: '#998db1',
		cardHover: '#81749a',
		tint: '#c0b9cd',
		icon: communityCultureIcon
	}
];

export const sectorById = Object.fromEntries(sectors.map((sector) => [sector.id, sector]));

/** Regional Activity Map is not a sector, but shares the sidebar/popup colour contract. */
export const regionalActivity = {
	label: 'Regional Activity Map',
	color: '#ffc425',
	sidebarColor: '#f6c64d',
	hover: '#ffd051',
	button: '#ffdc7c',
	tint: '#ffe6a1'
};
