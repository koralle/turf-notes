import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { describe, expect, test } from "vite-plus/test";

import {
  assertConnectionUrl,
  parseEnvLines,
  readEnvFile,
  upsertEnvLine,
  writeEnvVar,
} from "./dev-vars";

const example = [
  "# ローカル開発用の値。.dev.vars は git 管理外。",
  "TURSO_CONNECTION_URL=http://127.0.0.1:8080",
  "TURSO_AUTH_TOKEN=",
  "BETTER_AUTH_URL=http://localhost:3000",
  "",
].join("\n");

describe("parseEnvLines", () => {
  test("コメントと空行を無視する", () => {
    expect(parseEnvLines(example)).toStrictEqual({
      BETTER_AUTH_URL: "http://localhost:3000",
      TURSO_AUTH_TOKEN: "",
      TURSO_CONNECTION_URL: "http://127.0.0.1:8080",
    });
  });

  test("値に含まれる = を壊さない", () => {
    expect(parseEnvLines("TOKEN=a=b=c\n")).toStrictEqual({ TOKEN: "a=b=c" });
  });

  test("= の無い行は捨てる", () => {
    expect(parseEnvLines("TURSO_AUTH_TOKEN\nBAR=1\n")).toStrictEqual({
      BAR: "1",
    });
  });

  test("CRLF でも読める", () => {
    expect(parseEnvLines("A=1\r\nB=2\r\n")).toStrictEqual({ A: "1", B: "2" });
  });
});

describe("upsertEnvLine", () => {
  test("既存の行だけを差し替え、他の行とコメント・末尾改行を残す", () => {
    expect(
      upsertEnvLine(example, "TURSO_CONNECTION_URL", "http://127.0.0.1:63000")
    ).toBe(
      [
        "# ローカル開発用の値。.dev.vars は git 管理外。",
        "TURSO_CONNECTION_URL=http://127.0.0.1:63000",
        "TURSO_AUTH_TOKEN=",
        "BETTER_AUTH_URL=http://localhost:3000",
        "",
      ].join("\n")
    );
  });

  test("= の前後に空白がある行も同じキーとして置き換える", () => {
    expect(upsertEnvLine("A = 1\nB=2\n", "A", "9")).toBe("A=9\nB=2\n");
  });

  test("行が無ければ空行を挟まず末尾に足す", () => {
    expect(upsertEnvLine(example, "APP_ENV", "development")).toBe(
      `${example}APP_ENV=development\n`
    );
  });

  test("CRLF のファイルでも行末を混在させない", () => {
    expect(upsertEnvLine("A=1\r\nB=2\r\n", "A", "9")).toBe("A=9\nB=2\n");
  });

  test("2 回流しても同じ結果になる", () => {
    const once = upsertEnvLine(
      example,
      "BETTER_AUTH_URL",
      "https://a.localhost"
    );

    expect(upsertEnvLine(once, "BETTER_AUTH_URL", "https://a.localhost")).toBe(
      once
    );
  });
});

const withTmpDir = async (
  run: (file: string) => void | Promise<void>
): Promise<void> => {
  const dir = await mkdtemp(path.join(tmpdir(), "dev-vars-"));

  try {
    await run(path.join(dir, ".dev.vars"));
  } finally {
    await rm(dir, { force: true, recursive: true });
  }
};

describe("readEnvFile / writeEnvVar", () => {
  test("ファイルが無ければ空のまま", async () => {
    await withTmpDir((file) => {
      expect(readEnvFile(file)).toStrictEqual({});
    });
  });

  test("example から作ってから 1 行を差し替える", async () => {
    await withTmpDir(async (file) => {
      await writeFile(`${file}.example`, "A=1\n", "utf-8");

      writeEnvVar(file, "B", "2");

      await expect(readFile(file, "utf-8")).resolves.toBe("A=1\nB=2\n");
    });
  });

  test("既存ファイルは example で上書きしない", async () => {
    await withTmpDir(async (file) => {
      await writeFile(`${file}.example`, "A=1\n", "utf-8");
      await writeFile(file, "C=3\n", "utf-8");

      writeEnvVar(file, "B", "2");

      await expect(readFile(file, "utf-8")).resolves.toBe("C=3\nB=2\n");
    });
  });
});

describe("assertConnectionUrl", () => {
  test("空なら非破壊な一手を案内する例外", () => {
    expect(() => {
      assertConnectionUrl(undefined);
    }).toThrow(/pnpm db:up/u);
    expect(() => {
      assertConnectionUrl("");
    }).toThrow(/TURSO_CONNECTION_URL/u);
  });

  test("値があれば何もしない", () => {
    expect(() => {
      assertConnectionUrl("http://127.0.0.1:8080");
    }).not.toThrow();
  });
});
