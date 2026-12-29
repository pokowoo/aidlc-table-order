import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { createApp } from "./app";
import { openDatabase } from "./db";
import { createRepository } from "./repository";

const DEFAULT_DB_PATH = join(import.meta.dir, "..", "data", "table-order.sqlite");
const DEFAULT_PORT = 3000;

function readPort(value: string | undefined): number {
  if (value === undefined || value === "") return DEFAULT_PORT;
  const port = Number(value);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`PORT 값이 올바르지 않습니다: ${value}`);
  }
  return port;
}

const dbPath = process.env.DB_PATH || DEFAULT_DB_PATH;
const port = readPort(process.env.PORT);

if (dbPath !== ":memory:") mkdirSync(dirname(dbPath), { recursive: true });

const db = openDatabase(dbPath);
const app = createApp({ repository: createRepository(db), now: () => Date.now() });

app.listen(port, () => {
  console.log(`[server] http://localhost:${port} 에서 요청을 받습니다 (DB: ${dbPath})`);
});
