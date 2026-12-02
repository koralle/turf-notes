import path from "node:path";

import { createDb } from "@turf-notes/db";
import { libsqlImage } from "@turf-notes/db/dev";
import { migrate } from "drizzle-orm/libsql/migrator";
import { GenericContainer, Wait } from "testcontainers";
import type { StartedTestContainer } from "testcontainers";

let container: StartedTestContainer | undefined;

/**
 * テスト用の libSQL を Testcontainers で立て、本番と同じマイグレーションを当てる
 * （要件 §9 品質基準の「DB 統合テスト」）。イメージは開発用と同じ
 * `packages/db/compose.yaml` から読む。
 */
export const setup = async (): Promise<void> => {
  container = await new GenericContainer(libsqlImage())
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
