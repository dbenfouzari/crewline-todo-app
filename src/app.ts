import { Hono } from "hono";
import {
  getTodos,
  getTodoById,
  createTodo,
  updateTodo,
  deleteTodo,
} from "./db";

const app = new Hono();

// Health check
app.get("/health", (c) => {
  return c.json({ status: "ok" });
});

// List all todos
app.get("/todos", (c) => {
  const todos = getTodos();
  return c.json(todos);
});

// Get a single todo
app.get("/todos/:id", (c) => {
  const id = c.req.param("id");
  const todo = getTodoById(id);

  if (!todo) {
    return c.json({ error: "Todo not found" }, 404);
  }

  return c.json(todo);
});

// Create a new todo
app.post("/todos", async (c) => {
  const body = await c.req.json();

  if (typeof body.title !== "string" || body.title.trim() === "") {
    return c.json({ error: "Title is required and must be a non-empty string" }, 400);
  }

  const todo = createTodo(body.title.trim());
  return c.json(todo, 201);
});

// Update a todo
app.patch("/todos/:id", async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();

  const todo = updateTodo(id, {
    title: body.title,
    completed: body.completed,
  });

  if (!todo) {
    return c.json({ error: "Todo not found" }, 404);
  }

  return c.json(todo);
});

// Delete a todo
app.delete("/todos/:id", (c) => {
  const id = c.req.param("id");
  const deleted = deleteTodo(id);

  if (!deleted) {
    return c.json({ error: "Todo not found" }, 404);
  }

  return c.json({ success: true });
});

export default app;
