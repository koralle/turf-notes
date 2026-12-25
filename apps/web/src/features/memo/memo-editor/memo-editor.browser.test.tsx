import { ORPCError } from "@orpc/client";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import type {
  MemoCreateInput,
  MemoDetail,
} from "@turf-notes/api-contract/schemas";
import { memoId, tagId } from "@turf-notes/domain";
import { delay } from "msw";
import { network } from "virtual:msw";
import { afterEach, beforeEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { MemoEditor } from ".";
import { mockImpl, rpcMockHandler } from "../../../mocks/rpc";
import { createAppQueryClient } from "../../../rpc/query-client";

const savedMemoId = memoId("01a175cd-b61e-7992-8d03-54303f56c699");

/** 保存が何回サーバーへ届いたか。Enter や連打で増えないことを見る。 */
let createCalls = 0;

beforeEach(() => {
  createCalls = 0;
});

afterEach(async () => {
  await page.viewport(1280, 720);
});

/** 保存の遅延を差し込む。`delayMs` が 0 なら数えるだけ。 */
const useCountingCreate = (delayMs = 0) => {
  network.use(
    rpcMockHandler({
      memos: {
        create: mockImpl.memos.create.handler(async () => {
          createCalls += 1;
          await delay(delayMs);

          return { id: savedMemoId };
        }),
      },
    })
  );
};

const renderEditor = async (memo?: MemoDetail) => {
  const rootRoute = createRootRoute();

  const homeRoute = createRoute({
    component: () => <div>ホーム</div>,
    getParentRoute: () => rootRoute,
    path: "/",
  });

  const editorRoute = createRoute({
    component: () =>
      memo === undefined ? <MemoEditor /> : <MemoEditor memo={memo} />,
    getParentRoute: () => rootRoute,
    path: "/memos/new",
  });

  // 保存のあとの遷移先。遷移そのものもここで確かめる。
  const detailRoute = createRoute({
    component: () => <div>保存しました</div>,
    getParentRoute: () => rootRoute,
    path: "/memos/$memoId",
  });

  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ["/memos/new"] }),
    routeTree: rootRoute.addChildren([homeRoute, editorRoute, detailRoute]),
  });

  return await render(
    <QueryClientProvider client={createAppQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
};

describe("MemoEditor のフォーム", () => {
  test("フォーム・レースのグループ・ラベルが支援技術から辿れる", async () => {
    await renderEditor();

    await expect
      .element(page.getByRole("form", { name: "新規メモ" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("group", { name: "レース" }))
      .toBeVisible();
    await expect.element(page.getByLabelText("本文")).toBeVisible();
    await expect
      .element(page.getByLabelText("参照するメモを検索"))
      .toBeVisible();
  });

  test("本文が空のまま保存を押すと、本文のすぐ上にエラーが出て本文にフォーカスが移る", async () => {
    await renderEditor();

    const save = page.getByRole("button", { name: "保存" });

    await expect.element(save).toBeEnabled();
    await userEvent.click(save);

    await expect
      .element(page.getByText("本文を入力してください"))
      .toBeVisible();
    await expect.element(page.getByLabelText("本文")).toHaveFocus();
    await expect
      .element(page.getByLabelText("本文"))
      .toHaveAttribute("aria-invalid", "true");
  });

  test("開催日を入れて保存を押すと、3つ組の欠けを競馬場の欄で知らせる", async () => {
    await renderEditor();

    // 本文は先に埋めておく（本文のエラーが最優先でフォーカスを取るため）。
    await userEvent.fill(page.getByLabelText("本文"), "道中で力みが出た。");

    // 日付は年・月・日のセグメントに分かれている。打ち込むと次の欄へ送られる。
    const year = page.getByRole("spinbutton").first();

    await userEvent.click(year);
    await userEvent.type(year, "20261102");

    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .element(
        page.getByText("開催日・競馬場・レース番号は3つそろえてください")
      )
      .toBeVisible();
    await expect.element(page.getByLabelText("競馬場")).toHaveFocus();
  });

  test("競馬場とレース番号だけ入れて保存を押すと、開催日の欄にフォーカスが移る", async () => {
    await renderEditor();

    await userEvent.fill(page.getByLabelText("本文"), "道中で力みが出た。");

    await userEvent.click(page.getByRole("button", { name: /競馬場/u }));
    await userEvent.click(page.getByRole("option", { name: "東京" }));
    await userEvent.click(page.getByRole("button", { name: /レース番号/u }));
    await userEvent.click(page.getByRole("option", { name: "11R" }));

    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .element(
        page.getByText("開催日・競馬場・レース番号は3つそろえてください")
      )
      .toBeVisible();
    await expect.element(page.getByRole("spinbutton").first()).toHaveFocus();
  });

  test("Enter では保存せず、タグはモーダルで完了してから付ける", async () => {
    useCountingCreate();
    await renderEditor();

    await userEvent.type(
      page.getByLabelText("タイトル"),
      "天皇賞（秋）{Enter}"
    );

    await expect
      .element(page.getByLabelText("タイトル"))
      .toHaveValue("天皇賞（秋）");
    expect(createCalls).toBe(0);

    await userEvent.click(page.getByRole("button", { name: "タグを追加" }));
    await userEvent.type(
      page.getByLabelText("タグを検索・追加"),
      "イクイノックス{Enter}"
    );
    await userEvent.click(page.getByRole("button", { name: "完了" }));
    // チップは display: contents のセルの中に居るので、ロールのクエリでは引けない。
    expect(
      document.querySelector('[aria-label="イクイノックス を外す"]')
    ).not.toBeNull();
    expect(createCalls).toBe(0);
  });

  test("保存中は保留として読み上げ、連打しても1回しか送らない", async () => {
    useCountingCreate(200);
    await renderEditor();

    await userEvent.fill(page.getByLabelText("本文"), "道中で力みが出た。");

    await userEvent.click(page.getByRole("button", { name: "保存" }));

    const pending = page.getByRole("button", { name: "保存しています" });

    await expect.element(pending).toBeVisible();
    await expect.element(pending).toHaveAttribute("data-pending", "true");
    // 保留のあいだは RAC が押せなくするので、連打しても送信は増えない。
    await expect.element(pending).toHaveAttribute("aria-disabled", "true");

    // ボタン経由でなくても、保存中の submit は弾く。
    const form = page.getByRole("form", { name: "新規メモ" }).element();

    if (!(form instanceof HTMLFormElement)) {
      throw new TypeError("新規メモの form がありません");
    }

    form.requestSubmit();

    await expect.element(page.getByText("保存しました")).toBeVisible();
    expect(createCalls).toBe(1);
  });

  test("409（memo-conflict）のときは読み込み直しを促し、ErrorBoundary には落ちず再送信できる", async () => {
    let updateCalls = 0;

    network.use(
      rpcMockHandler({
        memos: {
          update: mockImpl.memos.update.handler(({ errors, input }) => {
            updateCalls += 1;

            if (updateCalls === 1) {
              throw errors["memo-conflict"]();
            }

            return { id: input.id };
          }),
        },
      })
    );

    const existing: MemoDetail = {
      backlinks: [],
      body: "元の本文",
      createdAt: Date.parse("2026-11-02T18:24:00+09:00"),
      excerpt: "元の本文",
      heading: "元の本文",
      id: savedMemoId,
      linkCount: 0,
      links: [],
      race: null,
      tags: [],
      title: null,
      version: 1,
    };

    await renderEditor(existing);
    await userEvent.fill(page.getByLabelText("本文"), "書き直した本文");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .element(
        page
          .getByText("他の画面で更新されています。読み込み直してください")
          .first()
      )
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "保存" }))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect.element(page.getByText("保存しました")).toBeVisible();
    expect(updateCalls).toBe(2);
  });

  test("保存がサーバーエラーになったら理由を出す", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          create: mockImpl.memos.create.handler(() => {
            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    );

    await renderEditor();

    await userEvent.fill(page.getByLabelText("本文"), "道中で力みが出た。");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect
      .element(page.getByText("保存に失敗しました").first())
      .toBeVisible();
  });

  test("保存には、打ち込んだタグを作って id を足した中身を送る", async () => {
    // Arrange
    const createdTagId = tagId(100);
    let sent: MemoCreateInput | null = null;

    network.use(
      rpcMockHandler({
        memos: {
          create: mockImpl.memos.create.handler(({ input }) => {
            sent = input;

            return { id: savedMemoId };
          }),
        },
        tags: {
          create: mockImpl.tags.create.handler(() => ({
            id: createdTagId,
            kind: "theme",
            name: "イクイノックス",
          })),
        },
      })
    );

    await renderEditor();

    // Act
    await userEvent.fill(page.getByLabelText("本文"), "道中で力みが出た。");
    await userEvent.click(page.getByRole("button", { name: "タグを追加" }));
    await userEvent.type(
      page.getByLabelText("タグを検索・追加"),
      "イクイノックス{Enter}"
    );
    // モーダルの下書きは「完了」で確定してから保存する。
    await userEvent.click(page.getByRole("button", { name: "完了" }));
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect.element(page.getByText("保存しました")).toBeVisible();

    // Assert
    expect(sent).toStrictEqual({
      body: "道中で力みが出た。",
      linkIds: [],
      race: null,
      tagIds: [createdTagId],
      title: null,
    });
  });
});

const existingMemo = (): MemoDetail => ({
  backlinks: [],
  body: "元の本文",
  createdAt: Date.parse("2026-11-02T18:24:00+09:00"),
  excerpt: "元の本文",
  heading: "元の本文",
  id: savedMemoId,
  linkCount: 1,
  links: [
    {
      heading: "三連複の1点あたりの金額が多すぎる",
      id: memoId("01a175cd-b66d-7d8c-ab56-99e9e46cfefc"),
    },
  ],
  race: null,
  tags: [
    { id: tagId(1), kind: "horse", name: "ソダシ" },
    { id: tagId(2), kind: "person", name: "武豊" },
  ],
  title: "元のタイトル",
  version: 1,
});

describe("MemoEditor の要素の操作", () => {
  test("レース名を入力できる", async () => {
    await renderEditor(existingMemo());

    await userEvent.fill(page.getByLabelText("レース名"), "天皇賞(秋)");
    expect(page.getByLabelText("レース名").element()).toHaveValue("天皇賞(秋)");
  });

  test("既存の参照を外して選び直せる", async () => {
    await renderEditor(existingMemo());

    const removeButton = page.getByRole("button", {
      name: "三連複の1点あたりの金額が多すぎる を外す",
    });

    await userEvent.click(removeButton);
    await expect.element(removeButton).not.toBeInTheDocument();

    await userEvent.type(page.getByLabelText("参照するメモを検索"), "三連複");
    await userEvent.click(
      page.getByRole("button", {
        name: "三連複の1点あたりの金額が多すぎる",
      })
    );
    await expect.element(removeButton).toBeVisible();
  });

  test("既存のタグと保留タグを外せる", async () => {
    const screen = await renderEditor(existingMemo());

    // タグのチップは display: contents のセルの中に居るので、ロールのクエリでは引けない。
    const removeButton = (name: string): HTMLElement => {
      const button = screen.container.querySelector<HTMLElement>(
        `[aria-label="${name} を外す"]`
      );

      if (button === null) {
        throw new Error(`${name} を外すボタンがありません`);
      }

      return button;
    };

    await userEvent.click(removeButton("ソダシ"));
    await expect
      .poll(() =>
        screen.container.querySelector('[aria-label="ソダシ を外す"]')
      )
      .toBeNull();
    expect(
      screen.container.querySelector('[aria-label="武豊 を外す"]')
    ).not.toBeNull();

    await userEvent.click(page.getByRole("button", { name: "タグを追加" }));
    await userEvent.type(
      page.getByLabelText("タグを検索・追加"),
      "新タグ{Enter}"
    );
    await userEvent.click(page.getByRole("button", { name: "完了" }));
    await userEvent.click(removeButton("新タグ"));
    await expect
      .poll(() =>
        screen.container.querySelector('[aria-label="新タグ を外す"]')
      )
      .toBeNull();
  });

  test("スマートフォンではヘッダーの戻るでホームへ移動する", async () => {
    await page.viewport(390, 844);
    await renderEditor();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.element(page.getByText("ホーム")).toBeVisible();
  });
});

describe("保存していない変更があるときの離脱", () => {
  test("戻ろうとすると確認バーが出て、破棄を選ぶまで移動しない", async () => {
    await renderEditor();

    await userEvent.fill(page.getByLabelText("本文"), "道中で力みが出た。");
    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect
      .element(page.getByText("保存していない変更があります。"))
      .toBeVisible();
    await expect.element(page.getByLabelText("本文")).toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "破棄して移動" }));

    await expect.element(page.getByText("ホーム")).toBeVisible();
  });

  test("確認バーは戻るボタンを隠さず、編集を続けると先頭の欄にフォーカスが戻る", async () => {
    await renderEditor();

    await userEvent.fill(page.getByLabelText("本文"), "道中で力みが出た。");
    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    const back = page.getByRole("button", { name: "戻る" }).element();
    const rect = back.getBoundingClientRect();

    // 中心がバーに覆われていないこと。重なっていると、見えない戻るボタンに
    // キーボードで入ってしまう（2.4.11）。
    expect(
      back.contains(
        document.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2
        )
      )
    ).toBe(true);

    await userEvent.click(page.getByRole("button", { name: "編集を続ける" }));

    // バーの削除でフォーカスが body に落ちない（2.4.3）。
    await expect.element(page.getByLabelText("タイトル")).toHaveFocus();
  });

  test("何も変えていなければ、戻るでそのまま移動する", async () => {
    await renderEditor();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.element(page.getByText("ホーム")).toBeVisible();
    expect(document.body.textContent).not.toContain("保存していない変更");
  });
});
