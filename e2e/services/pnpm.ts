import { execFileSync } from "node:child_process";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");

/** 起動スクリプトは短時間で終わるので同期で走らせ、出力をそのまま見せる。 */
export const runPnpm = (
  args: string[],
  env: NodeJS.ProcessEnv = process.env
): void => {
  execFileSync("pnpm", args, { cwd: root, env, stdio: "inherit" });
};
