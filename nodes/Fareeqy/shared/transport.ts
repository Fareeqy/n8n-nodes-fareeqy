import type {
	IDataObject,
	IExecuteFunctions,
	IExecuteSingleFunctions,
	IHookFunctions,
	IHttpRequestMethods,
	ILoadOptionsFunctions,
} from 'n8n-workflow';

type Context = IHookFunctions | IExecuteFunctions | IExecuteSingleFunctions | ILoadOptionsFunctions;

// Every answer from /api/v1 is an envelope: { data } or { data, meta }.
export async function fareeqyApiRequest(
	this: Context,
	method: IHttpRequestMethods,
	path: string,
	qs: IDataObject = {},
	body: IDataObject | undefined = undefined,
): Promise<IDataObject> {
	const credentials = await this.getCredentials('fareeqyApi');
	const baseUrl = String(credentials.baseUrl ?? 'https://app.fareeqy.com/api/v1').replace(/\/+$/, '');

	return (await this.helpers.httpRequestWithAuthentication.call(this, 'fareeqyApi', {
		method,
		url: `${baseUrl}${path}`,
		qs,
		body,
		json: true,
	})) as IDataObject;
}
