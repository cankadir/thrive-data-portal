import responsibleGrowthIcon from '$lib/assets/icons/sector/responsible-growth.svg';
import naturalTreasuresIcon from '$lib/assets/icons/sector/natural-treasures.svg';
import transportationIcon from '$lib/assets/icons/sector/transportation-infrastructure.svg';
import communityProsperityIcon from '$lib/assets/icons/sector/community-prosperity.svg';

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
		id: 'natural-treasures',
		label: 'The Natural Environment',
		color: '#93a221',
		hover: '#a9b54d',
		rowHover: '#a9b54d',
		button: '#93a221',
		navColor: '#93a221',
		cardColor: '#a9b54d',
		cardHover: '#93a221',
		tint: '#d0d88d',
		icon: naturalTreasuresIcon
	},
	{
		id: 'transportation-infrastructure',
		label: 'The Built Environment',
		color: '#008fa8',
		hover: '#33a5b9',
		rowHover: '#33a5b9',
		button: '#008fa8',
		navColor: '#33a5b9',
		cardColor: '#33a5b9',
		cardHover: '#008fa8',
		tint: '#99d2dc',
		icon: transportationIcon
	},
	{
		id: 'community-prosperity',
		label: 'Community Culture',
		color: '#625181',
		hover: '#81749a',
		rowHover: '#81749a',
		button: '#625181',
		navColor: '#81749a',
		cardColor: '#998db1',
		cardHover: '#81749a',
		tint: '#c0b9cd',
		icon: communityProsperityIcon
	}
];

export const sectorById = Object.fromEntries(sectors.map((sector) => [sector.id, sector]));

/** Regional Activity Map is not a sector, but shares the sidebar/popup colour contract. */
export const regionalActivity = {
	label: 'Regional Activity Map',
	color: '#ffc425',
	hover: '#ffd051',
	button: '#ffdc7c',
	tint: '#ffe6a1'
};
