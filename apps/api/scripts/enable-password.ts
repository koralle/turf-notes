import { connectDb } from "@turf-notes/db";
import { resolveDevDbUrl } from "@turf-notes/db/dev";
import { users } from "@turf-notes/db/schema";

const url = process.env["TURSO_CONNECTION_URL"] ?? resolveDevDbUrl();
const db = connectDb(url, process.env["TURSO_AUTH_TOKEN"]);

const enabledUsers = await db
  .update(users)
  .set({ passwordSignInEnabled: true, updatedAt: new Date() })
  .returning({ id: users.id, username: users.username });

if (enabledUsers.length === 0) {
  console.error("user not found");
  process.exit(1);
}

for (const user of enabledUsers) {
  console.log(`password sign-in enabled: ${user.username ?? user.id}`);
}
