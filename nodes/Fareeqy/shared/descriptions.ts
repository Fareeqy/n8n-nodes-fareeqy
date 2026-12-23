import type { INodeProperties } from 'n8n-workflow';

// Every Fareeqy record carries a ref (prj-, lst-, tsk-) that names it on its own,
// and its page URL ends in that ref. So each locator takes a pick from a list,
// a pasted link, or the ref itself.
function refLocator(
	displayName: string,
	name: string,
	prefix: string,
	searchListMethod: string,
	extra: Partial<INodeProperties> = {},
): INodeProperties {
	return {
		displayName,
		name,
		type: 'resourceLocator',
		default: { mode: 'list', value: '' },
		required: true,
		modes: [
			{
				displayName: 'From List',
				name: 'list',
				type: 'list',
				placeholder: `Select a ${displayName.toLowerCase()}...`,
				typeOptions: { searchListMethod, searchable: true },
			},
			{
				displayName: 'By URL',
				name: 'url',
				type: 'string',
				placeholder: `e.g. https://app.fareeqy.com/.../${prefix}-ab12c`,
				extractValue: { type: 'regex', regex: `(${prefix}-[0-9a-zA-Z]{5,12})` },
				validation: [
					{
						type: 'regex',
						properties: {
							regex: `.*${prefix}-[0-9a-zA-Z]{5,12}.*`,
							errorMessage: `Not a Fareeqy ${displayName.toLowerCase()} link`,
						},
					},
				],
			},
			{
				displayName: 'By ID',
				name: 'id',
				type: 'string',
				placeholder: `e.g. ${prefix}-ab12c`,
				validation: [
					{
						type: 'regex',
						properties: {
							regex: `${prefix}-[0-9a-zA-Z]{5,12}`,
							errorMessage: `Not a ${displayName.toLowerCase()} ID (${prefix}-...)`,
						},
					},
				],
			},
		],
		...extra,
	} as INodeProperties;
}

export const projectLocator = (show: Record<string, string[]>): INodeProperties =>
	refLocator('Project', 'project', 'prj', 'getProjects', { displayOptions: { show } });

export const taskListLocator = (show: Record<string, string[]>): INodeProperties =>
	refLocator('Task List', 'taskList', 'lst', 'getTaskLists', {
		displayOptions: { show },
		description: 'Pick the project first, then its task list',
	});

export const taskLocator = (show: Record<string, string[]>): INodeProperties =>
	refLocator('Task', 'task', 'tsk', 'getTasks', {
		displayOptions: { show },
		description: 'Type a word from the task title to search for it',
	});

// The fields a task create and a task update share. Due date takes a day, or a
// day and a time read in the company's time zone.
export const taskFields: INodeProperties[] = [
	{
		displayName: 'Notes',
		name: 'notes',
		type: 'string',
		typeOptions: { rows: 4 },
		default: '',
		description: 'Markdown or plain text',
		routing: { send: { type: 'body', property: 'notes' } },
	},
	{
		displayName: 'Due Date',
		name: 'due_at',
		type: 'string',
		default: '',
		placeholder: 'e.g. 2026-07-20 or 2026-07-20T14:00',
		description: 'A day, or a day and a time. A time with no offset is read in the company time zone.',
		routing: { send: { type: 'body', property: 'due_at' } },
	},
	{
		displayName: 'Assignee Email',
		name: 'assignee_email',
		type: 'string',
		placeholder: 'name@example.com',
		default: '',
		description: 'Email of a member who can be assigned in this project',
		routing: { send: { type: 'body', property: 'assignee_email' } },
	},
	{
		displayName: 'Repeat',
		name: 'recurrence',
		type: 'options',
		default: 'none',
		options: [
			{ name: 'Daily', value: 'daily' },
			{ name: 'Every Working Day', value: 'workdays' },
			{ name: 'Monthly', value: 'monthly' },
			{ name: 'No Repeat', value: 'none' },
			{ name: 'Weekly', value: 'weekly' },
			{ name: 'Yearly', value: 'yearly' },
		],
		routing: { send: { type: 'body', property: 'recurrence' } },
	},
];

// Every answer from /api/v1 is { data } or { data, meta }; n8n gets the records.
export const unwrap = {
	postReceive: [{ type: 'rootProperty' as const, properties: { property: 'data' } }],
};

// A routing URL reads $parameter raw: a locator's regex extractValue is NOT
// applied there, so a pasted link would land whole in the path. Pull the ref out
// of whatever was given (a picked ID, a link, a typed ref) before it reaches it.
const PREFIX: Record<string, string> = { project: 'prj', taskList: 'lst', task: 'tsk' };

export const ref = (name: string): string => {
	const prefix = PREFIX[name];
	return `{{ toPathSegment((String($parameter.${name}).match(/${prefix}-[0-9a-zA-Z]{5,12}/) || [$parameter.${name}])[0]) }}`;
};
