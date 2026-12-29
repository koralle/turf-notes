import { defineConfig } from "vite-plus";

export default defineConfig({
  test: {
    environment: "node",
    // ファイルごとにコンテナを起動すると遅い。
    // ファイルは並列に走るので、互いの行を消し合わないようワーカーごとに名前空間を分ける。
    globalSetup: ["./src/test-global-setup.ts"],
    setupFiles: ["./src/test-setup.ts"],
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary", "json"],
      reportOnFailure: true,
      exclude: [
        "src/test-db.ts",
        "src/test-global-setup.ts",
        "src/test-setup.ts",
      ],
    },
  },
});
