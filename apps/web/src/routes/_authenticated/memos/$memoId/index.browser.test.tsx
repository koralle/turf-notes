import { ORPCError } from "@orpc/client";
import type { MemoDetail } from "@turf-notes/api-contract/schemas";
import { memoId } from "@turf-notes/domain";
import { network } from "virtual:msw";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { replaceBody } from "../../../../features/memo/memo-editor/test-utils";
import { renderApp } from "../../../../mocks/route.test-utils";
import "./";
import "./edit";
import {
  defaultMemoDetail,
  mockImpl,
  rpcMockHandler,
} from "../../../../mocks/rpc";

const validMemoId = defaultMemoDetail.id;
const otherMemoId = memoId("01a175cd-b61e-7992-8d03-54303f56c659");

const openMenuAndChoose = async (item: "編集" | "削除") => {
  await userEvent.click(page.getByRole("button", { name: "その他の操作" }));
  await userEvent.click(
    page.getByRole("menuitem", { name: new RegExp(item, "u") })
  );
};

const openEditFromHome = async (
  router: Awaited<ReturnType<typeof renderApp>>
) => {
  await expect
    .element(page.getByText("ソダシは道中で力みが出た"))
    .toBeVisible();

  await router.navigate({
    params: { memoId: validMemoId },
    to: "/memos/$memoId",
  });
  await expect
    .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
    .toBeVisible();

  await openMenuAndChoose("編集");
  await expect
    .element(page.getByRole("form", { name: "メモを編集" }))
    .toBeVisible();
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
    backLink.element().focus();
    await expect.element(backLink).toHaveFocus();
    await expect.element(page.getByText("参照しているメモ")).toBeVisible();
    await expect
      .element(page.getByText("三連複の1点あたりの金額が多すぎる"))
      .toBeVisible();
    await expect.element(page.getByText("投稿 2026/11/2 18:24")).toBeVisible();
    await expect.element(page.getByText("更新 2026/11/2 19:05")).toBeVisible();

    await openMenuAndChoose("編集");

    await expect
      .element(page.getByRole("form", { name: "メモを編集" }))
      .toBeVisible();
    await expect
      .element(page.getByLabelText("本文"))
      .toHaveTextContent(
        "道中で力みが出て、折り合いを欠いた。次走は距離短縮で見直し"
      );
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

  test("未編集のメモには更新を出さない", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          detail: mockImpl.memos.detail.handler(() => ({
            ...defaultMemoDetail,
            updatedAt: defaultMemoDetail.createdAt,
          })),
        },
      })
    );

    await renderApp(`/memos/${validMemoId}`);

    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();
    await expect.element(page.getByText("投稿 2026/11/2 18:24")).toBeVisible();
    expect(page.getByText(/^更新 /u).elements()).toHaveLength(0);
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

  test("モバイルの戻るは、履歴が無ければホームへ移動する", async () => {
    await page.viewport(390, 844);

    const router = await renderApp(`/memos/${validMemoId}`);

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/");
  });

  test("モバイルの戻るは、履歴があれば前の画面へ戻る", async () => {
    await page.viewport(390, 844);

    const router = await renderApp("/");
    await expect
      .element(page.getByText("ソダシは道中で力みが出た"))
      .toBeVisible();

    await router.navigate({
      to: "/memos/$memoId",
      params: { memoId: validMemoId },
    });
    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/");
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
  afterEach(async () => {
    await page.viewport(1280, 720);
  });

  test("詳細から編集へ進み、戻ると詳細→ホームへ戻れる", async () => {
    await page.viewport(390, 844);

    const router = await renderApp("/");

    await openEditFromHome(router);

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}`);

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/");
  });

  test("編集を直接開いたときの戻るは詳細へ移動し、詳細の戻るでホームへ戻れる", async () => {
    await page.viewport(390, 844);

    const router = await renderApp(`/memos/${validMemoId}/edit`);

    await expect
      .element(page.getByRole("form", { name: "メモを編集" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}`);

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/");
  });

  test("編集を直接開いて保存すると完了画面へ移動し、メモを見ると詳細へ進める", async () => {
    await page.viewport(390, 844);

    const router = await renderApp(`/memos/${validMemoId}/edit`);

    await expect
      .element(page.getByRole("form", { name: "メモを編集" }))
      .toBeVisible();

    await replaceBody("書き直した本文");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}/saved`);
    await expect
      .element(page.getByRole("heading", { name: "保存しました" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "メモを見る" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}`);
    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();
  });

  test("既存メモを未保存で離脱すると確認バーを出し、編集を続けると履歴を保ち、破棄で詳細へ戻る", async () => {
    await page.viewport(390, 844);

    const router = await renderApp("/");

    await openEditFromHome(router);

    await replaceBody("書きかけの本文");
    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect
      .element(page.getByText("保存していない変更があります。"))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "編集を続ける" }));

    await expect
      .element(page.getByText("保存していない変更があります。"))
      .not.toBeInTheDocument();
    await expect
      .element(page.getByLabelText("本文"))
      .toHaveTextContent("書きかけの本文");
    expect(router.state.location.pathname).toBe(`/memos/${validMemoId}/edit`);

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect
      .element(page.getByText("保存していない変更があります。"))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "破棄して移動" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}`);
  });

  test("既存メモを未保存のまま戻るを連打しても、破棄先は詳細になる", async () => {
    await page.viewport(390, 844);

    const router = await renderApp("/");

    await openEditFromHome(router);

    await replaceBody("書きかけの本文");

    const back = page.getByRole("button", { name: "戻る" });

    await userEvent.click(back);
    await userEvent.click(back);

    await expect
      .element(page.getByText("保存していない変更があります。"))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "破棄して移動" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}`);
  });

  test("既存メモで確認バーを出したまま保存すると完了画面へ移動する", async () => {
    await page.viewport(390, 844);

    const router = await renderApp("/");

    await openEditFromHome(router);

    await replaceBody("書きかけの本文");
    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect
      .element(page.getByText("保存していない変更があります。"))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}/saved`);
    await expect
      .element(page.getByRole("heading", { name: "保存しました" }))
      .toBeVisible();
    await expect
      .element(page.getByText("保存していない変更があります。"))
      .not.toBeInTheDocument();

    await userEvent.click(page.getByRole("button", { name: "メモを見る" }));
    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}`);

    router.history.back();
    await expect
      .poll(() => router.state.location.pathname)
      .not.toBe(`/memos/${validMemoId}/saved`);
    expect(router.state.location.pathname).not.toBe(
      `/memos/${validMemoId}/edit`
    );
  });

  test("ブラウザの戻るで確認バーを出した後、アプリの戻るを押して破棄しても詳細へ戻る", async () => {
    await page.viewport(390, 844);

    const router = await renderApp("/");

    await openEditFromHome(router);

    await replaceBody("書きかけの本文");
    window.history.back();

    await expect
      .element(page.getByText("保存していない変更があります。"))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect
      .element(page.getByText("保存していない変更があります。"))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "破棄して移動" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}`);
  });

  test("既存メモを保存すると完了画面から詳細へ進み、戻るで完了画面や編集画面に戻らない", async () => {
    await page.viewport(390, 844);

    const router = await renderApp("/");

    await openEditFromHome(router);

    await replaceBody("書き直した本文");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}/saved`);
    await expect
      .element(page.getByRole("heading", { name: "保存しました" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "メモを見る" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}`);
    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();

    router.history.back();
    await expect
      .poll(() => router.state.location.pathname)
      .not.toBe(`/memos/${validMemoId}/saved`);
    expect(router.state.location.pathname).not.toBe(
      `/memos/${validMemoId}/edit`
    );

    router.history.back();
    await expect.poll(() => router.state.location.pathname).toBe("/");
  });

  test("新規メモを保存すると完了画面へ移動し、新規メモボタンから次の作成へ進める", async () => {
    await page.viewport(390, 844);

    network.use(
      rpcMockHandler({
        memos: {
          create: mockImpl.memos.create.handler(() => ({
            id: defaultMemoDetail.id,
          })),
        },
      })
    );

    const router = await renderApp("/memos/new");

    await expect
      .element(page.getByRole("form", { name: "新規メモ" }))
      .toBeVisible();

    await replaceBody("書きかけの本文");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}/saved`);
    await expect
      .element(page.getByRole("heading", { name: "保存しました" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "新規メモ" }));

    await expect.poll(() => router.state.location.pathname).toBe("/memos/new");
  });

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

  test("新規メモの戻るは、履歴があれば前の画面へ戻る", async () => {
    await page.viewport(390, 844);

    const router = await renderApp("/tags");

    await expect
      .element(page.getByRole("heading", { name: "タグ" }))
      .toBeVisible();

    await router.navigate({ to: "/memos/new" });
    await expect
      .element(page.getByRole("form", { name: "新規メモ" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/tags");
  });

  test("新規メモで確認バーを出したまま保存すると詳細へ移動し、戻るで前の画面に帰れる", async () => {
    await page.viewport(390, 844);

    network.use(
      rpcMockHandler({
        memos: {
          create: mockImpl.memos.create.handler(() => ({
            id: defaultMemoDetail.id,
          })),
        },
      })
    );

    const router = await renderApp("/tags");

    await expect
      .element(page.getByRole("heading", { name: "タグ" }))
      .toBeVisible();

    await router.navigate({ to: "/memos/new" });
    await expect
      .element(page.getByRole("form", { name: "新規メモ" }))
      .toBeVisible();

    await replaceBody("書きかけの本文");
    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect
      .element(page.getByText("保存していない変更があります。"))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}/saved`);
    await expect
      .element(page.getByRole("heading", { name: "保存しました" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "メモを見る" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}`);
    expect(window.location.pathname).toBe(`/memos/${validMemoId}`);
    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/tags");
  });

  test("新規メモを直接開いて確認バーを出したまま保存すると詳細へ移動し、戻るでホームへ帰れる", async () => {
    await page.viewport(390, 844);

    network.use(
      rpcMockHandler({
        memos: {
          create: mockImpl.memos.create.handler(() => ({
            id: defaultMemoDetail.id,
          })),
        },
      })
    );

    const router = await renderApp("/memos/new");

    await expect
      .element(page.getByRole("form", { name: "新規メモ" }))
      .toBeVisible();

    await replaceBody("書きかけの本文");
    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect
      .element(page.getByText("保存していない変更があります。"))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}/saved`);
    await expect
      .element(page.getByRole("heading", { name: "保存しました" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "メモを見る" }));

    await expect
      .poll(() => router.state.location.pathname)
      .toBe(`/memos/${validMemoId}`);
    expect(window.location.pathname).toBe(`/memos/${validMemoId}`);
    await expect
      .element(page.getByRole("heading", { name: defaultMemoDetail.heading }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.poll(() => router.state.location.pathname).toBe("/");
  });
});
