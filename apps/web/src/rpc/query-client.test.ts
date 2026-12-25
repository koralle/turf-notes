import { describe, expect, test } from "vite-plus/test";

import {
  createAppQueryClient,
  createRouterQueryClient,
  shouldDehydrateSuccess,
} from "./query-client";

const errorWith = (code: string) =>
  Object.assign(new Error(code), { code, defined: true, status: 401 });

describe("createAppQueryClient", () => {
  test("UNAUTHORIZED で失敗したときだけ onUnauthorized を呼ぶ", async () => {
    let calls = 0;

    const queryClient = createAppQueryClient({
      onUnauthorized: () => {
        calls += 1;
      },
    });

    await expect(
      queryClient.query({
        queryFn: async () => await Promise.reject(errorWith("UNAUTHORIZED")),
        queryKey: ["unauthorized"],
      })
    ).rejects.toThrow("UNAUTHORIZED");
    expect(calls).toBe(1);

    await expect(
      queryClient.query({
        queryFn: async () => await Promise.reject(errorWith("memo-not-found")),
        queryKey: ["not-found"],
      })
    ).rejects.toThrow("memo-not-found");
    expect(calls).toBe(1);
  });
});

describe("shouldDehydrateSuccess", () => {
  test("成功したクエリだけを渡す", async () => {
    const queryClient = createAppQueryClient();

    queryClient.setQueryData(["ok"], 1);
    await expect(
      queryClient.query({
        queryFn: () => {
          throw new Error("boom");
        },
        queryKey: ["bad"],
      })
    ).rejects.toThrow("boom");

    const success = queryClient.getQueryCache().find({ queryKey: ["ok"] });
    const failed = queryClient.getQueryCache().find({ queryKey: ["bad"] });

    if (success === undefined || failed === undefined) {
      throw new Error("クエリが見つかりません");
    }

    expect(shouldDehydrateSuccess(success)).toBe(true);
    expect(shouldDehydrateSuccess(failed)).toBe(false);
  });
});

describe("createRouterQueryClient", () => {
  test("SSR では 401 の退出処理を付けず、クライアントでは付ける", async () => {
    let unauthorizedCalls = 0;

    const onUnauthorized = () => {
      unauthorizedCalls += 1;
    };

    const serverClient = createRouterQueryClient(true, onUnauthorized);
    const browserClient = createRouterQueryClient(false, onUnauthorized);

    await expect(
      serverClient.query({
        queryFn: () => {
          throw errorWith("UNAUTHORIZED");
        },
        queryKey: ["server-unauthorized"],
      })
    ).rejects.toThrow("UNAUTHORIZED");
    expect(unauthorizedCalls).toBe(0);

    await expect(
      browserClient.query({
        queryFn: () => {
          throw errorWith("UNAUTHORIZED");
        },
        queryKey: ["browser-unauthorized"],
      })
    ).rejects.toThrow("UNAUTHORIZED");
    expect(unauthorizedCalls).toBe(1);
  });
});
