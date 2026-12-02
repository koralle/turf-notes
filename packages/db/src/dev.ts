import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";

import { connectDb } from "./client";

const composeFile = path.resolve(import.meta.dirname, "../compose.yaml");
const libsqlService = "turso";
const libsqlContainerPort = 8080;

/** compose.yaml の `turso` サービスからイメージ名を拾う。 */
export const parseLibsqlImage = (compose: string): string => {
  const image = /^\s+turso:\s*\n\s+image:\s*(?<image>\S+)/mu.exec(compose)
    ?.groups?.["image"];

  if (image === undefined) {
    throw new Error("compose.yaml の turso に image が書かれていません");
  }

  return image;
};

/** Testcontainers で立てるときのイメージ。`compose.yaml` を単一の出所にする。 */
export const libsqlImage = (): string =>
  parseLibsqlImage(readFileSync(composeFile, "utf-8"));

const worktreeRoot = (): string =>
  execFileSync("git", ["rev-parse", "--show-toplevel"], {
    encoding: "utf-8",
  }).trim();

const worktreeFingerprint = (): string =>
  createHash("sha256").update(worktreeRoot()).digest("hex").slice(0, 8);

export const devDbProjectName = (): string =>
  `turf-notes-db-${worktreeFingerprint()}`;

export const runDevDbCompose = (...composeArgs: string[]): string =>
  execFileSync(
    "docker",
    [
      "compose",
      "--file",
      composeFile,
      "--project-name",
      devDbProjectName(),
      ...composeArgs,
    ],
    { encoding: "utf-8" }
  );

const publishedAddress = (): string => {
  try {
    return runDevDbCompose(
      "port",
      libsqlService,
      String(libsqlContainerPort)
    ).trim();
  } catch (error) {
    throw new Error(
      "ローカルの libSQL に接続できません。先に `pnpm db:up` で起動してください。",
      { cause: error }
    );
  }
};

export const resolveDevDbUrl = (): string => `http://${publishedAddress()}`;

export const openEnvDb = () => {
  const url = process.env["TURSO_CONNECTION_URL"] ?? resolveDevDbUrl();

  return { db: connectDb(url, process.env["TURSO_AUTH_TOKEN"]), url };
};

/** ローカルで動かしている DB（ループバックか `file:`）だけを開発用とみなす。 */
export const isLocalDbUrl = (value: string): boolean =>
  value.startsWith("file:") ||
  /^https?:\/\/(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?(?:\/|$)/iu.test(
    value
  );
