import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { SearchProvider, SearchTrigger } from ".";
import { createTestRouter } from "../../mocks/router";
import { createAppQueryClient } from "../../rpc/query-client";

const isMac = /mac/iu.test(navigator.platform || navigator.userAgent);

const renderTrigger = async () =>
  await render(
    <QueryClientProvider client={createAppQueryClient()}>
      <RouterProvider
        router={createTestRouter(
          () => (
            <SearchProvider>
              <SearchTrigger />
            </SearchProvider>
          ),
          ["/memos/$memoId"],
          "/"
        )}
      />
    </QueryClientProvider>
  );

describe("SearchTrigger", () => {
  test("検索ボタンとして出て、押すと検索モーダルを開く", async () => {
    await renderTrigger();

    const button = page.getByRole("button", { name: "検索" });

    await expect.element(button).toBeVisible();
    expect(button.element().getAttribute("aria-haspopup")).toBe("dialog");
    expect(button.element().getAttribute("type")).toBe("button");

    await userEvent.click(button);

    await expect
      .element(page.getByRole("dialog", { name: "検索" }))
      .toBeVisible();
  });

  test("ショートカットの表記をプラットフォームに合わせて出し、読み上げからは隠す", async () => {
    await renderTrigger();

    const kbd = page
      .getByRole("button", { name: "検索" })
      .element()
      .querySelector("kbd");

    if (kbd === null) {
      throw new Error("ショートカット表記が見つからない");
    }

    expect(kbd.getAttribute("aria-hidden")).toBe("true");
    expect(kbd.textContent).toBe(isMac ? "⌘ K" : "Ctrl+K");
  });
});
