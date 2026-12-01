import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import path from "node:path";

const git = (...args: string[]): string =>
  execFileSync("git", args, { encoding: "utf-8" }).trim();

const worktreeRoot = git("rev-parse", "--show-toplevel");
const gitDir = path.resolve(git("rev-parse", "--absolute-git-dir"));
const isLinkedWorktree = gitDir !== path.join(worktreeRoot, ".git");
const suppressPrefix = "";

const worktreeLabel = createHash("sha256")
  .update(worktreeRoot)
  .digest("hex")
  .slice(0, 8);

console.log(isLinkedWorktree ? worktreeLabel : suppressPrefix);
