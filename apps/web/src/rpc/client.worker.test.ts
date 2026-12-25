import { createServerEntry } from "@tanstack/react-start/server";
import { expect, test } from "vite-plus/test";

import { client } from "./client";

const entry = createServerEntry({
  fetch: async () => Response.json(await client.health()),
});

test("SSR 中は Service Binding の行き先で API を呼ぶ", async () => {
  const response = await entry.fetch(
    new Request("https://turf-notes.localhost")
  );

  await expect(response.json()).resolves.toStrictEqual({ ok: true });
});
