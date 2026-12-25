import { createServerEntry } from "@tanstack/react-start/server";
import { describe, expect, test } from "vite-plus/test";

import { client } from "./rpc/client";
import { ssrFetch } from "./rpc/ssr-fetch";
import server from "./server";

// Cloudflare の pool はファイルごとに workerd を分けるため、同じ TanStack Start の
// サーバーグラフをファイル数だけ変換・評価する。worker テストは 1 ファイルにまとめ、
// グラフの評価を 1 回で済ませる。

describe("Worker の entry", () => {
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
});

describe("SSR の RPC", () => {
  const clientEntry = createServerEntry({
    fetch: async () => Response.json(await client.health()),
  });

  const ssrFetchEntry = createServerEntry({
    fetch: async (request: Request) => await ssrFetch(request),
  });

  test("SSR 中は Service Binding の行き先で API を呼ぶ", async () => {
    const response = await clientEntry.fetch(
      new Request("https://turf-notes.localhost")
    );

    await expect(response.json()).resolves.toStrictEqual({ ok: true });
  });

  test("入ってきた cookie を API へのリクエストへ渡す", async () => {
    const response = await ssrFetchEntry.fetch(
      new Request("https://turf-notes-api/echo", {
        headers: { cookie: "session=abc" },
      })
    );

    await expect(response.json()).resolves.toStrictEqual({
      cookie: "session=abc",
      path: "/echo",
    });
  });

  test("cookie が無ければヘッダーを足さない", async () => {
    const response = await ssrFetchEntry.fetch(
      new Request("https://turf-notes-api/echo")
    );

    await expect(response.json()).resolves.toStrictEqual({
      cookie: null,
      path: "/echo",
    });
  });
});
