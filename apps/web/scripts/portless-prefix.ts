import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import path from "node:path";

const git = (...args: string[]): string =>
  execFileSync("git", args, { encoding: "utf-8" }).trim();

const worktreeRoot = git("rev-parse", "--show-toplevel");
const gitDir = git("rev-parse", "--absolute-git-dir");

/**
 * メインのチェックアウトは `turf-notes.localhost` のまま、linked worktree だけ
 * `<作業ツリーのパスのハッシュ 8 桁>.turf-notes.localhost` にする。
 * 空文字を渡すと portless は prefix を付けない。
 */
if (path.resolve(gitDir) === path.join(worktreeRoot, ".git")) {
  console.log("");
} else {
  console.log(
    createHash("sha256").update(worktreeRoot).digest("hex").slice(0, 8)
  );
}
