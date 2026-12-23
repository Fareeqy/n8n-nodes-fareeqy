import { createHmac, timingSafeEqual } from 'crypto';
import {
	NodeConnectionTypes,
	type IDataObject,
	type IHookFunctions,
	type INodeType,
	type INodeTypeDescription,
	type IWebhookFunctions,
	type IWebhookResponseData,
} from 'n8n-workflow';
import { getProjects } from '../Fareeqy/listSearch';
import { fareeqyApiRequest } from '../Fareeqy/shared/transport';

// Fareeqy POSTs each event to this node's webhook URL. The hook is registered
// when the workflow is activated and removed when it is deactivated, so nothing
// polls and no API allowance is spent while nothing happens.
//
// Every delivery is signed: X-Fareeqy-Signature is sha256=HMAC-SHA256 of
// "<X-Fareeqy-Timestamp>.<raw body>" keyed with the secret Fareeqy answered at
// registration. A request that fails the check is refused with 401.
const MAX_AGE_SECONDS = 5 * 60;

export class FareeqyTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Fareeqy Trigger',
		name: 'fareeqyTrigger',
		icon: { light: 'file:../../icons/fareeqy.svg', dark: 'file:../../icons/fareeqy.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: '={{$parameter["event"]}}',
		description: 'Starts the workflow when something happens in Fareeqy (فريقي)',
		defaults: { name: 'Fareeqy Trigger' },
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'fareeqyApi', required: true }],
		webhooks: [{ name: 'default', httpMethod: 'POST', responseMode: 'onReceived', path: 'webhook' }],
		properties: [
			{
				displayName: 'Event',
				name: 'event',
				type: 'options',
				required: true,
				default: 'task.created',
				options: [
					{ name: 'Comment Created', value: 'comment.created', description: 'Someone commented on a task' },
					{ name: 'Majlis Topic Created', value: 'discussion.created', description: 'A topic was published in a project majlis' },
					{ name: 'Task Completed', value: 'task.completed', description: 'A task was marked done' },
					{ name: 'Task Created', value: 'task.created', description: 'A task was created anywhere in the company' },
				],
			},
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add option',
				default: {},
				options: [
					{
						displayName: 'Only in Project',
						name: 'project',
						type: 'resourceLocator',
						default: { mode: 'list', value: '' },
						description: 'Leave empty to hear every project in the company',
						modes: [
							{
								displayName: 'From List',
								name: 'list',
								type: 'list',
								typeOptions: { searchListMethod: 'getProjects', searchable: true },
							},
							{
								displayName: 'By ID',
								name: 'id',
								type: 'string',
								placeholder: 'e.g. prj-ab12c',
							},
						],
					},
				],
			},
		],
	};

	methods = { listSearch: { getProjects } };

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const data = this.getWorkflowStaticData('node');
				if (!data.webhookId) return false;

				const response = await fareeqyApiRequest.call(this, 'GET', '/webhooks', { limit: 100 });
				const hooks = (response.data as IDataObject[]) ?? [];
				const url = this.getNodeWebhookUrl('default');
				const event = this.getNodeParameter('event') as string;
				const found = hooks.some(
					(hook) => hook.id === data.webhookId && hook.target_url === url && hook.event === event,
				);
				if (!found) {
					delete data.webhookId;
					delete data.webhookSecret;
				}
				return found;
			},

			async create(this: IHookFunctions): Promise<boolean> {
				const body: IDataObject = {
					event: this.getNodeParameter('event') as string,
					target_url: this.getNodeWebhookUrl('default'),
				};
				const project = this.getNodeParameter('options.project', '', { extractValue: true }) as string;
				if (project) body.project_id = project;

				const response = await fareeqyApiRequest.call(this, 'POST', '/webhooks', {}, body);
				const hook = response.data as IDataObject;
				const data = this.getWorkflowStaticData('node');
				data.webhookId = hook.id;
				data.webhookSecret = hook.secret;
				return true;
			},

			async delete(this: IHookFunctions): Promise<boolean> {
				const data = this.getWorkflowStaticData('node');
				if (data.webhookId) {
					try {
						await fareeqyApiRequest.call(this, 'DELETE', `/webhooks/${encodeURIComponent(String(data.webhookId))}`);
					} catch (error) {
						// Already removed on Fareeqy's side (the key was revoked, or the hook
						// was switched off): there is nothing left to delete.
						if ((error as { httpCode?: string }).httpCode !== '404') return false;
					}
				}
				delete data.webhookId;
				delete data.webhookSecret;
				return true;
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const request = this.getRequestObject() as unknown as { rawBody?: Buffer };
		const headers = this.getHeaderData() as IDataObject;
		const secret = this.getWorkflowStaticData('node').webhookSecret as string | undefined;

		if (!secret || !validSignature(secret, headers, request.rawBody)) {
			const response = this.getResponseObject();
			response.status(401).send('Invalid signature');
			return { noWebhookResponse: true };
		}

		return { workflowData: [this.helpers.returnJsonArray(this.getBodyData() as IDataObject)] };
	}
}

function validSignature(secret: string, headers: IDataObject, rawBody?: Buffer): boolean {
	const timestamp = String(headers['x-fareeqy-timestamp'] ?? '');
	const signature = String(headers['x-fareeqy-signature'] ?? '');
	if (!rawBody || !timestamp || !signature) return false;
	if (Math.abs(Date.now() / 1000 - Number(timestamp)) > MAX_AGE_SECONDS) return false;

	const expected = `sha256=${createHmac('sha256', secret).update(`${timestamp}.${rawBody.toString('utf8')}`).digest('hex')}`;
	const a = Buffer.from(expected);
	const b = Buffer.from(signature);
	return a.length === b.length && timingSafeEqual(a, b);
}
