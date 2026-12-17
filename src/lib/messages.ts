import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

export type Message = { id: number; name: string; email: string; message: string; created_at: string };

/** One SQLite file, kept out of git because it holds other people's details. */
export const file = resolve(/* turbopackIgnore: true */ process.env.DATABASE_PATH ?? "data/messages.db");

let db: DatabaseSync | undefined;

function open() {
  if (db) return db;
  mkdirSync(dirname(file), { recursive: true });
  const next = new DatabaseSync(file);
  next.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
    );
    CREATE INDEX IF NOT EXISTS messages_created ON messages (created_at);
  `);
  return (db = next);
}

export function save(m: { name: string; email: string; message: string }) {
  open().prepare("INSERT INTO messages (name, email, message) VALUES (?, ?, ?)").run(m.name, m.email, m.message);
}

export function countToday() {
  const row = open()
    .prepare("SELECT count(*) AS n FROM messages WHERE created_at > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 day')")
    .get();
  return Number(row?.n ?? 0);
}

export function all() {
  return open().prepare("SELECT * FROM messages ORDER BY id DESC").all() as unknown as Message[];
}
