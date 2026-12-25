import {
  QueryClient,
  QueryClientProvider,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { QueryBoundary } from ".";

const FailingOnce = ({ onCall }: { onCall: () => void }) => {
  const { data } = useSuspenseQuery({
    queryFn: () => {
      onCall();

      return "読み込んだ";
    },
    queryKey: ["flaky"],
    retry: false,
  });

  return <div>{data}</div>;
};

describe("QueryBoundary", () => {
  test("失敗した取得は再試行で取り直す", async () => {
    let calls = 0;

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    // 成功済みの別クエリも混ぜ、resetQueries の predicate が false になる場合も通す。
    queryClient.setQueryData(["already-ok"], "ok");

    await render(
      <QueryClientProvider client={queryClient}>
        <QueryBoundary>
          <FailingOnce
            onCall={() => {
              calls += 1;

              if (calls === 1) {
                throw new Error("一回だけ失敗");
              }
            }}
          />
        </QueryBoundary>
      </QueryClientProvider>
    );

    await expect
      .element(page.getByText(/読み込みに失敗しました/u))
      .toBeVisible();

    await userEvent.click(
      page.getByRole("button", { name: "もう一度読み込む" })
    );

    await expect.element(page.getByText("読み込んだ")).toBeVisible();
    expect(calls).toBe(2);
  });
});
