import type { KnipConfig } from "knip";

const config: KnipConfig = {
  tags: ["-lintignore"],
  // .pi 配下のスキル用クローンと .agents のスキル用ツールはこのリポジトリのソースではない。
  ignore: ["**/.pi/git/**", "**/.agents/**"],
  // lefthook.yaml / git hooks を entry として解析させない。
  lefthook: false,
  // knip 6.32 の TypeScript プラグインは typescript 系の依存を検出すると有効になるが、
  // typescript を devDependency に持たないパッケージでは無効のままになり、tsconfig の
  // extends / types を未使用依存として誤検出する。ここで明示的に有効化する。
  typescript: true,
  rules: {
    exports: "warn",
    types: "warn",
    nsExports: "warn",
    nsTypes: "warn",
    enumMembers: "warn",
    namespaceMembers: "warn",
    duplicates: "warn",
    catalog: "warn",
  },
  workspaces: {
    ".": {
      // React Doctor の設定（`react-doctor/api` を import する）と e2e の設定・テスト
      entry: ["doctor.config.ts", "e2e.config.ts", "e2e/**/*.e2e.ts"],
      // エージェントが `pnpm intent` で使う CLI。コードからは import しない。
      ignoreDependencies: [
        "lefthook",
        "@tanstack/intent",
        "agent-browser",
        "chrome-devtools-mcp",
        // エディタ（Zed）が LSP として起動するだけで、コードからは import しない。
        "tsrs",
      ],
    },
    "apps/api": {
      // vpx で実行するスクリプト（knip は vpx を entry と見なさない）。
      // src/index.ts は cloudflare.config.ts の entrypoint（文字列参照）。
      entry: ["scripts/*.ts", "src/index.ts"],
      vitest: { config: ["vitest.config.ts"] },
      // エージェントが `hono request` で使う CLI。コードからは import しない。
      ignoreDependencies: ["@hono/cli"],
    },
    "packages/db": {
      // vpx で実行するスクリプト（knip は vpx を entry と見なさない）
      entry: ["scripts/*.ts"],
    },
    "packages/ui": {
      // vitest.mutate.config.ts は mutator の --config からだけ読む。
      entry: ["vitest.mutate.config.ts"],
      ignoreDependencies: [
        // エージェントが `pnpm --filter @turf-notes/ui exec mutator` で回す CLI。
        "@mizchi/mutator",
      ],
    },
    "packages/domain": {
      vitest: { config: ["vitest.config.ts"] },
      // fast-check 本体は @fast-check/vitest 経由で使うので、直接は import しない。
      ignoreDependencies: ["fast-check"],
    },
    "packages/forge": {
      // Oxlint の jsPlugin は specifier 文字列で読み、ここでは直接 import しない。
      // oxlint-plugin-react-doctor のルールも名前で指定しているので、knip からは使われて
      // いないように見える。
      ignoreDependencies: [
        "@interfere/landmines",
        "@turf-notes/oxlint-plugin",
        "eslint-plugin-storybook",
        "oxlint-plugin-react-doctor",
      ],
    },
    "packages/oxlint-plugin": {
      vitest: { config: ["vitest.config.ts"] },
    },
    "apps/web": {
      // Storybook 専用の Vite 設定は main.ts からパス文字列で参照している。
      // vitest.mutate.config.ts は mutator の --config からだけ読む。
      entry: [
        "cloudflare.config.ts",
        "src/**/*.stories.tsx",
        "vitest.mutate.config.ts",
      ],
      ignoreDependencies: [
        // src/index.css の @import で読み込むリセット CSS
        "kiso.css",
        // エージェントが `pnpm --filter @turf-notes/web exec mutator` で回す CLI。
        // `vp run -r mutate` に載せると全パッケージで回って重くなるので script にしない。
        "@mizchi/mutator",
      ],
    },
  },
};

export default config;
