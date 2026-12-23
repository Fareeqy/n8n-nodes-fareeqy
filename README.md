# n8n-nodes-fareeqy

n8n community node for [Fareeqy](https://fareeqy.com), the Arabic-first project
management workspace.

## Install

In n8n: **Settings → Community nodes → Install**, package `n8n-nodes-fareeqy`.

## Credential

**Fareeqy API**: a company API key (`frq_api_...`) from Fareeqy → Settings → API keys.

## Operations

| Resource | Operations |
|---|---|
| Task | Create, Get, Get Many (in a task list), Update, Complete, Reopen |
| Comment | Create (on a task) |
| Majlis Topic | Create |
| Event | Create |
| Project | Get Many |
| Workspace | Search |

Projects, task lists and tasks can be picked from a list, pasted as a Fareeqy link,
or given by ID (`prj-`, `lst-`, `tsk-`). The node is usable as an AI agent tool.

## Develop

```sh
npm install
npm run dev     # starts n8n with this node linked
npm run lint
npm run build
```
