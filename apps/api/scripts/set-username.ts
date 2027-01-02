import { connectDb } from "@turf-notes/db";
import { resolveDevDbUrl } from "@turf-notes/db/dev";
import { users } from "@turf-notes/db/schema";
import { eq } from "drizzle-orm";

const url = process.env["TURSO_CONNECTION_URL"] ?? resolveDevDbUrl();
const [email, username] = process.argv.slice(2);

if (email === undefined || username === undefined) {
  console.error("usage: set-username <email> <username>");
  process.exit(1);
}

const targetEmail = email.toLowerCase();
const targetUsername = username.toLowerCase();

const db = connectDb(url, process.env["TURSO_AUTH_TOKEN"]);

const [user] = await db
  .update(users)
  .set({
    displayUsername: username,
    username: targetUsername,
    updatedAt: new Date(),
  })
  .where(eq(users.email, targetEmail))
  .returning({ username: users.username });

if (user === undefined) {
  console.error(`user not found: ${targetEmail}`);
  process.exit(1);
}

console.log(`username updated: ${targetEmail} -> ${user.username}`);
