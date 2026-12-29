import { RouterProvider } from "@tanstack/react-router";
import type { MemoSummary } from "@turf-notes/api-contract/schemas";
import { memoId, raceOf, tagId } from "@turf-notes/domain";
import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { page } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { MemoList, MemoRowCard } from ".";
import { createTestRouter } from "../../../mocks/router";

const at = (iso: string) => Date.parse(iso);

const memoOf = (
  id: string,
  heading: string,
  createdAt: number,
  overrides: Partial<MemoSummary> = {}
): MemoSummary => ({
  createdAt,
  updatedAt: createdAt,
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

describe("投稿日時と更新日時", () => {
  test("一覧では時刻だけを出し、別の日の更新には日付を付ける", async () => {
    const memos = [
      memoOf(
        "01a175cd-b61e-7992-8d03-54303f56c663",
        "未編集",
        at("2026-11-02T10:00:00+09:00")
      ),
      memoOf(
        "01a175cd-b61e-7992-8d03-54303f56c666",
        "同じ分に更新",
        at("2026-11-02T09:30:10+09:00"),
        { updatedAt: at("2026-11-02T09:30:50+09:00") }
      ),
      memoOf(
        "01a175cd-b61e-7992-8d03-54303f56c661",
        "同じ日に更新",
        at("2026-11-02T09:00:00+09:00"),
        { updatedAt: at("2026-11-02T19:05:00+09:00") }
      ),
      memoOf(
        "01a175cd-b61e-7992-8d03-54303f56c662",
        "翌日に更新",
        at("2026-11-01T22:10:00+09:00"),
        { updatedAt: at("2026-11-02T08:30:00+09:00") }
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

    await expect.element(page.getByText("投稿 9:30")).toBeVisible();
    await expect.element(page.getByText("投稿 9:00")).toBeVisible();
    await expect.element(page.getByText("更新 19:05")).toBeVisible();
    await expect.element(page.getByText("投稿 22:10")).toBeVisible();
    await expect.element(page.getByText("更新 11/2 8:30")).toBeVisible();
    // 未編集の行と、投稿と同じ分の更新には出さない。
    expect(page.getByText(/^更新 /u).elements()).toHaveLength(2);
  });

  test("一覧で年をまたぐ更新には年も付ける", async () => {
    const memo = memoOf(
      "01a175cd-b61e-7992-8d03-54303f56c667",
      "年をまたいで更新",
      at("2026-12-31T23:30:00+09:00"),
      { updatedAt: at("2027-01-01T08:30:00+09:00") }
    );

    await page.viewport(1280, 720);
    await render(
      <RouterProvider
        router={createTestRouter(
          () => (
            <MemoList memos={[memo]} />
          ),
          ["/"],
          "/"
        )}
      />
    );

    await expect.element(page.getByText("投稿 23:30")).toBeVisible();
    await expect.element(page.getByText("更新 2027/1/1 8:30")).toBeVisible();
  });

  test("検索結果では投稿・更新とも日付を付ける", async () => {
    const memo = memoOf(
      "01a175cd-b61e-7992-8d03-54303f56c664",
      "検索結果",
      at("2026-11-02T18:24:00+09:00"),
      { updatedAt: at("2026-11-03T09:10:00+09:00") }
    );

    await render(<MemoRowCard memo={memo} />);

    await expect.element(page.getByText("投稿 11/2 18:24")).toBeVisible();
    await expect.element(page.getByText("更新 11/3 9:10")).toBeVisible();
  });

  test("同じ分に保存しただけなら更新を出さない", async () => {
    const memo = memoOf(
      "01a175cd-b61e-7992-8d03-54303f56c665",
      "同じ分に更新",
      at("2026-11-02T09:00:10+09:00"),
      { updatedAt: at("2026-11-02T09:00:50+09:00") }
    );

    await render(<MemoRowCard memo={memo} />);

    await expect.element(page.getByText("投稿 11/2 9:00")).toBeVisible();
    expect(page.getByText(/^更新 /u).elements()).toHaveLength(0);
  });
});
