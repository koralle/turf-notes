import { ORPCError } from "@orpc/client";
import { network } from "virtual:msw";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { renderApp } from "../../../../../../mocks/route.test-utils";
import {
  mockImpl,
  rpcMockHandler,
  sodashiMemo,
} from "../../../../../../mocks/rpc";
import "./";

const validPath = "/races/2026-11-02/%E6%9D%B1%E4%BA%AC/11";

describe("レースページ", () => {
  afterEach(async () => {
    await page.viewport(1280, 720);
  });

  test("3つ組が不正な URL では問い合わせず空の一覧を出す", async () => {
    await renderApp("/races/2026-02-30/%E6%9D%B1%E4%BA%AC/11");

    await expect
      .element(page.getByText("このレースのメモはまだありません。"))
      .toBeVisible();
  });

  test("取得が失敗したら読み込み失敗を出す", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          forRace: mockImpl.memos.forRace.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    );

    await renderApp(validPath);

    await expect
      .element(page.getByText(/読み込みに失敗しました。/u))
      .toBeVisible();
  });

  test("そのレースのメモがあるときは一覧とレース名を出す", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          forRace: mockImpl.memos.forRace.handler(() => ({
            items: [sodashiMemo],
          })),
        },
      })
    );

    await renderApp(validPath);

    await expect
      .element(page.getByRole("heading", { name: /東京 11R/u }))
      .toBeVisible();
    await expect.element(page.getByText("天皇賞(秋)")).toBeVisible();
    await expect.element(page.getByText(sodashiMemo.heading)).toBeVisible();
  });

  test("320px 幅でも見出しが横に溢れない", async () => {
    await page.viewport(320, 568);

    await renderApp(validPath);
    await expect
      .element(page.getByRole("heading", { name: /東京 11R/u }))
      .toBeVisible();

    const heading = page.getByRole("heading", { name: /東京 11R/u }).element();
    const main = document.querySelector<HTMLElement>("#main-content");

    if (main === null) {
      throw new Error("main がありません");
    }

    expect(heading.scrollWidth).toBeLessThanOrEqual(heading.clientWidth);
    expect(main.scrollWidth).toBeLessThanOrEqual(main.clientWidth);
  });

  test("レースのメモを開いて戻ると、そのレースページへ戻る", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          forRace: mockImpl.memos.forRace.handler(() => ({
            items: [sodashiMemo],
          })),
        },
      })
    );

    await page.viewport(390, 844);
    const router = await renderApp(validPath);

    await expect.element(page.getByText(sodashiMemo.heading)).toBeVisible();
    await userEvent.click(
      page.getByRole("link", { name: /ソダシは道中で力みが出た/u })
    );
    await expect
      .element(page.getByRole("heading", { name: sodashiMemo.heading }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(decodeURIComponent(validPath));
    await expect
      .element(page.getByRole("heading", { name: /東京 11R/u }))
      .toBeVisible();
  });

  test("モバイルの戻るは、履歴が無ければホームへ移動する", async () => {
    await page.viewport(390, 844);

    const router = await renderApp(validPath);

    await expect
      .element(page.getByRole("heading", { name: /東京 11R/u }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/");
  });

  test("モバイルの戻るは、履歴があれば前の画面へ戻る", async () => {
    await page.viewport(390, 844);

    const router = await renderApp("/");
    await router.navigate({
      params: { date: "2026-11-02", raceNumber: "11", venue: "東京" },
      to: "/races/$date/$venue/$raceNumber",
    });
    await expect
      .element(page.getByRole("heading", { name: /東京 11R/u }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/");
  });
});
