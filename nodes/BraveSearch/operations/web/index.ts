import type { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import type { BraveSearchOperation } from '../_base';

import parameters from './parameters';

const key = 'web';
const endpoint = '/web/search';

// The operation defined by this module
const details: INodePropertyOptions = {
	name: 'Web Search',
	value: key,
	description: 'Search the Web',
	action: 'Search the Web',
};

// All properties are only contextually visible for this operation
parameters.forEach((p: INodeProperties) => (p.displayOptions = { show: { operation: [key] } }));

const buildQuery = (query: Record<string, any>) => {
	const { query: q, units, freshness, ...rest } = query;
	// The editor stores “None” / “All Time” as an empty string, which the JSON endpoint rejects.
	return { q, ...rest, ...(units && { units }), ...(freshness && { freshness }) };
};

export default {
	key,
	endpoint,
	method: 'POST',
	details,
	parameters,
	buildQuery,
} satisfies BraveSearchOperation;
