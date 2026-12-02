import { web } from "@e2e-dev/web";
import { defineConfig } from "e2e";
import { opencodeConsole } from "e2e/oauth/opencode-console";

import { codegen } from "./e2e/services/codegen";
import { db, e2eUser } from "./e2e/services/db";

export default defineConfig({
  // OpenCode Console のサブスクで動かす（`pnpm exec e2e login opencode-console`）。
  // Go のサブスクなら `go/deepseek-v4.1-flash` のように `go/` を付ける。
  agents: {
    default: {
      model: opencodeConsole("deepseek-v4.1-flash"),
    },
  },
  tests: "e2e/**/*.e2e.ts",
  // 使い捨て DB に `create-user` で作る開発ユーザー。宣言しておくと explore の
  // エージェントが `type_secret` でパスワードを埋められる（未宣言だとサインインで詰まる）。
  credentials: {
    me: { username: e2eUser.email, password: e2eUser.password },
  },
  // 実行ごとに使い捨ての libSQL を立てるので `pnpm db:up` は要らず、turbo を
  // 通らない `vite dev` のために Panda CSS の生成物もここで用意する。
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
            "vite",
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
