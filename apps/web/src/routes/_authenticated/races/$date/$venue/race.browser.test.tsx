import { createRoute } from "@tanstack/react-router";
import { network } from "virtual:msw";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import {
  attachFileRoute,
  renderAuthenticatedRoutes,
} from "../../../../../mocks/route.test-utils";
import {
  mockImpl,
  rpcMockHandler,
  sodashiMemo,
} from "../../../../../mocks/rpc";
import { Route as RaceRoute } from "./$raceNumber";

const validPath = "/races/2026-11-02/%E6%9D%B1%E4%BA%AC/11";

const renderRace = async (
  initialEntries: string[] = [validPath],
  initialIndex?: number
) =>
  await renderAuthenticatedRoutes(
    (parent) => [
      attachFileRoute(RaceRoute, parent, {
        id: "/races/$date/$venue/$raceNumber",
        path: "/races/$date/$venue/$raceNumber",
      }),
      createRoute({
        component: () => <div>ホーム</div>,
        getParentRoute: () => parent,
        path: "/",
      }),
    ],
    { initialEntries, initialIndex }
  );

describe("レースページ", () => {
  afterEach(async () => {
    await page.viewport(1280, 720);
  });

  test("3つ組が不正な URL では問い合わせず空の一覧を出す", async () => {
    await renderRace(["/races/2026-02-30/%E6%9D%B1%E4%BA%AC/11"]);

    await expect
      .element(page.getByText("このレースのメモはまだありません。"))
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

    await renderRace();

    await expect
      .element(page.getByRole("heading", { name: /東京 11R/u }))
      .toBeVisible();
    await expect.element(page.getByText("天皇賞(秋)")).toBeVisible();
    await expect.element(page.getByText(sodashiMemo.heading)).toBeVisible();
  });

  test("モバイルの戻るは、履歴が無ければホームへ移動する", async () => {
    await page.viewport(390, 844);

    const { router } = await renderRace();

    await expect
      .element(page.getByRole("heading", { name: /東京 11R/u }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/");
  });

  test("モバイルの戻るは、履歴があれば前の画面へ戻る", async () => {
    await page.viewport(390, 844);

    const { router } = await renderRace(["/", validPath], 1);

    await expect
      .element(page.getByRole("heading", { name: /東京 11R/u }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/");
  });
});
