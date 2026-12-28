import path from "node:path";

import { createDb } from "@turf-notes/db";
import { migrate } from "drizzle-orm/libsql/migrator";

/**
 * テストファイルは並列に走るので、ワーカーごとに名前空間を分けないと互いの行を
 * 消し合う。同じ名前空間を使うファイルは同時に走らないので、これで足りる。
 */
const namespace = `test-${process.env["VITEST_POOL_ID"] ?? "1"}`;
const port = process.env["TURSO_TEST_PORT"];
const adminUrl = process.env["TURSO_TEST_ADMIN_URL"];

if (port === undefined || adminUrl === undefined) {
  throw new Error(
    "テスト用 libSQL の環境変数が無い。globalSetup が起動していない。"
  );
}

const response = await fetch(`${adminUrl}/v1/namespaces/${namespace}/create`, {
  body: "{}",
  headers: { "content-type": "application/json" },
  method: "POST",
});

const body = await response.text();

if (
  !response.ok &&
  !(response.status === 400 && body.includes("already exists"))
) {
  throw new Error(
    `libSQL の名前空間 ${namespace} を作れない: ${response.status} ${body}`
  );
}

// libSQL の名前空間は Host ヘッダで決まるが、*.localhost は macOS と GitHub の
// ホストランナーでループバックに解決されるため、DNS の設定なしで分けられる。
const url = `http://${namespace}.localhost:${port}`;

process.env["TURSO_TEST_CONNECTION_URL"] = url;

const db = createDb({ url });

await migrate(db, {
  migrationsFolder: path.join(
    import.meta.dirname,
    "../../../packages/db/drizzle"
  ),
});

db.$client.close();
