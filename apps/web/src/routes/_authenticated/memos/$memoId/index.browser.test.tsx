import { ORPCError } from "@orpc/client";
import type { HistoryState } from "@tanstack/react-router";
import type { MemoDetail } from "@turf-notes/api-contract/schemas";
import { memoId } from "@turf-notes/domain";
import { network } from "virtual:msw";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { memoOriginState } from "../../../../features/memo/memo-back";
import { renderApp } from "../../../../mocks/route.test-utils";
import {
  defaultMemoDetail,
  defaultMemos,
  mockImpl,
  rpcMockHandler,
} from "../../../../mocks/rpc";
import "./";
import "./edit";

const validMemoId = defaultMemoDetail.id;
const otherMemoId = memoId("01a175cd-b61e-7992-8d03-54303f56c659");

const openMenuAndChoose = async (item: "編集" | "削除") => {
  await userEvent.click(page.getByRole("button", { name: "その他の操作" }));
  await userEvent.click(
    page.getByRole("menuitem", { name: new RegExp(item, "u") })
  );
};

describe("メモ詳細", () => {
  afterEach(async () => {
    await page.viewport(1280, 720);
  });

  test("編集メニューから編集画面へ移動できる", async () => {
    const router = await renderApp(`/memos/${validMemoId}`);

    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();

    const backLink = page.getByRole("link", { name: "メモ一覧に戻る" });

    await expect.element(backLink).toHaveAttribute("href", "/");
    await expect.element(backLink).toHaveAttribute("title", "メモ一覧に戻る");
    backLink.element().focus();
    await expect.element(backLink).toHaveFocus();
    await expect.element(page.getByText("参照しているメモ")).toBeVisible();
    await expect
      .element(page.getByText("三連複の1点あたりの金額が多すぎる"))
      .toBeVisible();

    await openMenuAndChoose("編集");

    await expect
      .element(page.getByRole("form", { name: "メモを編集" }))
      .toBeVisible();
    await expect
      .element(page.getByLabelText("本文"))
      .toHaveValue(defaultMemoDetail.body);
    expect(router.state.location.pathname).toBe(`/memos/${validMemoId}/edit`);
  });

  test("削除を確定するとホームへ移動し、タグを取り直す", async () => {
    const refetched = Promise.withResolvers<undefined>();
    let listCalls = 0;

    network.use(
      rpcMockHandler({
        tags: {
          list: mockImpl.tags.list.handler(() => {
            listCalls += 1;

            if (listCalls > 1) {
              refetched.resolve(undefined);
            }

            return [];
          }),
        },
      })
    );

    const router = await renderApp(`/memos/${validMemoId}`);

    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();

    await openMenuAndChoose("削除");
    await expect
      .element(page.getByRole("heading", { name: "このメモを削除しますか？" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "削除" }));

    await expect.poll(() => router.state.location.pathname).toBe("/");
    await refetched.promise;
    expect(listCalls).toBeGreaterThan(1);
  });

  test("削除の確認はキャンセルにフォーカスし、キャンセルで閉じる", async () => {
    await renderApp(`/memos/${validMemoId}`);

    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();

    await openMenuAndChoose("削除");

    const cancel = page.getByRole("button", { name: /キャンセル/u });

    await expect.element(cancel).toHaveFocus();
    await userEvent.click(cancel);
    await expect
      .element(page.getByRole("heading", { name: "このメモを削除しますか？" }))
      .not.toBeInTheDocument();
  });

  test("削除がサーバーで失敗したら、ダイアログに理由を出す", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          delete: mockImpl.memos.delete.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    );

    const router = await renderApp(`/memos/${validMemoId}`);

    await openMenuAndChoose("削除");
    await userEvent.click(page.getByRole("button", { name: "削除" }));

    await expect
      .element(page.getByText("削除に失敗しました。もう一度お試しください。"))
      .toBeVisible();
    expect(router.state.location.pathname).toBe(`/memos/${validMemoId}`);
  });

  test("タグ詳細から開いたメモを削除すると、タグ詳細へ移動する", async () => {
    const router = await renderApp("/tags/3");

    await userEvent.click(
      page.getByRole("link", { name: /ソダシは道中で力みが出た/u })
    );
    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();
    await openMenuAndChoose("削除");
    await userEvent.click(page.getByRole("button", { name: "削除" }));

    await expect.poll(() => router.state.location.pathname).toBe("/tags/3");
  });

  test("同じメモの履歴に戻る削除でも、削除した画面に留まらない", async () => {
    await page.viewport(390, 844);
    const router = await renderApp(`/memos/${validMemoId}`);

    await router.navigate({
      params: { memoId: validMemoId },
      state: memoOriginState({ kind: "memo", memoId: validMemoId }),
      to: "/memos/$memoId",
    });
    await router.navigate({
      params: { memoId: validMemoId },
      state: memoOriginState({
        href: `/memos/${validMemoId}`,
        kind: "path",
      }),
      to: "/memos/$memoId",
    });
    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();

    await openMenuAndChoose("削除");
    await userEvent.click(page.getByRole("button", { name: "削除" }));

    await expect.poll(() => router.state.location.pathname).toBe("/");
  });

  test("削除したメモはタグ詳細の一覧からも消える", async () => {
    let deleted = false;

    network.use(
      rpcMockHandler({
        memos: {
          delete: mockImpl.memos.delete.handler(() => {
            deleted = true;

            return { ok: true };
          }),
          list: mockImpl.memos.list.handler(() => ({
            items: defaultMemos.filter(
              (memo) => !deleted || memo.id !== defaultMemoDetail.id
            ),
            nextCursor: null,
          })),
        },
      })
    );

    const router = await renderApp("/tags/3");

    await userEvent.click(
      page.getByRole("link", { name: /ソダシは道中で力みが出た/u })
    );
    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();
    await openMenuAndChoose("削除");
    await userEvent.click(page.getByRole("button", { name: "削除" }));

    await expect.poll(() => router.state.location.pathname).toBe("/tags/3");
    await expect
      .element(page.getByRole("status"))
      .toHaveTextContent("メモを削除しました");
    await expect
      .element(page.getByText(defaultMemoDetail.heading))
      .not.toBeInTheDocument();
  });

  test("レース・参照・被参照が無いメモでも詳細を出し、被参照は並べる", async () => {
    const custom: MemoDetail = {
      ...defaultMemoDetail,
      backlinks: [{ heading: "参照元のメモ", id: otherMemoId }],
      body: "本文",
      excerpt: "本文",
      heading: "見出し",
      id: otherMemoId,
      linkCount: 0,
      links: [],
      race: null,
      tags: [],
      title: "見出し",
    };

    network.use(
      rpcMockHandler({
        memos: {
          detail: mockImpl.memos.detail.handler(() => custom),
        },
      })
    );

    await renderApp(`/memos/${otherMemoId}`);

    await expect
      .element(page.getByRole("heading", { name: "見出し" }))
      .toBeVisible();
    await expect
      .element(page.getByText("このメモを参照しているメモ"))
      .toBeVisible();
    await expect
      .element(page.getByRole("link", { name: "参照元のメモ" }))
      .toBeVisible();
  });

  test("参照リンクで開いたメモの戻るは、参照元のメモへ戻る", async () => {
    await page.viewport(390, 844);

    const source: MemoDetail = {
      ...defaultMemoDetail,
      backlinks: [],
      heading: "参照元のメモ",
      id: validMemoId,
      links: [{ heading: "参照先のメモ", id: otherMemoId }],
      title: "参照元のメモ",
    };

    const target: MemoDetail = {
      ...defaultMemoDetail,
      backlinks: [],
      heading: "参照先のメモ",
      id: otherMemoId,
      links: [],
      title: "参照先のメモ",
    };

    network.use(
      rpcMockHandler({
        memos: {
          detail: mockImpl.memos.detail.handler(({ input }) =>
            input.id === otherMemoId ? target : source
          ),
        },
      })
    );

    const router = await renderApp(`/memos/${validMemoId}`);

    await userEvent.click(page.getByRole("link", { name: "参照先のメモ" }));
    await expect
      .element(page.getByRole("heading", { name: "参照先のメモ" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}`);
    await expect
      .element(page.getByRole("heading", { name: "参照元のメモ" }))
      .toBeVisible();
  });

  test("モバイルの戻るは、一覧以外から開いたときホームへ移動する", async () => {
    await page.viewport(390, 844);

    const router = await renderApp(`/memos/${validMemoId}`);

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/");
  });

  test("タグ詳細から開いたメモの戻るは、そのタグ詳細へ移動する", async () => {
    await page.viewport(390, 844);
    const router = await renderApp("/tags/3");

    await expect
      .element(page.getByRole("heading", { name: "展開" }))
      .toBeVisible();
    await userEvent.click(
      page.getByRole("link", { name: /ソダシは道中で力みが出た/u })
    );
    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/tags/3");
    await expect
      .element(page.getByRole("heading", { name: "展開" }))
      .toBeVisible();
  });

  test("タグ詳細から開いたメモを編集して戻っても、タグ詳細へ戻れる", async () => {
    await page.viewport(390, 844);
    const router = await renderApp("/tags/3");

    await userEvent.click(
      page.getByRole("link", { name: /ソダシは道中で力みが出た/u })
    );
    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();
    await openMenuAndChoose("編集");
    await expect
      .element(page.getByRole("form", { name: "メモを編集" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));
    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}`);
    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));
    await expect.poll(() => router.state.location.pathname).toBe("/tags/3");
  });

  test("タグ詳細から開いたメモのデスクトップの戻るリンクで、そのタグ詳細へ移動する", async () => {
    const router = await renderApp("/tags/3");

    await userEvent.click(
      page.getByRole("link", { name: /ソダシは道中で力みが出た/u })
    );
    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();
    const backLink = page.getByRole("link", { name: "タグに戻る" });

    await expect.element(backLink).toHaveAttribute("href", "/tags/3");
    await expect.element(backLink).toHaveAttribute("title", "タグに戻る");
    await userEvent.click(backLink);

    await expect.poll(() => router.state.location.pathname).toBe("/tags/3");
  });

  test("参照リンクで開いたメモを削除すると、参照元のメモへ戻る", async () => {
    await page.viewport(390, 844);

    const source: MemoDetail = {
      ...defaultMemoDetail,
      backlinks: [],
      heading: "参照元のメモ",
      id: validMemoId,
      links: [{ heading: "参照先のメモ", id: otherMemoId }],
      title: "参照元のメモ",
    };

    const target: MemoDetail = {
      ...defaultMemoDetail,
      backlinks: [],
      heading: "参照先のメモ",
      id: otherMemoId,
      links: [],
      title: "参照先のメモ",
    };

    network.use(
      rpcMockHandler({
        memos: {
          detail: mockImpl.memos.detail.handler(({ input }) =>
            input.id === otherMemoId ? target : source
          ),
        },
      })
    );

    const router = await renderApp("/tags/3");

    await userEvent.click(
      page.getByRole("link", { name: /ソダシは道中で力みが出た/u })
    );
    await userEvent.click(page.getByRole("link", { name: "参照先のメモ" }));
    await expect
      .element(page.getByRole("heading", { name: "参照先のメモ" }))
      .toBeVisible();
    await openMenuAndChoose("削除");
    await userEvent.click(page.getByRole("button", { name: "削除" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}`);
    await expect
      .element(page.getByRole("heading", { name: "参照元のメモ" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/tags/3");
  });

  test("履歴を戻れないときは race の origin へ移動する", async () => {
    await page.viewport(390, 844);
    const router = await renderApp(`/memos/${validMemoId}`);

    await router.navigate({
      params: { memoId: validMemoId },
      state: (previous: HistoryState) => ({
        ...previous,
        memoOrigin: {
          date: "2026-11-02",
          kind: "race" as const,
          raceNumber: "11",
          venue: "東京",
        },
      }),
      to: "/memos/$memoId",
    });
    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe("/races/2026-11-02/東京/11");
  });

  test("履歴を戻れないときは search の origin へ移動する", async () => {
    await page.viewport(390, 844);
    const router = await renderApp(`/memos/${validMemoId}`);

    await router.navigate({
      params: { memoId: validMemoId },
      state: (previous: HistoryState) => ({
        ...previous,
        memoOrigin: { kind: "search" as const, q: "ソダシ" },
      }),
      to: "/memos/$memoId",
    });
    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/search");
    expect(router.state.location.search).toMatchObject({ q: "ソダシ" });
  });

  test("タグ詳細から開いたメモを編集して保存したあとも、タグ詳細へ戻れる", async () => {
    const router = await renderApp("/tags/3");

    await userEvent.click(
      page.getByRole("link", { name: /ソダシは道中で力みが出た/u })
    );
    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();
    await openMenuAndChoose("編集");
    await userEvent.fill(page.getByLabelText("本文"), "書き直した本文");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}`);
    await userEvent.click(page.getByRole("link", { name: "タグに戻る" }));
    await expect.poll(() => router.state.location.pathname).toBe("/tags/3");
  });

  test("存在しないメモは「見つかりません」を出す", async () => {
    await renderApp(`/memos/${otherMemoId}`);

    await expect
      .element(page.getByText(/メモが見つかりません。/u))
      .toBeVisible();
  });

  test("uuid でない id は問い合わせず「見つかりません」を出す", async () => {
    await renderApp("/memos/not-a-uuid");

    await expect
      .element(page.getByText(/メモが見つかりません。/u))
      .toBeVisible();
  });

  test("取得が未認証・不存在以外で失敗したら読み込み失敗を出し、再試行できる", async () => {
    let calls = 0;

    network.use(
      rpcMockHandler({
        memos: {
          detail: mockImpl.memos.detail.handler(() => {
            calls += 1;

            if (calls === 1) {
              throw new ORPCError("INTERNAL_SERVER_ERROR");
            }

            return defaultMemoDetail;
          }),
        },
      })
    );

    await renderApp(`/memos/${validMemoId}`);

    await expect
      .element(page.getByText(/読み込みに失敗しました。/u))
      .toBeVisible();
    await userEvent.click(
      page.getByRole("button", { name: "もう一度読み込む" })
    );

    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();
  });
});

describe("メモ編集ルート", () => {
  test("uuid でない id は問い合わせず「見つかりません」を出す", async () => {
    await renderApp("/memos/not-a-uuid/edit");

    await expect
      .element(page.getByText(/メモが見つかりません。/u))
      .toBeVisible();
  });

  test("存在しないメモは「見つかりません」を出す", async () => {
    await renderApp(`/memos/${otherMemoId}/edit`);

    await expect
      .element(page.getByText(/メモが見つかりません。/u))
      .toBeVisible();
  });

  test("取得が未認証・不存在以外で失敗したら読み込み失敗を出し、再試行できる", async () => {
    let calls = 0;

    network.use(
      rpcMockHandler({
        memos: {
          detail: mockImpl.memos.detail.handler(() => {
            calls += 1;

            if (calls === 1) {
              throw new ORPCError("INTERNAL_SERVER_ERROR");
            }

            return defaultMemoDetail;
          }),
        },
      })
    );

    await renderApp(`/memos/${validMemoId}/edit`);

    await expect
      .element(page.getByText(/読み込みに失敗しました。/u))
      .toBeVisible();
    await userEvent.click(
      page.getByRole("button", { name: "もう一度読み込む" })
    );

    await expect
      .element(page.getByRole("form", { name: "メモを編集" }))
      .toBeVisible();
  });
});

describe("新規メモルート", () => {
  afterEach(async () => {
    await page.viewport(1280, 720);
  });

  test("モバイルでは上部バーのメニューを出さず、戻るヘッダーを出す", async () => {
    await page.viewport(390, 844);

    await renderApp("/memos/new");

    await expect
      .element(page.getByRole("button", { name: "戻る" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "メニュー" }))
      .not.toBeInTheDocument();
  });

  test("新規メモの画面を描く", async () => {
    await renderApp("/memos/new");

    await expect
      .element(page.getByRole("form", { name: "新規メモ" }))
      .toBeVisible();
    await expect.element(page.getByLabelText("本文")).toBeVisible();
  });
});
