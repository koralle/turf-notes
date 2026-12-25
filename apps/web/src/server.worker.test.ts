import { beforeAll, expect, test } from "vite-plus/test";

import server from "./server";

let redirectLocation = "";
let redirectStatus = 0;

beforeAll(async () => {
  // プロトコル相対のパスはルートを読み込む前にハンドラが 308 を返すため、
  // ルート一式の変換を待たずに委譲だけを確かめられる。
  const response = await server.fetch(
    new Request("https://turf-notes.localhost//does-not-exist")
  );

  redirectStatus = response.status;
  redirectLocation = response.headers.get("location") ?? "";
});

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

test("それ以外は TanStack Start のハンドラへ流す", () => {
  expect(redirectStatus).toBe(308);
  expect(redirectLocation).toContain("does-not-exist");
});
