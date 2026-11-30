import { spawn, spawnSync } from "node:child_process";
import type { ChildProcess } from "node:child_process";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";

/**
 * `pnpm dev` の本体。ローカル開発に必要なものを 1 コマンドで立ち上げる。
 *
 * 1. worktree の絶対パスから Vite と Turso のポートを決める（同じ worktree なら毎回同じ番号）
 * 2. `turso dev` を起動し、`/health` が返るまで待つ
 * 3. `.dev.vars` の `TURSO_CONNECTION_URL` と `BETTER_AUTH_URL` だけを書き換える
 * 4. マイグレーションと開発用ユーザーの用意
 * 5. `vite dev`（api はその中の auxiliary worker）を起動し、Ctrl+C でまとめて止める
 */

const root = path.resolve(import.meta.dirname, "..");
const apiRoot = path.join(root, "apps/api");
const webRoot = path.join(root, "apps/web");
const dataDir = path.join(root, ".data");
const dbFile = path.join(dataDir, "local.db");

const TURSO_PORT_BASE = 8080;
const VITE_PORT_BASE = 5173;
const PORT_SEARCH_LIMIT = 100;

// worktree ごとに別のポート帯になるよう、パスのハッシュをずらし量にする。
const offset = createHash("sha256").update(root).digest().readUInt16BE(0) % 500;

/** `0.0.0.0` で listen できるかを見る（sqld と同じ条件で判定する）。 */
const isPortFree = async (port: number): Promise<boolean> => {
  const server = createServer();

  server.listen({ host: "0.0.0.0", port });

  try {
    await once(server, "listening");

    return true;
  } catch {
    return false;
  } finally {
    if (server.listening) {
      server.close();
    }
  }
};

/** 基本の番号から順に、空いている番号を返す。 */
const pickPort = async (base: number, label: string): Promise<number> => {
  const attempt = async (port: number): Promise<number> => {
    if (port >= base + PORT_SEARCH_LIMIT) {
      throw new Error(`${label}: no free port from ${String(base)}`);
    }

    if (await isPortFree(port)) {
      return port;
    }

    return await attempt(port + 1);
  };

  return await attempt(base);
};

const requireCommand = (command: string, hint: string): void => {
  const result = spawnSync(command, ["--version"], { stdio: "ignore" });

  if (result.error !== undefined) {
    throw new Error(`${command} not found on PATH. ${hint}`);
  }
};

/** `.dev.vars` の下敷き。無ければ `.dev.vars.example`、それも無ければ空から始める。 */
const devVarsSource = (directory: string): readonly string[] => {
  const file = path.join(directory, ".dev.vars");
  const example = path.join(directory, ".dev.vars.example");

  if (existsSync(file)) {
    return readFileSync(file, "utf-8").split("\n");
  }

  if (existsSync(example)) {
    return readFileSync(example, "utf-8").split("\n");
  }

  return [];
};

/** `.dev.vars` の指定キーだけを書き換える。他のキーとコメントはそのまま残す。 */
const upsertDevVars = (
  directory: string,
  values: Record<string, string>
): void => {
  const pending = new Map(Object.entries(values));

  const lines = devVarsSource(directory).map((line) => {
    const separator = line.indexOf("=");

    if (separator === -1 || line.trimStart().startsWith("#")) {
      return line;
    }

    const key = line.slice(0, separator).trim();
    const value = pending.get(key);

    if (value === undefined) {
      return line;
    }

    pending.delete(key);

    return `${key}=${value}`;
  });

  // 元ファイルの末尾が改行で終わっていなければ補う。
  while (lines.at(-1) === "") {
    lines.pop();
  }

  for (const [key, value] of pending) {
    lines.push(`${key}=${value}`);
  }

  const file = path.join(directory, ".dev.vars");

  writeFileSync(file, `${lines.join("\n")}\n`);
  console.log(`  .dev.vars  ${path.relative(root, file)}`);
};

const run = async (
  args: readonly string[],
  env: NodeJS.ProcessEnv
): Promise<void> => {
  const child = spawn("pnpm", args, {
    cwd: root,
    env: { ...process.env, ...env },
    stdio: "inherit",
  });

  const [code, signal] = (await once(child, "exit")) as [
    number | null,
    NodeJS.Signals | null,
  ];

  if (code !== 0) {
    throw new Error(
      `pnpm ${args.join(" ")} failed (${signal ?? `exit ${String(code)}`})`
    );
  }
};

/** `turso dev` は sqld を起動してから listen する。`/health` が 200 を返すまで待つ。 */
const waitForTurso = async (
  port: number,
  child: ChildProcess
): Promise<void> => {
  const deadline = Date.now() + 30_000;

  const attempt = async (): Promise<void> => {
    if (child.exitCode !== null) {
      throw new Error(`turso dev exited with code ${String(child.exitCode)}`);
    }

    try {
      const response = await fetch(`http://127.0.0.1:${String(port)}/health`);

      if (response.ok) {
        return;
      }
    } catch {
      // まだ listen していない。
    }

    if (Date.now() >= deadline) {
      throw new Error(`turso dev did not become ready on port ${String(port)}`);
    }

    await delay(200);

    await attempt();
  };

  await attempt();
};

const logLines = (name: string, chunk: Buffer): void => {
  for (const line of chunk.toString().split("\n")) {
    if (line.length > 0) {
      console.log(`[${name}] ${line}`);
    }
  }
};

const main = async (): Promise<void> => {
  requireCommand(
    "turso",
    "Install it with mise (`mise install` reads mise.toml) or see https://docs.turso.tech/cli/installation"
  );
  requireCommand(
    "sqld",
    "`turso dev` starts sqld from PATH. Install libsql-server (`mise install` reads mise.toml)"
  );

  const tursoPort = await pickPort(TURSO_PORT_BASE + offset, "turso dev");
  const vitePort = await pickPort(VITE_PORT_BASE + offset, "vite dev");

  const tursoUrl = `http://127.0.0.1:${String(tursoPort)}`;
  const appUrl = `http://localhost:${String(vitePort)}`;

  mkdirSync(dataDir, { recursive: true });

  const turso = spawn(
    "turso",
    ["dev", "--db-file", dbFile, "--port", String(tursoPort)],
    { cwd: root, stdio: ["ignore", "pipe", "pipe"] }
  );

  turso.stdout.on("data", (chunk: Buffer) => {
    logLines("turso", chunk);
  });
  turso.stderr.on("data", (chunk: Buffer) => {
    logLines("turso", chunk);
  });

  let web: ChildProcess | undefined;

  const shutdown = (code: number): void => {
    web?.kill("SIGTERM");
    turso.kill("SIGTERM");
    process.exit(code);
  };

  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.on(signal, () => {
      shutdown(0);
    });
  }

  try {
    await waitForTurso(tursoPort, turso);

    const devVars = {
      BETTER_AUTH_URL: appUrl,
      TURSO_CONNECTION_URL: tursoUrl,
    };

    console.log("preparing local environment:");
    upsertDevVars(apiRoot, devVars);
    upsertDevVars(webRoot, devVars);

    await run(["--filter", "@turf-notes/web", "panda:codegen"], devVars);
    await run(["--filter", "@turf-notes/db", "migrate"], devVars);
    await run(["--filter", "@turf-notes/api", "ensure-user"], devVars);

    console.log(
      [
        "",
        `  web    ${appUrl}`,
        `  turso  ${tursoUrl} (${path.relative(root, dbFile)})`,
        "",
      ].join("\n")
    );

    web = spawn(
      "pnpm",
      [
        "--filter",
        "@turf-notes/web",
        "exec",
        "vite",
        "dev",
        "--port",
        String(vitePort),
        "--strictPort",
      ],
      { cwd: root, env: { ...process.env, ...devVars }, stdio: "inherit" }
    );

    web.on("exit", (code) => {
      shutdown(code ?? 0);
    });

    turso.on("exit", (code) => {
      if (code !== 0) {
        console.error(`turso dev exited with code ${String(code)}`);
        shutdown(code ?? 1);
      }
    });
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    shutdown(1);
  }
};

await main();
