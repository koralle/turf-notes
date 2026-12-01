import { mkdir } from "node:fs/promises";
import path from "node:path";

import { openEnvDb } from "../src/dev";
import { runMigrations } from "../src/migrate";

const { db, url } = openEnvDb();

if (url.startsWith("file:")) {
  await mkdir(path.join(process.cwd(), ".data"), { recursive: true });
}

await runMigrations(db);

console.log(`migrated: ${url}`);
