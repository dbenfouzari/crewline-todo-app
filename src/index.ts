import { initDb } from "./db";
import app from "./app";

initDb();

const port = parseInt(process.env.PORT || "4000", 10);

export default {
  port,
  fetch: app.fetch,
};

console.log(`Server running at http://localhost:${port}`);
