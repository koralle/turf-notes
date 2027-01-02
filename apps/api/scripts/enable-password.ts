import { connectDb } from "@turf-notes/db";
import { resolveDevDbUrl } from "@turf-notes/db/dev";
import { users } from "@turf-notes/db/schema";
import { eq } from "drizzle-orm";

const url = process.env["TURSO_CONNECTION_URL"] ?? resolveDevDbUrl();
const targetUsername = (process.argv[2] ?? "me").toLowerCase();

const db = connectDb(url, process.env["TURSO_AUTH_TOKEN"]);

const [enabledUser] = await db
  .update(users)
  .set({ passwordSignInEnabled: true, updatedAt: new Date() })
  .where(eq(users.username, targetUsername))
  .returning({ username: users.username });

if (enabledUser === undefined) {
  console.error(`user not found: ${targetUsername}`);
  process.exit(1);
} else {
  console.log(`password sign-in enabled: ${enabledUser.username}`);
}
