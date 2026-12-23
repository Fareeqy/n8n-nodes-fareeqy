# n8n-nodes-fareeqy

n8n community node for [Fareeqy](https://fareeqy.com), the Arabic-first project
management workspace.

## Install

In n8n: **Settings → Community nodes → Install**, package `n8n-nodes-fareeqy`.

## Credential

**Fareeqy API** uses a company API key (`frq_api_...`):

1. Open [Settings → API keys](https://app.fareeqy.com/settings/api_keys) in Fareeqy and
   create a key. Name it `n8n`: comments and tasks it writes show that name.
2. Choose the read and write level, or pick single permissions.
3. Copy the key, which is shown once, and paste it into **API Key** in n8n. Leave
   **Base URL** as it is.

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

## Trigger

**Fareeqy Trigger** starts a workflow on one of these events: Task Created, Task
Completed, Comment Created, Majlis Topic Created. It can be limited to one project.

It registers a webhook when the workflow is activated and removes it when the
workflow is deactivated, so nothing is polled. Every delivery is signed, and a
request with a wrong or old signature is refused. Each item looks like this:

```json
{
  "event": "task.created",
  "occurred_at": "2026-08-10T09:30:00+03:00",
  "project": { "id": "prj-8f3kd", "name": "Website" },
  "actor": { "type": "user", "name": "Sara" },
  "data": { "id": "tsk-9wb7t", "title": "Design the header" }
}
```

`data` holds the full record. Only its first fields are shown here.

## Example workflow

Comment on every new task. Copy this JSON, paste it onto an empty n8n canvas, pick
your Fareeqy credential in both nodes, then activate the workflow.

```json
{
  "nodes": [
    {
      "parameters": {
        "event": "task.created",
        "options": {}
      },
      "id": "fareeqy-trigger",
      "name": "Fareeqy Trigger",
      "type": "n8n-nodes-fareeqy.fareeqyTrigger",
      "typeVersion": 1,
      "position": [
        0,
        0
      ]
    },
    {
      "parameters": {
        "resource": "comment",
        "operation": "create",
        "task": {
          "__rl": true,
          "mode": "id",
          "value": "={{ $json.data.id }}"
        },
        "content": "=Thanks, {{ $json.actor.name }}. We will start on \"{{ $json.data.title }}\" soon."
      },
      "id": "fareeqy-comment",
      "name": "Comment on the task",
      "type": "n8n-nodes-fareeqy.fareeqy",
      "typeVersion": 1,
      "position": [
        220,
        0
      ]
    }
  ],
  "connections": {
    "Fareeqy Trigger": {
      "main": [
        [
          {
            "node": "Comment on the task",
            "type": "main",
            "index": 0
          }
        ]
      ]
    }
  }
}
```

The API key needs these permissions: `account:read` (n8n's connection test uses
it), `projects:read`, `tasks:read`, `webhooks:read`, `webhooks:write` and
`comments:write`. The ready-made read and write level covers all of them.

**Avoid a loop:** a workflow that starts on Comment Created and also writes a
comment starts itself again. Put an **If** node between them that continues only
when `{{ $json.actor.type }}` is `user`.

## Develop

```sh
npm install
npm run dev     # starts n8n with this node linked
npm run lint
npm run build
```
