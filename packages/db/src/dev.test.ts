import { describe, expect, test } from "vite-plus/test";

import { isLocalDbUrl, libsqlImage, parseLibsqlImage } from "./dev";

describe("parseLibsqlImage", () => {
  test("turso サービスの image を返す", () => {
    const compose = [
      "services:",
      "  adminer:",
      "    image: adminer:5",
      "  turso:",
      "    image: ghcr.io/tursodatabase/libsql-server:latest",
      "    platform: linux/arm64",
      "",
    ].join("\n");

    expect(parseLibsqlImage(compose)).toBe(
      "ghcr.io/tursodatabase/libsql-server:latest"
    );
  });

  test("image が無ければ throw する", () => {
    expect(() => parseLibsqlImage("services:\n  turso:\n")).toThrow(
      "compose.yaml の turso に image が書かれていません"
    );
  });

  test("compose.yaml から libSQL のイメージを読める", () => {
    expect(libsqlImage()).toMatch(/^ghcr\.io\/tursodatabase\/libsql-server:/u);
  });
});

const localUrls = [
  "http://127.0.0.1:8080",
  "http://localhost:8080",
  "http://localhost",
  "https://127.0.0.1:8443/path",
  "http://[::1]:8080",
  "HTTP://LOCALHOST:8080",
  "file:./.data/local.db",
  "file:/tmp/x.db",
];

const remoteUrls = [
  "https://turf-notes-prod.turso.io",
  "http://localhostfoo:8080",
  "http://127.0.0.1.evil.com/",
  "http://0.0.0.0:8080",
  "libsql://example.turso.io",
];

describe("isLocalDbUrl", () => {
  test("ローカルなのに拒否した URL が無い", () => {
    expect(localUrls.filter((url) => !isLocalDbUrl(url))).toStrictEqual([]);
  });

  test("リモートなのに通した URL が無い", () => {
    expect(remoteUrls.filter((url) => isLocalDbUrl(url))).toStrictEqual([]);
  });
});
