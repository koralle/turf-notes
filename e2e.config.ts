import { web } from "@e2e-dev/web";
import { gateway } from "ai";
import { defineConfig } from "e2e";

import { codegen } from "./e2e/services/codegen";
import { db, e2eUser } from "./e2e/services/db";

export default defineConfig({
  // Vercel AI Gateway 経由で動かす（`AI_GATEWAY_API_KEY` か Vercel OIDC が要る）。
  agents: {
    default: {
      model: gateway("deepseek/deepseek-v4.1-flash-1214"),
    },
  },
  tests: "e2e/**/*.e2e.ts",
  // 使い捨て DB に `create-user` で作る開発ユーザー。宣言しておくと explore の
  // エージェントが `type_secret` でパスワードを埋められる（未宣言だとサインインで詰まる）。
  credentials: {
    me: { username: e2eUser.username, password: e2eUser.password },
  },
  // 実行ごとに使い捨ての libSQL を立てるので `pnpm db:up` は要らず、`vp dev` の
  // 起動前に Panda CSS の生成物もここで用意する。
  services: { db, codegen },
  // ポートは 0 で空きを取る（`{port}` が args / env に展開される）。worktree を並べても
  // 衝突しない。vite の設定は `PORTLESS_URL` を `BETTER_AUTH_URL`（サインインの
  // オリジン）に使うので、ブラウザが開くのと同じホストで渡す。
  targets: [
    {
      engine: web(),
      app: {
        url: "http://127.0.0.1:0",
        command: {
          executable: "pnpm",
          args: [
            "--filter",
            "@turf-notes/web",
            "exec",
            "vp",
            "dev",
            "--host",
            "127.0.0.1",
            "--port",
            "{port}",
          ],
          env: { PORTLESS_URL: "http://127.0.0.1:{port}" },
          log: ".e2e/logs/app.log",
        },
      },
    },
  ],
});
