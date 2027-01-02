import { libsqlImage } from "@turf-notes/db/dev";
import { apiDevVars, setApiDevVar } from "@turf-notes/db/dev-vars";
import { defineService } from "e2e";
import { GenericContainer, Wait } from "testcontainers";

import { runPnpm } from "./pnpm";

const libsqlPort = 8080;

/**
 * e2e がサインインに使う開発ユーザー。`e2e.config.ts` の `credentials` と
 * `create-user` の引数で同じ値を使う（片方だけ変えるとサインインできなくなる）。
 */
export const e2eUser = {
  email: "me@example.com",
  name: "koralle",
  password: process.env["E2E_USER_ME_PASSWORD"] ?? "dev-password-1234",
  username: "koralle",
} as const;

/**
 * e2e 専用の使い捨て libSQL を立て、マイグレーションと開発ユーザー作成まで済ませる。
 * 起動スクリプトをそのまま使うので、`pnpm db:up` / `dev:setup` と同じ定義で揃う。
 *
 * 接続先は `apps/api/.dev.vars` を書き換えて渡す（worker の env は `.dev.vars` が
 * 正で、`vite.config.ts` の vars では上書きできないため）。実行後に元へ戻す。
 * 同じ worktree で `pnpm dev` と同時に走らせると、この書き換えが競合する。
 */
export const db = defineService({
  async *start() {
    const container = await new GenericContainer(libsqlImage())
      .withExposedPorts(libsqlPort)
      .withWaitStrategy(Wait.forHttp("/health", libsqlPort))
      .start();

    const url = `http://${container.getHost()}:${container.getMappedPort(libsqlPort)}`;
    const previous = apiDevVars()["TURSO_CONNECTION_URL"];
    const env = { ...process.env, TURSO_CONNECTION_URL: url };

    setApiDevVar("TURSO_CONNECTION_URL", url);

    try {
      runPnpm(["--filter", "@turf-notes/db", "migrate"], env);
      runPnpm(
        [
          "--filter",
          "@turf-notes/api",
          "create-user",
          e2eUser.email,
          e2eUser.username,
          e2eUser.name,
          e2eUser.password,
        ],
        env
      );

      yield { url };
    } finally {
      if (previous !== undefined) {
        setApiDevVar("TURSO_CONNECTION_URL", previous);
      }

      await container.stop();
    }
  },
});
