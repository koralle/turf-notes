import { mkdir } from "node:fs/promises";
import path from "node:path";

import { migrate } from "drizzle-orm/libsql/migrator";

import { createDb } from "../src/client";
import { resolveDevDbUrl } from "../src/dev";

const url = process.env["TURSO_CONNECTION_URL"] ?? resolveDevDbUrl();
const authToken = process.env["TURSO_AUTH_TOKEN"];

if (url.startsWith("file:")) {
  await mkdir(path.join(process.cwd(), ".data"), { recursive: true });
}

const db = createDb(authToken === undefined ? { url } : { url, authToken });

await migrate(db, {
  migrationsFolder: path.join(import.meta.dirname, "../drizzle"),
});

console.log(`migrated: ${url}`);
