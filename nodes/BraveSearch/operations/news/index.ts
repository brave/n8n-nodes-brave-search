import type { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import type { BraveSearchOperation } from '../_base';

import parameters from './parameters';

const key = 'news';
const endpoint = '/news/search';

// The operation defined by this module
const details: INodePropertyOptions = {
	name: 'News Search',
	value: key,
	description: 'Search for News',
	action: 'Search for News',
};

// All properties are only contextually visible for this operation
parameters.forEach((p: INodeProperties) => (p.displayOptions = { show: { operation: [key] } }));

const buildQuery = (query: Record<string, any>) => {
	const { query: q, freshness, ...rest } = query;
	// The editor stores “All Time” as an empty string, which the JSON endpoint rejects.
	return { q, ...rest, ...(freshness && { freshness }) };
};

export default {
	key,
	endpoint,
	method: 'POST',
	details,
	parameters,
	buildQuery,
} satisfies BraveSearchOperation;
