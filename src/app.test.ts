import { describe, it, expect, beforeEach } from "bun:test";
import { Database } from "bun:sqlite";
import { initDb } from "./db";
import app from "./app";

function request(method: string, path: string, body?: unknown) {
  const init: RequestInit = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (body) {
    init.body = JSON.stringify(body);
  }
  return app.request(path, init);
}

describe("Todo API", () => {
  beforeEach(() => {
    // Fresh in-memory database for each test
    const db = new Database(":memory:");
    initDb(db);
  });

  describe("GET /health", () => {
    it("should return ok status", async () => {
      const res = await request("GET", "/health");
      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json).toEqual({ status: "ok" });
    });
  });

  describe("POST /todos", () => {
    it("should create a new todo", async () => {
      const res = await request("POST", "/todos", { title: "Buy groceries" });
      expect(res.status).toBe(201);

      const todo = await res.json();
      expect(todo.title).toBe("Buy groceries");
      expect(todo.completed).toBe(0);
      expect(todo.id).toBeDefined();
      expect(todo.created_at).toBeDefined();
    });

    it("should return 400 when title is missing", async () => {
      const res = await request("POST", "/todos", {});
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toBeDefined();
    });

    it("should return 400 when title is empty string", async () => {
      const res = await request("POST", "/todos", { title: "" });
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toBeDefined();
    });

    it("should return 400 when title is only whitespace", async () => {
      const res = await request("POST", "/todos", { title: "   " });
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toBeDefined();
    });

    it("should return 400 when title is not a string", async () => {
      const res = await request("POST", "/todos", { title: 123 });
      expect(res.status).toBe(400);
      const json = await res.json();
      expect(json.error).toBeDefined();
    });

    it("should trim whitespace from title", async () => {
      const res = await request("POST", "/todos", { title: "  Buy milk  " });
      expect(res.status).toBe(201);
      const todo = await res.json();
      expect(todo.title).toBe("Buy milk");
    });
  });

  describe("GET /todos", () => {
    it("should return an empty list initially", async () => {
      const res = await request("GET", "/todos");
      expect(res.status).toBe(200);
      const todos = await res.json();
      expect(todos).toEqual([]);
    });

    it("should return all created todos", async () => {
      await request("POST", "/todos", { title: "First" });
      await request("POST", "/todos", { title: "Second" });

      const res = await request("GET", "/todos");
      const todos = await res.json();
      expect(todos).toHaveLength(2);
    });
  });

  describe("GET /todos/:id", () => {
    it("should return a single todo", async () => {
      const createRes = await request("POST", "/todos", {
        title: "Test todo",
      });
      const created = await createRes.json();

      const res = await request("GET", `/todos/${created.id}`);
      expect(res.status).toBe(200);

      const todo = await res.json();
      expect(todo.id).toBe(created.id);
      expect(todo.title).toBe("Test todo");
    });

    it("should return 404 for non-existent todo", async () => {
      const res = await request("GET", "/todos/non-existent-id");
      expect(res.status).toBe(404);
    });
  });

  describe("PATCH /todos/:id", () => {
    it("should update the title", async () => {
      const createRes = await request("POST", "/todos", {
        title: "Old title",
      });
      const created = await createRes.json();

      const res = await request("PATCH", `/todos/${created.id}`, {
        title: "New title",
      });
      expect(res.status).toBe(200);

      const todo = await res.json();
      expect(todo.title).toBe("New title");
    });

    it("should mark a todo as completed", async () => {
      const createRes = await request("POST", "/todos", {
        title: "Complete me",
      });
      const created = await createRes.json();

      const res = await request("PATCH", `/todos/${created.id}`, {
        completed: true,
      });
      expect(res.status).toBe(200);

      const todo = await res.json();
      expect(todo.completed).toBe(1);
    });

    it("should return 404 for non-existent todo", async () => {
      const res = await request("PATCH", "/todos/non-existent-id", {
        title: "Nope",
      });
      expect(res.status).toBe(404);
    });
  });

  describe("DELETE /todos/:id", () => {
    it("should delete a todo", async () => {
      const createRes = await request("POST", "/todos", {
        title: "Delete me",
      });
      const created = await createRes.json();

      const res = await request("DELETE", `/todos/${created.id}`);
      expect(res.status).toBe(200);

      const getRes = await request("GET", `/todos/${created.id}`);
      expect(getRes.status).toBe(404);
    });

    it("should return 404 for non-existent todo", async () => {
      const res = await request("DELETE", "/todos/non-existent-id");
      expect(res.status).toBe(404);
    });
  });
});
