import { describe, expect } from "vite-plus/test";

import { baseURL, password, test } from "../api.fixture";
import type { createApp } from "../app";

type App = ReturnType<typeof createApp>;

const signIn = async (app: App, ip: string, forwardedFor: string) => {
  const headers = new Headers({
    "cf-connecting-ip": ip,
    "content-type": "application/json",
    "x-forwarded-for": forwardedFor,
  });

  return await app.request(`${baseURL}/api/auth/sign-in/email`, {
    body: JSON.stringify({ email: "unknown@example.com", password }),
    headers,
    method: "POST",
  });
};

const repeat = async (
  times: number,
  run: (index: number) => Promise<Response>
) => {
  const responses: Response[] = [];

  for (const index of Array.from({ length: times }, (_, i) => i)) {
    // oxlint-disable-next-line no-await-in-loop -- 回数を順に数える
    responses.push(await run(index));
  }

  return responses;
};

describe("レートリミット", () => {
  test("x-forwarded-for を変えても cf-connecting-ip で 60 秒に 5 回までに制限する", async ({
    app,
  }) => {
    const ip = "203.0.113.11";

    const responses = await repeat(
      5,
      async (index) => await signIn(app, ip, `198.51.100.${index}`)
    );

    expect(responses.map((response) => response.status)).toStrictEqual([
      401, 401, 401, 401, 401,
    ]);

    const limited = await signIn(app, ip, "198.51.100.99");

    expect(limited.status).toBe(429);
  });
});
