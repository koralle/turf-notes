import { createServerEntry } from "@tanstack/react-start/server";
import { describe, expect, test } from "vite-plus/test";

import { ssrFetch } from "./ssr-fetch";

const entry = createServerEntry({
  fetch: async (request: Request) => await ssrFetch(request),
});

describe("ssrFetch", () => {
  test("入ってきた cookie を API へのリクエストへ渡す", async () => {
    const response = await entry.fetch(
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
    const response = await entry.fetch(
      new Request("https://turf-notes-api/echo")
    );

    await expect(response.json()).resolves.toStrictEqual({
      cookie: null,
      path: "/echo",
    });
  });
});
