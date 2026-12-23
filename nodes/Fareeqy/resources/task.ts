import type { INodeProperties } from 'n8n-workflow';
import { unwrap, projectLocator, ref, taskFields, taskListLocator, taskLocator } from '../shared/descriptions';

const forTask = (operation: string[]) => ({ resource: ['task'], operation });
export const taskDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['task'] } },
		options: [
			{
				name: 'Complete',
				value: 'complete',
				action: 'Complete a task',
				routing: { output: unwrap, request: { method: 'POST', url: `=/tasks/${ref('task')}/complete` } },
			},
			{
				name: 'Create',
				value: 'create',
				action: 'Create a task',
				routing: { output: unwrap, request: { method: 'POST', url: `=/lists/${ref('taskList')}/tasks` } },
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get a task',
				routing: { output: unwrap, request: { method: 'GET', url: `=/tasks/${ref('task')}` } },
			},
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many tasks in a task list',
				routing: {
					output: unwrap,
					request: { method: 'GET', url: `=/lists/${ref('taskList')}/tasks`, qs: { limit: 100 } },
				},
			},
			{
				name: 'Reopen',
				value: 'reopen',
				action: 'Reopen a completed task',
				routing: { output: unwrap, request: { method: 'POST', url: `=/tasks/${ref('task')}/incomplete` } },
			},
			{
				name: 'Update',
				value: 'update',
				action: 'Update a task',
				routing: { output: unwrap, request: { method: 'PATCH', url: `=/tasks/${ref('task')}` } },
			},
		],
		default: 'create',
	},
	projectLocator(forTask(['create', 'getAll'])),
	taskListLocator(forTask(['create', 'getAll'])),
	taskLocator(forTask(['complete', 'get', 'reopen', 'update'])),
	{
		displayName: 'Title',
		name: 'title',
		type: 'string',
		default: '',
		required: true,
		displayOptions: { show: forTask(['create']) },
		routing: { send: { type: 'body', property: 'title' } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: forTask(['create']) },
		options: taskFields,
	},
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: forTask(['update']) },
		options: [
			{
				displayName: 'Title',
				name: 'title',
				type: 'string',
				default: '',
				routing: { send: { type: 'body', property: 'title' } },
			},
			...taskFields,
		],
	},
];
