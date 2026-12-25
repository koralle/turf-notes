import { RouterProvider } from "@tanstack/react-router";
import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import { memoId, raceOf, tagId } from "@turf-notes/domain";
import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { page } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { MemoList } from ".";
import { createTestRouter } from "../../../mocks/router";

const at = (iso: string) => Date.parse(iso);

const memoOf = (
  id: string,
  heading: string,
  createdAt: number,
  overrides: Partial<MemoSummary> = {}
): MemoSummary => ({
  createdAt,
  excerpt: heading,
  heading,
  id: memoId(id),
  linkCount: 0,
  race: null,
  tags: [],
  title: null,
  ...overrides,
});

describe("MemoList", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test("同じ日のメモをまとめ、今日・昨日・日付で見出しを付け、日をまたぐと更新する", async () => {
    vi.useFakeTimers({
      now: at("2026-11-02T12:00:00+09:00"),
      toFake: ["Date", "setInterval", "clearInterval"],
    });

    const memos = [
      memoOf(
        "01a175cd-b61e-7992-8d03-54303f56c651",
        "今日その1",
        at("2026-11-02T10:00:00+09:00")
      ),
      memoOf(
        "01a175cd-b61e-7992-8d03-54303f56c652",
        "今日その2",
        at("2026-11-02T09:00:00+09:00"),
        {
          excerpt: "本文だけ",
          linkCount: 1,
        }
      ),
      memoOf(
        "01a175cd-b61e-7992-8d03-54303f56c653",
        "昨日のメモ",
        at("2026-11-01T09:00:00+09:00")
      ),
      memoOf(
        "01a175cd-b61e-7992-8d03-54303f56c654",
        "古いメモ",
        at("2026-10-20T09:00:00+09:00"),
        {
          race: raceOf({
            date: "2026-10-20",
            name: "菊花賞",
            number: 11,
            venue: "京都",
          }),
          tags: [{ id: tagId(1), kind: "horse", name: "ソダシ" }],
        }
      ),
    ];

    await page.viewport(1280, 720);
    await render(
      <RouterProvider
        router={createTestRouter(
          () => (
            <MemoList memos={memos} />
          ),
          ["/"],
          "/"
        )}
      />
    );

    await expect
      .element(page.getByRole("heading", { name: /今日/u }))
      .toBeVisible();
    await expect
      .element(page.getByRole("heading", { name: /昨日/u }))
      .toBeVisible();
    await expect
      .element(page.getByRole("heading", { name: /2026年10月20日/u }))
      .toBeVisible();
    await expect.element(page.getByText("今日その1")).toBeVisible();
    await expect.element(page.getByText("今日その2")).toBeVisible();
    await expect.element(page.getByText(/参照 1/u)).toBeVisible();
    await expect.element(page.getByText(/菊花賞/u)).toBeVisible();

    // 日が変わっていない tick では見出しは「今日」のまま。
    await vi.advanceTimersToNextTimerAsync();
    await expect
      .element(page.getByRole("heading", { name: /今日/u }))
      .toBeVisible();

    // 日をまたぐと「今日」「昨日」ではなく日付になる。
    vi.setSystemTime(at("2026-11-03T12:00:00+09:00"));
    await vi.advanceTimersToNextTimerAsync();
    await expect
      .element(page.getByRole("heading", { name: /2026年11月1日（日）/u }))
      .toBeVisible();
  });
});
