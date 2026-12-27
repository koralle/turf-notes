import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { page } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { MobileTabs } from ".";
import { createTestRouter } from "../../mocks/router";
import { createAppQueryClient } from "../../rpc/query-client";
import { SearchProvider } from "../search";

const tabPaths = ["/", "/tags", "/memos/new", "/settings"] as const;

const renderTabs = async (path = "/") => {
  await page.viewport(390, 844);

  return await render(
    <QueryClientProvider client={createAppQueryClient()}>
      <SearchProvider>
        <RouterProvider router={createTestRouter(MobileTabs, tabPaths, path)} />
      </SearchProvider>
    </QueryClientProvider>
  );
};

afterEach(async () => {
  await page.viewport(1280, 720);
});

describe("MobileTabs", () => {
  test("タブは ホーム・タグ・検索・新規・設定 の順に並び、リンクは各画面へ行く", async () => {
    const screen = await renderTabs();

    const items = [...screen.container.querySelectorAll("li")].map(
      (item) => item.textContent
    );

    expect(items).toStrictEqual(["ホーム", "タグ", "検索", "新規", "設定"]);

    const hrefs = [...screen.container.querySelectorAll("a")].map((a) => [
      a.textContent,
      a.getAttribute("href"),
    ]);

    expect(hrefs).toStrictEqual([
      ["ホーム", "/"],
      ["タグ", "/tags"],
      ["新規", "/memos/new"],
      ["設定", "/settings"],
    ]);
  });

  test("現在地のタブだけが aria-current を持つ", async () => {
    const screen = await renderTabs("/tags");

    const current = [...screen.container.querySelectorAll("[aria-current]")];

    expect(current).toHaveLength(1);
    expect(current[0]?.textContent).toBe("タグ");
  });

  test("768px 以上ではタブバーを出さない（サイドバー側に切り替える）", async () => {
    const screen = await renderTabs();

    const nav = screen.container.querySelector("nav");

    await page.viewport(768, 900);

    expect(nav === null ? null : getComputedStyle(nav).display).toBe("none");
  });
});
