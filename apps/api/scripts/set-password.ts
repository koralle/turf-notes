import { connectDb } from "@turf-notes/db";
import { resolveDevDbUrl } from "@turf-notes/db/dev";
import { accounts, users } from "@turf-notes/db/schema";
import { hashPassword } from "better-auth/crypto";
import { and, eq } from "drizzle-orm";

const url = process.env["TURSO_CONNECTION_URL"] ?? resolveDevDbUrl();
const [email, newPassword] = process.argv.slice(2);

if (email === undefined || newPassword === undefined) {
  console.error("usage: set-password <email> <new-password>");
  process.exit(1);
}

const targetEmail = email.toLowerCase();

const db = connectDb(url, process.env["TURSO_AUTH_TOKEN"]);

const [user] = await db
  .select({ id: users.id })
  .from(users)
  .where(eq(users.email, targetEmail))
  .limit(1);

if (user === undefined) {
  console.error(`user not found: ${targetEmail}`);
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

console.log(`password updated: ${targetEmail}`);
