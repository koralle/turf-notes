import { describe, expect, test } from "vitest";

import { isLocalDbUrl } from "./dev";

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
