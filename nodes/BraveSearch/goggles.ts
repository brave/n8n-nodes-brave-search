import type { INodeProperties } from 'n8n-workflow';

/**
 * Brave Search API limit per request, shared by hosted URLs and inline definitions.
 * A multiline definition counts as one value; exceeding this limit returns HTTP 422.
 * @see https://api-dashboard.search.brave.com/documentation/resources/goggles#using-goggles-with-the-api
 */
const MAX_GOGGLES_PER_REQUEST = 3;

export const gogglesParameter: INodeProperties = {
	displayName: 'Goggles',
	name: 'goggles',
	type: 'string',
	typeOptions: {
		multipleValues: true,
		multipleValueButtonText: 'Add Goggle',
		rows: 3, // Visible textarea rows, not a limit on inline rules.
	},
	default: [],
	description:
		'Boost, downrank, or exclude sites in your search results. ' +
		`Add up to ${MAX_GOGGLES_PER_REQUEST} Goggles per search. ` +
		'For each entry, paste the HTTPS URL of a Goggle registered with Brave or write rules directly, one per line (e.g. <code>$boost=3,site=dev.to</code>). ' +
		'You can mix URLs and inline rules. <a href="https://api-dashboard.search.brave.com/documentation/resources/goggles">See setup and examples</a>.',
};

export function normalizeGoggles(value: unknown): string[] {
	const entries = Array.isArray(value) ? value.flat() : [value];
	const goggles: string[] = [];

	for (const entry of entries) {
		if (entry == null) continue;
		if (typeof entry !== 'string') {
			throw new Error('Each Goggle must be a hosted URL or inline Goggle source.');
		}
		if (entry.trim()) goggles.push(entry);
	}

	if (goggles.length > MAX_GOGGLES_PER_REQUEST) {
		throw new Error(`Brave Search accepts up to ${MAX_GOGGLES_PER_REQUEST} Goggles per request.`);
	}
	return goggles;
}
