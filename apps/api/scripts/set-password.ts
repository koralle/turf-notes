import { connectDb } from "@turf-notes/db";
import { resolveDevDbUrl } from "@turf-notes/db/dev";
import { accounts, users } from "@turf-notes/db/schema";
import { hashPassword } from "better-auth/crypto";
import { and, eq } from "drizzle-orm";

const url = process.env["TURSO_CONNECTION_URL"] ?? resolveDevDbUrl();
const [username, newPassword] = process.argv.slice(2);

if (username === undefined || newPassword === undefined) {
  console.error("usage: set-password <username> <new-password>");
  process.exit(1);
}

const targetUsername = username.toLowerCase();

const db = connectDb(url, process.env["TURSO_AUTH_TOKEN"]);

const [user] = await db
  .select({ id: users.id })
  .from(users)
  .where(eq(users.username, targetUsername))
  .limit(1);

if (user === undefined) {
  console.error(`user not found: ${targetUsername}`);
  process.exit(1);
}

const [credentialAccount] = await db
  .update(accounts)
  .set({ password: await hashPassword(newPassword), updatedAt: new Date() })
  .where(
    and(eq(accounts.userId, user.id), eq(accounts.providerId, "credential"))
  )
  .returning({ id: accounts.id });

if (credentialAccount === undefined) {
  console.error("credential account not found");
  process.exit(1);
}

console.log(`password updated: ${targetUsername}`);
