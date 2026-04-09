# crewline-todo-app

A simple REST API for managing todos, built with Bun, Hono, and bun:sqlite.

## Getting started

```bash
bun install
bun run dev
```

The server starts on `http://localhost:4000`.

## Endpoints

| Method | Path          | Description       |
|--------|---------------|-------------------|
| GET    | /health       | Health check      |
| GET    | /todos        | List all todos    |
| GET    | /todos/:id    | Get a single todo |
| POST   | /todos        | Create a todo     |
| PATCH  | /todos/:id    | Update a todo     |
| DELETE | /todos/:id    | Delete a todo     |

## Running tests

```bash
bun test
```
