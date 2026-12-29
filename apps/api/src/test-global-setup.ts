import { libsqlImage } from "@turf-notes/db/dev";
import { GenericContainer, Wait } from "testcontainers";
import type { StartedTestContainer } from "testcontainers";

let container: StartedTestContainer | undefined;

/**
 * 実物の libSQL で DB 統合テストを回す（要件 §9）。イメージは開発用と同じ
 * `packages/db/compose.yaml` から読む（ずれると開発とテストで挙動が変わるため）。
 * テストファイルは並列に走るので、ワーカーごとに名前空間を分けないと互いの行を消し合う。
 */
export const setup = async (): Promise<void> => {
  container = await new GenericContainer(libsqlImage())
    .withExposedPorts(8080, 8082)
    .withCommand([
      "/bin/sqld",
      "--enable-namespaces",
      "--admin-listen-addr",
      "0.0.0.0:8082",
    ])
    .withWaitStrategy(Wait.forHttp("/health", 8080))
    .start();

  process.env["TURSO_TEST_PORT"] = String(container.getMappedPort(8080));
  process.env["TURSO_TEST_ADMIN_URL"] =
    `http://${container.getHost()}:${container.getMappedPort(8082)}`;
};

export const teardown = async (): Promise<void> => {
  await container?.stop();
};
