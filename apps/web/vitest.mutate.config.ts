import { defineConfig } from "vitest/config";

/**
 * mutation test（@mizchi/mutator）用の設定。
 * mutator はテストの横に自分の setup を差し込むが、それはブラウザのプロジェクトに読み込めない。
 * 対象を node の unit だけで見るために、ここでは unit 相当の 1 プロジェクトだけを定義する。
 */
export default defineConfig({
  test: {
    environment: "node",
    exclude: ["src/**/*.browser.test.ts"],
    include: ["src/**/*.test.ts"],
  },
});
