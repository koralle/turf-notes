import { expect, test } from "vite-plus/test";

import server from "./server";

test("/rpc/* は API の Service Binding へそのまま流す", async () => {
  const response = await server.fetch(
    new Request("https://turf-notes.localhost/rpc/echo", {
      headers: { cookie: "session=abc" },
    })
  );

  expect(response.status).toBe(200);
  await expect(response.json()).resolves.toStrictEqual({
    cookie: "session=abc",
    path: "/rpc/echo",
  });
});

test("/api/auth/* も API の Service Binding へそのまま流す", async () => {
  const response = await server.fetch(
    new Request("https://turf-notes.localhost/api/auth/session", {
      headers: { cookie: "session=abc" },
    })
  );

  expect(response.status).toBe(200);
  await expect(response.json()).resolves.toStrictEqual({
    cookie: "session=abc",
    path: "/api/auth/session",
  });
});

test("API 以外のパスは Service Binding へ流さない", async () => {
  // プロトコル相対のパスはルートを読み込む前に TanStack Start のハンドラが 308 を返すため、
  // ルート一式の変換を待たずに委譲だけを確かめられる。
  const response = await server.fetch(
    new Request("https://turf-notes.localhost//not-api")
  );

  expect(response.status).toBe(308);
  expect(response.headers.get("location")).toContain("not-api");
  await expect(response.text()).resolves.not.toContain('"path"');
});
