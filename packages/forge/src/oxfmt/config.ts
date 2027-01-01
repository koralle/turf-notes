import { defineConfig } from "oxfmt";
import ultracite from "ultracite/oxfmt";

export const fmtConfig = defineConfig({
  ...ultracite,
  ignorePatterns: [
    ...(ultracite.ignorePatterns ?? []),
    // エージェントの実行時状態とスキル配置物。リポジトリの整形対象ではない
    "**/.agents/**",
    "**/.pi/**",
    // デザイン検討用のモックアップ／スクリーンショットは手で整えた成果物なので整形しない
    "**/design/mockups/**",
    "**/design/screens/**",
    // skills CLI が生成するロックファイル（手で整形しない）
    "skills-lock.json",
    // Impeccable が生成する行指向のデザインマップ（整形すると行が連結される）
    "DESIGN.md",
    // テストの入力フィクスチャ。表の詰め方や単一改行など変換前の Markdown を保つ。
    "**/fixtures/**/*.md",
  ],
});
