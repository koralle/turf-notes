import { expect, test } from "vite-plus/test";

import { secret } from "../api.fixture";
import { testDb } from "../test-db";
import { createAuth } from "./create-auth";

test("BETTER_AUTH_URL が URL でなければ設定ミスとして落とす", () => {
  expect(() =>
    createAuth({ baseURL: "not a url", db: testDb, secret })
  ).toThrow("BETTER_AUTH_URL is not a valid URL: not a url");
});
