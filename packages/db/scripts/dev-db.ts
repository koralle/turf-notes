import { setTimeout as sleep } from "node:timers/promises";

import { connectDb } from "../src/client";
import { devDbProjectName, resolveDevDbUrl, runDevDbCompose } from "../src/dev";
import { setApiDevVar } from "../src/dev-vars";
import { runMigrations } from "../src/migrate";

const HEALTH_TIMEOUT_MS = 30_000;
const HEALTH_INTERVAL_MS = 200;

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
    setApiDevVar("TURSO_CONNECTION_URL", url);
    await runMigrations(connectDb(url, process.env["TURSO_AUTH_TOKEN"]));

    console.log(`libSQL: ${url} (project: ${devDbProjectName()})`);
    console.log("migrated");
    console.log("次: pnpm --filter @turf-notes/api create-user");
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
