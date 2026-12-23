import type { INodeProperties } from 'n8n-workflow';
import { unwrap, projectLocator, ref, taskLocator } from '../shared/descriptions';

export const commentDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['comment'] } },
		options: [
			{
				name: 'Create',
				value: 'create',
				action: 'Comment on a task',
				routing: { output: unwrap, request: { method: 'POST', url: `=/tasks/${ref('task')}/comments` } },
			},
		],
		default: 'create',
	},
	taskLocator({ resource: ['comment'] }),
	{
		displayName: 'Comment',
		name: 'content',
		type: 'string',
		typeOptions: { rows: 4 },
		default: '',
		required: true,
		displayOptions: { show: { resource: ['comment'] } },
		description: 'Markdown or plain text',
		routing: { send: { type: 'body', property: 'content' } },
	},
];

export const discussionDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['discussion'] } },
		options: [
			{
				name: 'Create',
				value: 'create',
				action: 'Start a majlis topic',
				routing: {
					output: unwrap,
					request: { method: 'POST', url: `=/projects/${ref('project')}/discussions` },
				},
			},
		],
		default: 'create',
	},
	projectLocator({ resource: ['discussion'] }),
	{
		displayName: 'Title',
		name: 'title',
		type: 'string',
		default: '',
		required: true,
		displayOptions: { show: { resource: ['discussion'] } },
		routing: { send: { type: 'body', property: 'title' } },
	},
	{
		displayName: 'Body',
		name: 'body',
		type: 'string',
		typeOptions: { rows: 6 },
		default: '',
		required: true,
		displayOptions: { show: { resource: ['discussion'] } },
		description: 'Markdown or plain text',
		routing: { send: { type: 'body', property: 'body' } },
	},
];

export const eventDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['event'] } },
		options: [
			{
				name: 'Create',
				value: 'create',
				action: 'Create a calendar event',
				routing: { output: unwrap, request: { method: 'POST', url: '=/events' } },
			},
		],
		default: 'create',
	},
	{
		displayName: 'Name',
		name: 'name',
		type: 'string',
		default: '',
		required: true,
		displayOptions: { show: { resource: ['event'] } },
		routing: { send: { type: 'body', property: 'name' } },
	},
	{
		displayName: 'Starts At',
		name: 'starts_at',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. 2026-08-05T13:00',
		description: 'ISO 8601. A time with no offset is read in the company time zone.',
		displayOptions: { show: { resource: ['event'] } },
		routing: { send: { type: 'body', property: 'starts_at' } },
	},
	{
		displayName: 'Ends At',
		name: 'ends_at',
		type: 'string',
		default: '',
		required: true,
		placeholder: 'e.g. 2026-08-05T14:00',
		displayOptions: { show: { resource: ['event'] } },
		routing: { send: { type: 'body', property: 'ends_at' } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { resource: ['event'] } },
		options: [
			{
				displayName: 'All Day',
				name: 'all_day',
				type: 'boolean',
				default: false,
				routing: { send: { type: 'body', property: 'all_day' } },
			},
			{
				displayName: 'Attendee Emails',
				name: 'attendee_emails',
				type: 'string',
				default: '',
				placeholder: 'a@example.com, b@example.com',
				description: 'Comma-separated emails of company members to invite',
				routing: {
					send: {
						type: 'body',
						property: 'attendee_emails',
						value: '={{ $value.split(",").map((email) => email.trim()).filter(Boolean) }}',
					},
				},
			},
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				typeOptions: { rows: 3 },
				default: '',
				routing: { send: { type: 'body', property: 'description' } },
			},
			{
				displayName: 'Meeting URL',
				name: 'meeting_url',
				type: 'string',
				default: '',
				placeholder: 'https://meet.google.com/...',
				routing: { send: { type: 'body', property: 'meeting_url' } },
			},
		],
	},
];

export const projectDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['project'] } },
		options: [
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many projects',
				routing: { output: unwrap, request: { method: 'GET', url: '=/projects', qs: { limit: 100 } } },
			},
		],
		default: 'getAll',
	},
];

export const searchDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['workspace'] } },
		options: [
			{
				name: 'Search',
				value: 'search',
				action: 'Search the workspace',
				description: 'Find projects, task lists, tasks, files and majlis topics by name',
				routing: {
					request: { method: 'GET', url: '=/search', arrayFormat: 'brackets' },
					output: {
						postReceive: [
							{ type: 'rootProperty', properties: { property: 'data' } },
							{ type: 'rootProperty', properties: { property: 'results' } },
						],
					},
				},
			},
		],
		default: 'search',
	},
	{
		displayName: 'Query',
		name: 'q',
		type: 'string',
		default: '',
		required: true,
		displayOptions: { show: { resource: ['workspace'] } },
		routing: { send: { type: 'query', property: 'q' } },
	},
	{
		displayName: 'Only',
		name: 'types',
		type: 'multiOptions',
		default: [],
		description: 'Leave empty to search every kind',
		displayOptions: { show: { resource: ['workspace'] } },
		options: [
			{ name: 'File', value: 'file' },
			{ name: 'Folder', value: 'folder' },
			{ name: 'Majlis Topic', value: 'discussion' },
			{ name: 'Project', value: 'project' },
			{ name: 'Task', value: 'task' },
			{ name: 'Task List', value: 'task_list' },
		],
		routing: { send: { type: 'query', property: 'types' } },
	},
];
