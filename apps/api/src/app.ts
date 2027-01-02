import { RPCHandler } from "@orpc/server/fetch";
import type { AppDb } from "@turf-notes/db";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";

import type { Auth } from "./auth/create-auth";
import type { Authenticator } from "./auth/session";
import { createRouter } from "./rpc/router";

export interface AppDeps {
  readonly authenticate: Authenticator;
  /** isolate ごとに遅延生成するため関数で受ける。 */
  readonly db: () => AppDb;
  readonly auth: Auth;
}

const RPC_BODY_MAX = 2 * 1024 * 1024;
const AUTH_BODY_MAX = 256 * 1024;

export const createApp = (deps: AppDeps) => {
  const app = new Hono();

  // DoS 対策。全ハンドラより手前に置き、Content-Length が無い場合はストリームを読んで止める。
  app.use("/rpc/*", bodyLimit({ maxSize: RPC_BODY_MAX }));
  app.use("/api/auth/*", bodyLimit({ maxSize: AUTH_BODY_MAX }));

  const rpcHandler = new RPCHandler(
    createRouter({ authenticate: deps.authenticate, db: deps.db })
  );

  // サインアップは提供しない（CLI でユーザーを作る）。UI だけでなく HTTP 面でも塞ぐ。
  app.post("/api/auth/sign-up/*", (c) => c.text("Not Found", 404));
  // パスワードサインインはユーザー名に限る。メールアドレスでのサインインは受け付けない。
  app.post("/api/auth/sign-in/email", (c) => c.text("Not Found", 404));
  // ユーザー名の存在確認は使わない。未認証で存在有無を漏らさないよう塞ぐ。
  app.post("/api/auth/is-username-available", (c) => c.text("Not Found", 404));

  // パスワードサインインの可否は Better Auth の `hooks.before` で判定する（ADR-0002）。
  // media type ごとの取りこぼしを避けるため、ここでは body を読まない。
  app.on(
    ["GET", "POST"],
    "/api/auth/*",
    async (c) => await deps.auth.handler(c.req.raw)
  );

  app.post("/rpc/*", async (c) => {
    const { matched, response } = await rpcHandler.handle(c.req.raw, {
      context: { headers: c.req.raw.headers },
      prefix: "/rpc",
    });

    if (!matched) {
      return await c.notFound();
    }

    return c.newResponse(response.body, response);
  });

  app.all("/rpc/*", (c) =>
    c.text("Method Not Allowed", 405, { Allow: "POST" })
  );

  return app;
};
