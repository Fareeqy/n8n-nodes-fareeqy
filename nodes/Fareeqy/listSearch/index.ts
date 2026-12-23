import type {
	IDataObject,
	ILoadOptionsFunctions,
	INodeListSearchItems,
	INodeListSearchResult,
} from 'n8n-workflow';
import { fareeqyApiRequest } from '../shared/transport';

const PAGE = 100;

function matches(text: unknown, filter?: string): boolean {
	if (!filter) return true;
	return String(text ?? '')
		.toLowerCase()
		.includes(filter.toLowerCase());
}

// Projects have no text filter on the API, so the list is filtered here, one
// page of 100 at a time.
export async function getProjects(
	this: ILoadOptionsFunctions,
	filter?: string,
	paginationToken?: string,
): Promise<INodeListSearchResult> {
	const offset = paginationToken ? Number(paginationToken) : 0;
	const response = await fareeqyApiRequest.call(this, 'GET', '/projects', { limit: PAGE, offset });
	const data = (response.data as IDataObject[]) ?? [];
	const meta = (response.meta as IDataObject) ?? {};

	const results: INodeListSearchItems[] = data
		.filter((project) => matches(project.name, filter))
		.map((project) => ({
			name: String(project.name),
			value: String(project.id),
			url: project.url as string | undefined,
		}));

	const next = offset + PAGE;
	return { results, paginationToken: next < Number(meta.total ?? 0) ? String(next) : undefined };
}

export async function getTaskLists(
	this: ILoadOptionsFunctions,
	filter?: string,
	paginationToken?: string,
): Promise<INodeListSearchResult> {
	const project = this.getCurrentNodeParameter('project', { extractValue: true }) as string;
	if (!project) return { results: [] };

	const offset = paginationToken ? Number(paginationToken) : 0;
	const response = await fareeqyApiRequest.call(
		this,
		'GET',
		`/projects/${encodeURIComponent(project)}/lists`,
		{ limit: PAGE, offset },
	);
	const data = (response.data as IDataObject[]) ?? [];
	const meta = (response.meta as IDataObject) ?? {};

	const results: INodeListSearchItems[] = data
		.filter((list) => matches(list.title, filter))
		.map((list) => ({
			name: String(list.title),
			value: String(list.id),
			url: list.url as string | undefined,
		}));

	const next = offset + PAGE;
	return { results, paginationToken: next < Number(meta.total ?? 0) ? String(next) : undefined };
}

// Tasks are found through the workspace search, which is Arabic-normalized and
// access-scoped. A blank filter returns nothing, so the list asks for a word.
export async function getTasks(
	this: ILoadOptionsFunctions,
	filter?: string,
): Promise<INodeListSearchResult> {
	if (!filter) return { results: [] };

	const response = await fareeqyApiRequest.call(this, 'GET', '/search', {
		q: filter,
		types: 'task',
		per_type: 25,
	});
	const results = (((response.data as IDataObject)?.results as IDataObject[]) ?? []).map(
		(task) => ({
			name: String(task.title),
			value: String(task.id),
			url: task.url as string | undefined,
		}),
	);

	return { results };
}
