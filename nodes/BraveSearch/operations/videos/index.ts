import type { INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { BraveSearchOperation } from '../_base';

import parameters from './parameters';

const key = 'videos';
const endpoint = '/videos/search';

// The operation defined by this module
const details: INodePropertyOptions = {
	name: 'Video Search',
	value: key,
	description: 'Search for Videos',
	action: 'Search for Videos',
};

// All properties are only contextually visible for this operation
parameters.forEach((p: INodeProperties) => (p.displayOptions = { show: { operation: [key] } }));

const buildQuery = (query: Record<string, any>) => {
	const { query: q, freshness, ...rest } = query;
	// The editor stores “All Time” as an empty string.
	return { q, ...rest, ...(freshness && { freshness }) };
};

export default { key, endpoint, details, parameters, buildQuery } satisfies BraveSearchOperation;
