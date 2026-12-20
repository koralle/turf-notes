import { createRouterClient } from "@orpc/server";
import { expect } from "vite-plus/test";

import { test } from "../api.fixture";
import type { RouterKit } from "./base";
import { createSettingsRouter } from "./settings";

const settingsOf = (kit: RouterKit, headers: Headers) =>
  createRouterClient(createSettingsRouter(kit), { context: { headers } });

test("パスキーが無ければ無効化できず no-passkey（FR-A4）", async ({
  kit,
  ownerHeaders,
}) => {
  const settings = settingsOf(kit, ownerHeaders);

  await expect(
    settings.setPasswordSignIn({ enabled: false })
  ).rejects.toMatchObject({
    code: "no-passkey",
    status: 409,
  });
});

test("パスキーが無くても有効化できる", async ({ kit, ownerHeaders }) => {
  const settings = settingsOf(kit, ownerHeaders);

  await expect(
    settings.setPasswordSignIn({ enabled: true })
  ).resolves.toStrictEqual({ ok: true });
});
