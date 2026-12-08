import {
	NodeApiError,
	NodeConnectionTypes,
	type NodeParameterValue,
	type IExecuteFunctions,
	type INodeExecutionData,
	type INodeType,
	type INodeTypeDescription,
	type JsonObject,
} from 'n8n-workflow';

import { resolveBaseUrl, API_BASE_URL } from './constants';
import { normalizeGoggles } from './goggles';
import { OPERATIONS, PROPERTIES, type BraveSearchOperation } from './operations';

/**
 * https://docs.n8n.io/integrations/creating-nodes/overview/
 * https://docs.n8n.io/integrations/creating-nodes/deploy/submit-community-nodes/
 * https://docs.n8n.io/integrations/creating-nodes/build/reference/verification-guidelines/
 * https://docs.n8n.io/integrations/creating-nodes/build/reference/ux-guidelines/
 */
export class BraveSearch implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Brave Search',
		name: 'braveSearch',
		subtitle: '={{$parameter["operation"]}}',
		icon: {
			light: 'file:braveSearch.svg',
			dark: 'file:braveSearch.dark.svg',
		},
		group: ['transform'],
		version: [1, 1.1],
		description: 'Search the web using Brave Search',
		defaults: {
			name: 'Brave Search',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'braveSearchApi',
				required: true,
			},
		],
		usableAsTool: true,
		properties: PROPERTIES,
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const raw_results: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				raw_results.push(await BraveSearch.performRequest(this, i));
			} catch (error) {
				// If the user has chosen to continue on failure (from within the node settings),
				if (this.continueOnFail()) {
					raw_results.push({ json: items[i].json, pairedItem: i, error });
					continue;
				}

				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [this.helpers.returnJsonArray(raw_results)];
	}

	static buildParams(
		ctx: IExecuteFunctions,
		operation: BraveSearchOperation,
		index: number,
	): Record<string, NodeParameterValue | string[]> {
		const params: Record<string, NodeParameterValue | string[]> = {};

		for (const { name, type } of operation.parameters) {
			const nodeParam = ctx.getNodeParameter(name, index);

			// We use collections for 'Additional Parameters', so we need to iterate over their options
			if (type === 'collection' && name === 'additionalParameters') {
				const additional_parameters = ctx.getNodeParameter('additionalParameters', index) ?? {};
				Object.entries(additional_parameters).forEach(([key, value]) => {
					if (key === 'goggles') {
						const goggles = normalizeGoggles(value);
						if (goggles.length) params[key] = goggles;
						return;
					}
					params[key] = value;
				});
			} else {
				params[name] = nodeParam as NodeParameterValue;
			}
		}

		return params;
	}

	static async performRequest(ctx: IExecuteFunctions, index: number): Promise<any> {
		const operation = OPERATIONS[ctx.getNodeParameter('operation', index)];
		const params = operation.buildQuery(BraveSearch.buildParams(ctx, operation, index));
		const method = operation.method ?? 'GET';
		const credentials = await ctx.getCredentials('braveSearchApi');
		const baseUrl = resolveBaseUrl(credentials.baseUrl, API_BASE_URL);
		const response = await ctx.helpers.httpRequestWithAuthentication.call(ctx, 'braveSearchApi', {
			url: `${baseUrl}${operation.endpoint}`,
			method,
			// POST keeps inline Goggles out of the URL and sends lists as JSON arrays.
			...(method === 'POST' ? { body: params } : { qs: params }),
			returnFullResponse: true,
			json: true,
		});

		return response.body;
	}
}
