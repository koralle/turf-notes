import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import path from "node:path";

const git = (...args: string[]): string | undefined => {
  try {
    return execFileSync("git", args, { encoding: "utf-8" }).trim();
  } catch {
    return undefined;
  }
};

const worktreeRoot = git("rev-parse", "--show-toplevel");
const gitDir = git("rev-parse", "--absolute-git-dir");

const isLinkedWorktree = (root: string, dir: string): boolean =>
  path.resolve(dir) !== path.join(root, ".git");

const worktreeLabel = (root: string): string =>
  createHash("sha256").update(root).digest("hex").slice(0, 8);

const suppressPrefix = "";

const prefix =
  worktreeRoot === undefined ||
  gitDir === undefined ||
  !isLinkedWorktree(worktreeRoot, gitDir)
    ? suppressPrefix
    : worktreeLabel(worktreeRoot);

console.log(prefix);
