import { createPandaPlugin } from "@pandacss/eslint-plugin";

// Oxlint の JS プラグインは 1 プロセス 1 つの Panda プロジェクトしか読めない。
// cwd をパッケージにしないと、include の相対パスがリポジトリルート基準で解決される。
export const createPandaOxlintPlugin = async (packageDir: string) => {
  const { rules } = await createPandaPlugin({
    cwd: packageDir,
    configPath: "panda.config.ts",
  });

  return { meta: { name: "@pandacss" }, rules };
};
