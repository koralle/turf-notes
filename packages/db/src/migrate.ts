import path from "node:path";

import { migrate } from "drizzle-orm/libsql/migrator";

import type { AppDb } from "./client";

const migrationsFolder = path.join(import.meta.dirname, "../drizzle");

export const runMigrations = async (db: AppDb): Promise<void> => {
  await migrate(db, { migrationsFolder });
};
