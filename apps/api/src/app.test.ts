import { describe, expect } from "vite-plus/test";

import { baseURL, owner, test } from "./api.fixture";
import type { createApp } from "./app";

describe("HTTP 面", () => {
  test("サインアップは 404 で塞がっている（FR-A1）", async ({ app }) => {
    const response = await app.request(`${baseURL}/api/auth/sign-up/email`, {
      body: JSON.stringify({
        email: "signup@example.com",
        name: "Signup",
        password: "password-1234",
      }),
      headers: { "content-type": "application/json" },
      method: "POST",
    });

    expect(response.status).toBe(404);
    await expect(response.text()).resolves.toBe("Not Found");
  });

  test("ユーザー名の存在確認は 404 で塞がっている", async ({ app }) => {
    const response = await app.request(
      `${baseURL}/api/auth/is-username-available`,
      {
        body: JSON.stringify({ username: owner.username }),
        headers: { "content-type": "application/json" },
        method: "POST",
      }
    );

    expect(response.status).toBe(404);
    await expect(response.text()).resolves.toBe("Not Found");
  });

  test("メールアドレスでのサインインは 404 で塞がっている", async ({ app }) => {
    const response = await app.request(`${baseURL}/api/auth/sign-in/email`, {
      body: JSON.stringify({
        email: owner.email,
        password: "correct-password",
      }),
      headers: { "content-type": "application/json" },
      method: "POST",
    });

    expect(response.status).toBe(404);
    await expect(response.text()).resolves.toBe("Not Found");
  });

  test("/rpc/* への POST 以外は 405 を返し、Allow に POST を載せる", async ({
    app,
  }) => {
    const response = await app.request(`${baseURL}/rpc/health`);

    expect(response.status).toBe(405);
    await expect(response.text()).resolves.toBe("Method Not Allowed");
    expect(response.headers.get("allow")).toBe("POST");
  });

  // Better Auth の GET 面（セッション取得など）も同じハンドラが受ける。
  test("GET /api/auth/* は Better Auth が受ける", async ({ app }) => {
    const response = await app.request(`${baseURL}/api/auth/get-session`);

    expect(response.status).toBe(200);
  });

  test("存在しない /rpc/* への POST は 404 を返す", async ({ app }) => {
    const response = await app.request(`${baseURL}/rpc/does-not-exist`, {
      method: "POST",
    });

    expect(response.status).toBe(404);
  });

  // Hono と oRPC の繋ぎ目（prefix と context の受け渡し）はここでしか確かめられない。
  test("cookie 付きの POST /rpc/me は自分の情報を返す", async ({
    app,
    ownerHeaders,
  }) => {
    const response = await app.request(`${baseURL}/rpc/me`, {
      headers: ownerHeaders,
      method: "POST",
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toStrictEqual({
      json: { email: owner.email, id: owner.id, name: owner.name },
    });
  });

  test("未認証の POST /rpc/me は 401 を返す", async ({ app }) => {
    const response = await app.request(`${baseURL}/rpc/me`, {
      method: "POST",
    });

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({
      json: { code: "UNAUTHORIZED", status: 401 },
    });
  });
});

const post = async (
  app: ReturnType<typeof createApp>,
  path: string,
  size: number,
  withContentLength: boolean
) => {
  const headers = new Headers();

  if (withContentLength) {
    headers.set("content-length", String(size));
  }

  return await app.request(`${baseURL}${path}`, {
    body: "a".repeat(size),
    headers,
    method: "POST",
  });
};

describe("Body Limit", () => {
  const rpcLimit = 2 * 1024 * 1024;
  const authLimit = 256 * 1024;

  test("上限ちょうどは通し、超えたら 413 を返す（Content-Length あり）", async ({
    app,
  }) => {
    await expect(
      post(app, "/rpc/does-not-exist", rpcLimit, true)
    ).resolves.toMatchObject({ status: 404 });
    await expect(
      post(app, "/rpc/does-not-exist", rpcLimit + 1, true)
    ).resolves.toMatchObject({ status: 413 });
    await expect(
      post(app, "/api/auth/sign-up/email", authLimit, true)
    ).resolves.toMatchObject({ status: 404 });
    await expect(
      post(app, "/api/auth/sign-in/username", authLimit + 1, true)
    ).resolves.toMatchObject({ status: 413 });
  });

  test("上限ちょうどは通し、超えたら 413 を返す（Content-Length なしのストリーム）", async ({
    app,
  }) => {
    await expect(
      post(app, "/rpc/does-not-exist", rpcLimit, false)
    ).resolves.toMatchObject({ status: 404 });
    await expect(
      post(app, "/rpc/does-not-exist", rpcLimit + 1, false)
    ).resolves.toMatchObject({ status: 413 });
    await expect(
      post(app, "/api/auth/sign-up/email", authLimit, false)
    ).resolves.toMatchObject({ status: 404 });
    await expect(
      post(app, "/api/auth/sign-in/username", authLimit + 1, false)
    ).resolves.toMatchObject({ status: 413 });
  });

  test("ストリームの本文は実ハンドラまで届く", async ({
    app,
    ownerHeaders,
  }) => {
    const headers = new Headers(ownerHeaders);

    headers.set("content-type", "application/json");

    const response = await app.request(`${baseURL}/rpc/memos/list`, {
      body: JSON.stringify({ json: {} }),
      headers,
      method: "POST",
    });

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toStrictEqual({
      json: { items: [], nextCursor: null },
    });
  });
});
