import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { getProjects, getTaskLists, getTasks } from './listSearch';
import { taskDescription } from './resources/task';
import {
	commentDescription,
	discussionDescription,
	eventDescription,
	projectDescription,
	searchDescription,
} from './resources/other';

export class Fareeqy implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Fareeqy',
		name: 'fareeqy',
		icon: { light: 'file:../../icons/fareeqy.svg', dark: 'file:../../icons/fareeqy.svg' },
		group: ['output'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Create tasks, comments, events and majlis topics in Fareeqy (فريقي)',
		defaults: { name: 'Fareeqy' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'fareeqyApi', required: true }],
		requestDefaults: {
			baseURL: '={{$credentials.baseUrl}}',
			headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Comment', value: 'comment' },
					{ name: 'Event', value: 'event' },
					{ name: 'Majlis Topic', value: 'discussion' },
					{ name: 'Project', value: 'project' },
					{ name: 'Task', value: 'task' },
					{ name: 'Workspace', value: 'workspace' },
				],
				default: 'task',
			},
			...taskDescription,
			...commentDescription,
			...discussionDescription,
			...eventDescription,
			...projectDescription,
			...searchDescription,
		],
	};

	methods = {
		listSearch: { getProjects, getTaskLists, getTasks },
	};
}
