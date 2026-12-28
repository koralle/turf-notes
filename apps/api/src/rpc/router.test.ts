import { createRouterClient } from "@orpc/server";
import { expect } from "vite-plus/test";

import { owner, test } from "../api.fixture";
import type { RouterDeps } from "./base";
import { createRouter } from "./router";

const rpcOf = (deps: RouterDeps, headers: Headers) =>
  createRouterClient(createRouter(deps), { context: { headers } });

test("未認証は UNAUTHORIZED / 401", async ({ deps }) => {
  const rpc = rpcOf(deps, new Headers());

  await expect(rpc.me()).rejects.toMatchObject({
    code: "UNAUTHORIZED",
    status: 401,
  });
});

test("health は認証なしで ok を返す", async ({ deps }) => {
  const rpc = rpcOf(deps, new Headers());

  await expect(rpc.health()).resolves.toStrictEqual({ ok: true });
});

// サインイン画面がパスワード欄を出すかを決める公開手続き。認証なしで読める。
test("auth.methods は認証なしで読める", async ({ deps }) => {
  const rpc = rpcOf(deps, new Headers());

  await expect(rpc.auth.methods()).resolves.toStrictEqual({
    hasPasskey: false,
    passwordSignInEnabled: true,
  });
});

test("サインイン済みなら自分の情報が返る", async ({ deps, ownerHeaders }) => {
  const rpc = rpcOf(deps, ownerHeaders);

  await expect(rpc.me()).resolves.toStrictEqual({
    email: owner.email,
    id: owner.id,
    name: owner.name,
  });
});

test("same-site からの認証済み呼び出しは FORBIDDEN / 403", async ({
  deps,
  ownerHeaders,
}) => {
  const headers = new Headers(ownerHeaders);
  headers.set("host", "turf-notes.example.com");
  headers.set("sec-fetch-site", "same-site");

  const rpc = rpcOf(deps, headers);

  await expect(rpc.me()).rejects.toMatchObject({
    code: "FORBIDDEN",
    status: 403,
  });
});
