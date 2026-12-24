import { defineConfig } from "vite-plus";

// このパッケージは Vite で動かさない（`styled-system` の型とヘルパーを作るだけ）。
// ここにはタスクだけを置き、lint / fmt / 型検査の設定はルートの vite.config.ts に任せる。
export default defineConfig({
  run: {
    tasks: {
      // 生成物は 127 ファイルになるので、タスク既定のキャッシュに載せて復元で済ませる。
      "panda-codegen": { command: "panda codegen --max-warnings=0" },
      // テストは副作用（実 DB・生成物の読み取り）を持つのでキャッシュしない。
      test: {
        cache: false,
        command: "vp test run",
        dependsOn: ["panda-codegen"],
      },
      "test:coverage": {
        cache: false,
        command: "vp test run --coverage",
        dependsOn: ["panda-codegen"],
      },
    },
  },
});
