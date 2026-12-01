import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import { connectDb } from "../src/client";
import { devDbProjectName, resolveDevDbUrl, runDevDbCompose } from "../src/dev";
import { runMigrations } from "../src/migrate";

const apiDevVarsFile = path.resolve(
  import.meta.dirname,
  "../../../apps/api/.dev.vars"
);

const apiDevVarsTemplate = `${apiDevVarsFile}.example`;

const connectionUrlKey = "TURSO_CONNECTION_URL";

const HEALTH_TIMEOUT_MS = 30_000;
const HEALTH_INTERVAL_MS = 200;

const upsertEnvLine = (text: string, key: string, value: string): string => {
  const isKeyLine = (line: string): boolean => line.startsWith(`${key}=`);
  const replacement = `${key}=${value}`;
  const lines = text.split("\n");
  const replaced = lines.map((line) => (isKeyLine(line) ? replacement : line));

  return (lines.some(isKeyLine) ? replaced : [...replaced, replacement]).join(
    "\n"
  );
};

const writeConnectionUrlToApiDevVars = (url: string): void => {
  if (!existsSync(apiDevVarsFile)) {
    copyFileSync(apiDevVarsTemplate, apiDevVarsFile);
  }

  const text = readFileSync(apiDevVarsFile, "utf-8");

  writeFileSync(apiDevVarsFile, upsertEnvLine(text, connectionUrlKey, url));
};

const isServing = async (url: string): Promise<boolean> => {
  try {
    return (await fetch(`${url}/health`)).ok;
  } catch {
    return false;
  }
};

const waitUntilServing = async (url: string): Promise<void> => {
  const deadline = Date.now() + HEALTH_TIMEOUT_MS;

  const attempt = async (): Promise<void> => {
    if (await isServing(url)) {
      return;
    }

    if (Date.now() > deadline) {
      throw new Error(
        `${url} が ${HEALTH_TIMEOUT_MS}ms 以内に応答しませんでした`
      );
    }

    await sleep(HEALTH_INTERVAL_MS);

    await attempt();
  };

  await attempt();
};

const commands = {
  down: (): void => {
    runDevDbCompose("down");
    console.log(`stopped: ${devDbProjectName()}`);
  },

  up: async (): Promise<void> => {
    runDevDbCompose("up", "-d", "--wait");

    const url = resolveDevDbUrl();

    await waitUntilServing(url);
    writeConnectionUrlToApiDevVars(url);
    await runMigrations(connectDb(url, process.env["TURSO_AUTH_TOKEN"]));

    console.log(`libSQL: ${url} (project: ${devDbProjectName()})`);
    console.log("migrated");
    console.log(
      "次: pnpm --filter @turf-notes/api create-user me@example.com koralle dev-password-1234"
    );
    console.log("    pnpm db:seed");
  },

  url: (): void => {
    console.log(resolveDevDbUrl());
  },
};

type Command = keyof typeof commands;

const isCommand = (value: string | undefined): value is Command =>
  value !== undefined && Object.hasOwn(commands, value);

const [command] = process.argv.slice(2);

if (!isCommand(command)) {
  console.error(`usage: dev-db <${Object.keys(commands).join("|")}>`);
  process.exit(1);
}

await commands[command]();
