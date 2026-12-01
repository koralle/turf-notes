import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const apiDevVarsFile = path.resolve(
  import.meta.dirname,
  "../../../apps/api/.dev.vars"
);

const isBlankOrComment = (line: string): boolean =>
  line.length === 0 || line.startsWith("#");

export const parseEnvLines = (text: string): Record<string, string> =>
  Object.fromEntries(
    text.split("\n").flatMap((raw) => {
      const line = raw.trim();

      if (isBlankOrComment(line)) {
        return [];
      }

      const separator = line.indexOf("=");

      if (separator === -1) {
        return [];
      }

      return [
        [
          line.slice(0, separator).trim(),
          line.slice(separator + 1).trim(),
        ] as const,
      ];
    })
  );

export const upsertEnvLine = (
  text: string,
  key: string,
  value: string
): string => {
  const isKeyLine = (line: string): boolean => {
    const separator = line.indexOf("=");

    return separator !== -1 && line.slice(0, separator).trim() === key;
  };

  const replacement = `${key}=${value}`;
  const lines = text.replaceAll("\r\n", "\n").split("\n");
  const withoutTrailingBlank = lines.at(-1) === "" ? lines.slice(0, -1) : lines;

  const replaced = withoutTrailingBlank.map((line) =>
    isKeyLine(line) ? replacement : line
  );

  const updated = withoutTrailingBlank.some(isKeyLine)
    ? replaced
    : [...replaced, replacement];

  return `${updated.join("\n")}\n`;
};

export const readEnvFile = (file: string): Record<string, string> =>
  existsSync(file) ? parseEnvLines(readFileSync(file, "utf-8")) : {};

export const writeEnvVar = (file: string, key: string, value: string): void => {
  if (!existsSync(file)) {
    copyFileSync(`${file}.example`, file);
  }

  writeFileSync(file, upsertEnvLine(readFileSync(file, "utf-8"), key, value));
};

export const apiDevVars = (): Record<string, string> =>
  readEnvFile(apiDevVarsFile);

export const setApiDevVar = (key: string, value: string): void => {
  writeEnvVar(apiDevVarsFile, key, value);
};

export const assertConnectionUrl = (url: string | undefined): void => {
  if ((url ?? "") !== "") {
    return;
  }

  throw new Error(
    "apps/api/.dev.vars の TURSO_CONNECTION_URL が空です。先に `pnpm db:up`（DB ごと作り直すなら `pnpm dev:setup`）を実行してください。"
  );
};
