import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createClient, type Client } from "@libsql/client";

export type Message = { id: number; name: string; email: string; message: string; created_at: string };

// The live site uses Turso. Anywhere without its address uses a local SQLite file,
// kept out of git because it holds other people's details.
const remote = process.env.TURSO_DATABASE_URL;
const file = resolve(/* turbopackIgnore: true */ process.env.DATABASE_PATH ?? "data/messages.db");
export const where = remote ? "the live database" : file;

let ready: Promise<Client> | undefined;

async function connect() {
  if (!remote) mkdirSync(dirname(file), { recursive: true });
  const db = createClient(remote ? { url: remote, authToken: process.env.TURSO_AUTH_TOKEN } : { url: `file:${file}` });
  await db.batch(
    [
      `CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
      )`,
      "CREATE INDEX IF NOT EXISTS messages_created ON messages (created_at)",
    ],
    "write",
  );
  return db;
}

// Connect once, but try again on the next message if that failed.
const open = () =>
  (ready ??= connect().catch((e) => {
    ready = undefined;
    throw e;
  }));

export async function save(m: { name: string; email: string; message: string }) {
  const db = await open();
  await db.execute({ sql: "INSERT INTO messages (name, email, message) VALUES (?, ?, ?)", args: [m.name, m.email, m.message] });
}

export async function countToday() {
  const db = await open();
  const { rows } = await db.execute("SELECT count(*) AS n FROM messages WHERE created_at > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 day')");
  return Number(rows[0].n);
}

export async function all() {
  const db = await open();
  return (await db.execute("SELECT * FROM messages ORDER BY id DESC")).rows as unknown as Message[];
}
