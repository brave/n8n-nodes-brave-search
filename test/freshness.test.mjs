import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BraveSearch } from '../dist/nodes/BraveSearch/BraveSearch.node.js';

async function buildRequest(operation, additionalParameters) {
	const params = { operation, query: 'web development', count: 15, additionalParameters };
	return BraveSearch.performRequest(
		{
			getNodeParameter: (name) => params[name],
			getCredentials: async () => ({}),
			helpers: {
				async httpRequestWithAuthentication(credential, options) {
					assert.equal(credential, 'braveSearchApi');
					return { body: options };
				},
			},
		},
		0,
	);
}

for (const operation of ['web', 'news', 'llm_context']) {
	test(`${operation} omits empty freshness ("All Time") from the JSON body and preserves explicit values`, async () => {
		const allTime = await buildRequest(operation, { freshness: '' });
		assert.equal(allTime.method, 'POST');
		assert.ok(!Object.hasOwn(allTime.body, 'freshness'));

		const unset = await buildRequest(operation, {});
		assert.ok(!Object.hasOwn(unset.body, 'freshness'));

		const explicit = await buildRequest(operation, { freshness: 'pd' });
		assert.equal(explicit.body.freshness, 'pd');
	});
}

test('videos omits empty freshness ("All Time") from query params and preserves explicit values', async () => {
	const allTime = await buildRequest('videos', { freshness: '' });
	assert.equal(allTime.method, 'GET');
	assert.ok(!Object.hasOwn(allTime.qs, 'freshness'));

	const explicit = await buildRequest('videos', { freshness: 'pw' });
	assert.equal(explicit.qs.freshness, 'pw');
});
