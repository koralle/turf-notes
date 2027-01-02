import { users } from "@turf-notes/db/schema";
import { eq } from "drizzle-orm";
import { describe, expect } from "vite-plus/test";

import { baseURL, owner, password, test } from "../api.fixture";
import type { createApp } from "../app";
import { testDb } from "../test-db";

type App = ReturnType<typeof createApp>;

/** レートリミットに掛からないよう、リクエストごとに別の IP として送る。 */
let ipCounter = 0;

const signIn = async (app: App, username: string) => {
  ipCounter += 1;

  return await app.request(`${baseURL}/api/auth/sign-in/username`, {
    body: JSON.stringify({ username, password }),
    headers: {
      "cf-connecting-ip": `198.51.100.${ipCounter}`,
      "content-type": "application/json",
    },
    method: "POST",
  });
};

const disableOwner = async () => {
  await testDb
    .update(users)
    .set({ passwordSignInEnabled: false })
    .where(eq(users.id, owner.id));
};

const expectRejected = async (response: Response) => {
  expect(response.status).toBe(401);
  expect(response.headers.getSetCookie()).toStrictEqual([]);
  await expect(response.json()).resolves.toMatchObject({
    code: "INVALID_USERNAME_OR_PASSWORD",
  });
};

describe("パスワードサインインのゲート", () => {
  test("無効ユーザーのセッションを発行しない", async ({ app }) => {
    await disableOwner();
    await expectRejected(await signIn(app, owner.username));
  });

  test("無効ユーザーと未知ユーザーは同じ応答になる", async ({ app }) => {
    await disableOwner();

    const disabled = await signIn(app, owner.username);
    const unknown = await signIn(app, "unknown");

    expect(disabled.status).toBe(unknown.status);
    await expect(disabled.json()).resolves.toStrictEqual(await unknown.json());
  });

  test("有効ユーザーはサインインできる", async ({ app }) => {
    const response = await signIn(app, owner.username);

    expect(response.status).toBe(200);
    expect(
      response.headers
        .getSetCookie()
        .some((cookie) => cookie.includes("session_token="))
    ).toBe(true);
    await response.json();
  });

  test("username が無い body はゲートを通り、Better Auth が拒否する", async ({
    app,
  }) => {
    ipCounter += 1;

    const response = await app.request(`${baseURL}/api/auth/sign-in/username`, {
      body: JSON.stringify({ password }),
      headers: {
        "cf-connecting-ip": `198.51.100.${ipCounter}`,
        "content-type": "application/json",
      },
      method: "POST",
    });

    expect(response.status).toBe(400);
    await response.json();
  });

  test("form-urlencoded は受け付けない", async ({ app }) => {
    const response = await app.request(`${baseURL}/api/auth/sign-in/username`, {
      body: new URLSearchParams({
        password,
        username: owner.username,
      }).toString(),
      headers: {
        "cf-connecting-ip": "198.51.100.250",
        "content-type": "application/x-www-form-urlencoded",
      },
      method: "POST",
    });

    expect(response.status).toBe(415);
  });
});
