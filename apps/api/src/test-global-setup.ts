import path from "node:path";

import { createDb } from "@turf-notes/db";
import { migrate } from "drizzle-orm/libsql/migrator";
import { GenericContainer, Wait } from "testcontainers";
import type { StartedTestContainer } from "testcontainers";

/** テスト用の libSQL。開発用（`turso dev`）と同じサーバーを Testcontainers で立てる。 */
const LIBSQL_IMAGE =
  "ghcr.io/tursodatabase/libsql-server:latest@sha256:6dd3eb276d9d3604e4a48ac4a999a2e267814732d57d7e94c04ba71482333a67";

/**
 * テスト用の libSQL を Testcontainers で立て、本番と同じマイグレーションを当てる
 * （要件 §9 品質基準の「DB 統合テスト」）。
 */

let container: StartedTestContainer | undefined;

export const setup = async (): Promise<void> => {
  container = await new GenericContainer(LIBSQL_IMAGE)
    .withExposedPorts(8080)
    .withWaitStrategy(Wait.forHttp("/health", 8080))
    .start();

  const url = `http://${container.getHost()}:${container.getMappedPort(8080)}`;
  process.env["TURSO_TEST_CONNECTION_URL"] = url;

  // マイグレーションはここで1回だけ。テストファイルごとに当てると、
  // 並列化したときに __drizzle_migrations を同時に書きに行くことになる。
  const db = createDb({ url });
  await migrate(db, {
    migrationsFolder: path.join(
      import.meta.dirname,
      "../../../packages/db/drizzle"
    ),
  });
  db.$client.close();
};

export const teardown = async (): Promise<void> => {
  await container?.stop();
};
