import { rateLimits } from "@turf-notes/db/schema";
import { eq } from "drizzle-orm";
import { afterEach, describe, expect, vi } from "vite-plus/test";

import { baseURL, password, secret, test } from "../api.fixture";
import type { createApp } from "../app";
import { freezeDate, testDb } from "../test-db";
import { createAuth } from "./create-auth";

type App = ReturnType<typeof createApp>;

const signInRequest = (ip: string, forwardedFor: string) =>
  new Request(`${baseURL}/api/auth/sign-in/email`, {
    body: JSON.stringify({ email: "unknown@example.com", password }),
    headers: new Headers({
      "cf-connecting-ip": ip,
      "content-type": "application/json",
      "x-forwarded-for": forwardedFor,
    }),
    method: "POST",
  });

const signIn = async (app: App, ip: string, forwardedFor: string) =>
  await app.request(signInRequest(ip, forwardedFor));

const sendTimes = async (app: App, ip: string, times: number) => {
  const responses: Response[] = [];

  for (const index of Array.from({ length: times }, (_, i) => i)) {
    // oxlint-disable-next-line no-await-in-loop -- 回数を順に数える
    responses.push(await signIn(app, ip, `198.51.100.${index}`));
  }

  return responses;
};

describe("レートリミット", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test("x-forwarded-for を変えても cf-connecting-ip で 60 秒に 5 回までに制限する", async ({
    app,
  }) => {
    const ip = "203.0.113.11";
    const responses = await sendTimes(app, ip, 5);

    expect(responses.map((response) => response.status)).toStrictEqual([
      401, 401, 401, 401, 401,
    ]);

    const limited = await signIn(app, ip, "198.51.100.99");

    expect(limited.status).toBe(429);
  });

  test("別の createAuth インスタンスでも同じ制限を共有する", async ({
    app,
  }) => {
    const ip = "203.0.113.12";
    await sendTimes(app, ip, 5);

    const auth = createAuth({ baseURL, db: testDb, secret });
    const limited = await auth.handler(signInRequest(ip, "198.51.100.99"));

    expect(limited.status).toBe(429);
  });

  test("同時リクエストでも 5 回を超えて通らない", async ({ app }) => {
    const ip = "203.0.113.13";

    const responses = await Promise.all(
      Array.from(
        { length: 10 },
        async (_, index) => await signIn(app, ip, `198.51.100.${index}`)
      )
    );

    const statuses = responses.map((response) => response.status);

    expect(statuses.filter((status) => status === 401)).toHaveLength(5);
    expect(statuses.filter((status) => status === 429)).toHaveLength(5);
  });

  test("60 秒経過すると枠がリセットされる", async ({ app }) => {
    const ip = "203.0.113.14";
    const startedAt = Date.parse("2020-01-01T00:00:00Z");
    freezeDate(startedAt);

    const first = await signIn(app, ip, "198.51.100.1");
    expect(first.status).toBe(401);

    const [row] = await testDb.select().from(rateLimits);

    if (row === undefined) {
      throw new Error("rate limit row was not stored");
    }

    await testDb
      .update(rateLimits)
      .set({ count: 5, lastRequest: startedAt })
      .where(eq(rateLimits.id, row.id));

    vi.setSystemTime(startedAt + 61_000);

    const reset = await signIn(app, ip, "198.51.100.2");
    expect(reset.status).toBe(401);

    const [after] = await testDb
      .select()
      .from(rateLimits)
      .where(eq(rateLimits.id, row.id));

    expect(after?.count).toBe(1);
  });
});
