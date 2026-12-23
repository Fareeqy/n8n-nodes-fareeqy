import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

// A company API key (frq_api_...), minted at /settings/api_keys. It belongs to
// the company, not to the person who created it, so everything the node does is
// attributed to the key's name inside Fareeqy.
export class FareeqyApi implements ICredentialType {
	name = 'fareeqyApi';

	displayName = 'Fareeqy API';

	icon: Icon = { light: 'file:../icons/fareeqy.svg', dark: 'file:../icons/fareeqy.svg' };

	documentationUrl = 'https://github.com/Fareeqy/n8n-nodes-fareeqy#credential';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			placeholder: 'frq_api_...',
			description: 'Create one in Fareeqy under Settings → API keys',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://app.fareeqy.com/api/v1',
			description: 'Leave as is unless Fareeqy support gave you another address',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			url: '/me',
			method: 'GET',
		},
	};
}
