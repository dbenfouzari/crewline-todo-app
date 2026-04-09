import { Database } from "bun:sqlite";

export interface Todo {
  id: string;
  title: string;
  completed: number;
  created_at: string;
}

let db: Database;

export function initDb(database?: Database): Database {
  db = database ?? new Database("todos.db");

  db.run(`
    CREATE TABLE IF NOT EXISTS todos (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      completed INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    )
  `);

  return db;
}

export function getDb(): Database {
  if (!db) {
    throw new Error("Database not initialized. Call initDb() first.");
  }
  return db;
}

export function getTodos(): Todo[] {
  const stmt = getDb().query("SELECT * FROM todos ORDER BY created_at DESC");
  return stmt.all() as Todo[];
}

export function getTodoById(id: string): Todo | null {
  const stmt = getDb().query("SELECT * FROM todos WHERE id = ?");
  return (stmt.get(id) as Todo) ?? null;
}

export function createTodo(title: string): Todo {
  const id = crypto.randomUUID();
  const created_at = new Date().toISOString();

  const stmt = getDb().query(
    "INSERT INTO todos (id, title, completed, created_at) VALUES (?, ?, 0, ?) RETURNING *"
  );

  return stmt.get(id, title, created_at) as Todo;
}

export function updateTodo(
  id: string,
  fields: { title?: string; completed?: boolean }
): Todo | null {
  const existing = getTodoById(id);
  if (!existing) return null;

  const title = fields.title ?? existing.title;
  const completed =
    fields.completed !== undefined
      ? fields.completed
        ? 1
        : 0
      : existing.completed;

  const stmt = getDb().query(
    "UPDATE todos SET title = ?, completed = ? WHERE id = ? RETURNING *"
  );

  return stmt.get(title, completed, id) as Todo;
}

export function deleteTodo(id: string): boolean {
  const existing = getTodoById(id);
  if (!existing) return false;

  getDb().run("DELETE FROM todos WHERE id = ?", [id]);
  return true;
}
