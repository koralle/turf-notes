import { connectDb } from "@turf-notes/db";
import { resolveDevDbUrl } from "@turf-notes/db/dev";

import { createAuth } from "../src/auth/create-auth";

const url = process.env["TURSO_CONNECTION_URL"] ?? resolveDevDbUrl();

const secret =
  process.env["BETTER_AUTH_SECRET"] ??
  "dev-secret-please-change-this-value-32chars";

const baseURL = process.env["BETTER_AUTH_URL"] ?? "http://localhost:3000";

const [
  email = "me@example.com",
  username = "koralle",
  name = "koralle",
  password = "dev-password-1234",
] = process.argv.slice(2);

// 空のまま作れると、名前の無い行が UI に出る（Better Auth の name は空文字でも通る）。
if (email.trim() === "" || username.trim() === "" || name.trim() === "") {
  console.error("email と username と name は空にできません");
  process.exit(1);
}

const db = connectDb(url, process.env["TURSO_AUTH_TOKEN"]);
const auth = createAuth({ db, secret, baseURL });

const result = await auth.api.signUpEmail({
  body: { email, name, password, username },
});

console.log(
  `created: ${result.user.email} / @${result.user.username} (${result.user.id})`
);
