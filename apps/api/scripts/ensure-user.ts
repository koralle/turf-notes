import { createDb } from "@turf-notes/db";
import { users } from "@turf-notes/db/schema";
import { eq } from "drizzle-orm";

import { createAuth } from "../src/auth/create-auth";

/**
 * ローカル開発用のユーザーを用意する。何度実行しても同じ結果になる。
 *
 * 既に同じメールアドレスのユーザーがいれば何もしない（パスワードも設定も上書きしない）。
 * パスワードを差し替えたいときは `set-password` を使う。
 */

const url = process.env["TURSO_CONNECTION_URL"] ?? "http://127.0.0.1:8080";

const secret =
  process.env["BETTER_AUTH_SECRET"] ??
  "dev-secret-please-change-this-value-32chars";

const baseURL = process.env["BETTER_AUTH_URL"] ?? "http://localhost:5173";

const [
  email = "me@example.com",
  name = "koralle",
  password = "dev-password-1234",
] = process.argv.slice(2);

const authToken = process.env["TURSO_AUTH_TOKEN"];
const db = createDb(authToken === undefined ? { url } : { url, authToken });

const existing = await db
  .select({ id: users.id })
  .from(users)
  .where(eq(users.email, email))
  .limit(1);

if (existing.length > 0) {
  console.log(`exists: ${email} (${existing[0]?.id})`);
} else {
  const auth = createAuth({ db, secret, baseURL });

  const result = await auth.api.signUpEmail({
    body: { email, name, password },
  });

  console.log(`created: ${result.user.email} (${result.user.id})`);
}
