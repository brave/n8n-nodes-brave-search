import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BraveSearch } from '../dist/nodes/BraveSearch/BraveSearch.node.js';

const url = 'https://example.com/tech.goggle';
const secondUrl = 'https://example.com/news.goggle';
const source = '$boost=3,site=dev.to\n$discard,site=example.com';
const secondSource = '/blog/$boost';

// Exercise the real node's request builder, but capture options before n8n sends them.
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

// Endpoints which accept Goggles.
const operationEndpoints = [
	['web', '/web/search'],
	['news', '/news/search'],
	['llm_context', '/llm/context'],
];

for (const [operation, endpoint] of operationEndpoints) {
	test(`${operation} accepts repeatable multiline Goggles and sends mixed entries in order`, async () => {
		const { options } = new BraveSearch().description.properties.find(
			(property) =>
				property.name === 'additionalParameters' &&
				property.displayOptions.show.operation.includes(operation),
		);
		const goggles = options.find((option) => option.name === 'goggles');
		assert.equal(goggles.typeOptions.multipleValues, true);
		assert.ok(goggles.typeOptions.rows > 1);

		const values = [url, source, secondUrl];
		const request = await buildRequest(operation, { goggles: values, spellcheck: false });
		assert.equal(new URL(request.url).pathname, `/res/v1${endpoint}`);
		assert.equal(request.method, 'POST');
		assert.equal(request.qs, undefined);
		// A multiline source stays one array entry and never goes into the URL.
		assert.deepEqual(request.body, {
			q: 'web development',
			...(operation !== 'llm_context' && { count: 15 }),
			goggles: values,
			spellcheck: false,
		});
	});
}

test('preserves saved single URLs and accepts URLs or sources without mixing them', async () => {
	const testCases = [
		[url, [url]],
		[[url], [url]],
		[
			[url, secondUrl],
			[url, secondUrl],
		],
		// A repeated field can contain a list-valued entry; flatten it without splitting source lines.
		[[[source, secondSource]], [source, secondSource]],
		[
			['', url, ' \n ', source],
			[url, source],
		],
	];

	for (const [input, expected] of testCases) {
		const { body } = await buildRequest('web', { goggles: input });
		assert.deepEqual(body.goggles, expected);
	}
});

test('omits empty Goggles from the JSON body', async () => {
	for (const goggles of [undefined, [], [' ', '']]) {
		const { method, body } = await buildRequest('web', { goggles });
		assert.equal(method, 'POST');
		assert.deepEqual(body, { q: 'web development', count: 15 });
	}
});

test('sends Web Search result filters as an array and omits the default units selection', async () => {
	const resultFilter = ['web', 'news'];
	const { body } = await buildRequest('web', { result_filter: resultFilter, units: '' });
	assert.deepEqual(body.result_filter, resultFilter);
	assert.ok(!Object.hasOwn(body, 'units'));
	const explicitUnits = await buildRequest('web', { units: 'metric' });
	assert.equal(explicitUnits.body.units, 'metric');
});

test('defaults to GET and sends parameters in the URL when POST is not configured', async () => {
	// The Goggles operations opt in to POST; other operations must keep using the shared GET path.
	const { method, qs, body } = await buildRequest('videos', { spellcheck: false });
	assert.equal(method, 'GET');
	assert.deepEqual(qs, { q: 'web development', count: 15, spellcheck: false });
	assert.equal(body, undefined);
});

test('rejects invalid entries or requests with more than three Goggles', async () => {
	await assert.rejects(buildRequest('web', { goggles: [url, 42] }), /must be a hosted URL/);
	await assert.rejects(
		buildRequest('web', { goggles: [url, secondUrl, source, secondSource] }),
		/accepts up to 3 Goggles/,
	);
});
