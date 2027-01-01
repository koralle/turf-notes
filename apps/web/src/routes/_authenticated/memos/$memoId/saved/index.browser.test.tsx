import { ORPCError } from "@orpc/client";
import { memoId } from "@turf-notes/domain";
import { network } from "virtual:msw";
import { describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { renderApp } from "../../../../../mocks/route.test-utils";
import {
  defaultMemoDetail,
  mockImpl,
  rpcMockHandler,
} from "../../../../../mocks/rpc";
import "./";
import "../index";
import "../edit";

const validMemoId = defaultMemoDetail.id;
const otherMemoId = memoId("01a175cd-b61e-7992-8d03-54303f56c659");

describe("メモ保存完了画面", () => {
  test("保存した内容と日時を出し、主ボタンに初期フォーカスと説明が付く", async () => {
    const router = await renderApp(`/memos/${validMemoId}/saved?created=true`);

    await expect
      .element(page.getByRole("heading", { level: 1, name: "保存しました" }))
      .toBeVisible();
    await expect.element(page.getByText("保存した日時")).toBeVisible();
    await expect.element(page.getByText("2026/11/2 19:05")).toBeVisible();
    await expect
      .element(page.getByText(defaultMemoDetail.heading))
      .toBeVisible();
    await expect
      .element(page.getByText("ソダシ", { exact: true }))
      .toBeVisible();

    const primary = page.getByRole("button", { name: "メモを見る" });

    await expect.element(primary).toHaveFocus();
    const describedBy = primary.element().getAttribute("aria-describedby");

    expect(describedBy).not.toBeNull();
    expect(
      document.querySelector(`[id="${describedBy ?? ""}"]`)?.textContent
    ).toBe("保存しました");

    const main = page.getByRole("main").element();

    expect(main.querySelectorAll('[role="status"], [aria-live]')).toHaveLength(
      0
    );
    expect(router.state.location.pathname).toBe(`/memos/${validMemoId}/saved`);
  });

  test("新規保存の完了画面は新規メモボタンを出し、メモを見る・編集・新規メモへ進める", async () => {
    const router = await renderApp(`/memos/${validMemoId}/saved?created=true`);

    await expect
      .element(page.getByRole("button", { name: "新規メモ" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "メモを見る" }));
    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}`);
  });

  test("編集ボタンから編集画面へ進める", async () => {
    const router = await renderApp(`/memos/${validMemoId}/saved?created=true`);

    await userEvent.click(page.getByRole("button", { name: "編集" }));
    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}/edit`);
  });

  test("新規メモボタンから新規作成へ進める", async () => {
    const router = await renderApp(`/memos/${validMemoId}/saved?created=true`);

    await userEvent.click(page.getByRole("button", { name: "新規メモ" }));
    await expect.poll(() => router.state.location.pathname).toBe("/memos/new");
  });

  test("更新保存の完了画面には新規メモボタンがない", async () => {
    await renderApp(`/memos/${validMemoId}/saved`);

    await expect
      .element(page.getByRole("button", { name: "メモを見る" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "編集" }))
      .toBeVisible();
    expect(
      page.getByRole("button", { name: "新規メモ" }).elements()
    ).toStrictEqual([]);
  });

  test("created=true を直接開いても新規メモボタンが出る", async () => {
    await renderApp(`/memos/${validMemoId}/saved?created=true`);

    await expect
      .element(page.getByRole("button", { name: "新規メモ" }))
      .toBeVisible();
  });

  test("取得が想定外の理由で失敗したら読み込み失敗を出す", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          detail: mockImpl.memos.detail.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    );

    await renderApp(`/memos/${validMemoId}/saved`);

    await expect
      .element(page.getByText(/読み込みに失敗しました。/u))
      .toBeVisible();
  });

  test("レース情報が無いメモでも保存内容を出せる", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          detail: mockImpl.memos.detail.handler(() => ({
            ...defaultMemoDetail,
            race: null,
          })),
        },
      })
    );

    await renderApp(`/memos/${validMemoId}/saved`);

    await expect
      .element(page.getByText(defaultMemoDetail.heading))
      .toBeVisible();
    expect(page.getByText("東京", { exact: true }).elements()).toStrictEqual(
      []
    );
  });

  test("既に別の要素にフォーカスしていれば主ボタンへ移さない", async () => {
    const outside = document.createElement("button");

    document.body.append(outside);
    outside.focus();

    try {
      await renderApp(`/memos/${validMemoId}/saved`);
      await expect
        .element(page.getByRole("button", { name: "メモを見る" }))
        .toBeVisible();

      const { promise, resolve } = Promise.withResolvers<undefined>();

      window.requestAnimationFrame(() => {
        resolve(undefined);
      });
      await promise;

      expect(document.activeElement).toBe(outside);
    } finally {
      outside.remove();
    }
  });

  test("存在しないメモと uuid でない id は見つかりませんを出す", async () => {
    await renderApp(`/memos/${otherMemoId}/saved`);

    await expect
      .element(page.getByText(/メモが見つかりません。/u))
      .toBeVisible();
  });

  test("uuid でない id は問い合わせず見つかりませんを出す", async () => {
    await renderApp("/memos/not-a-uuid/saved");

    await expect
      .element(page.getByText(/メモが見つかりません。/u))
      .toBeVisible();
  });
});
