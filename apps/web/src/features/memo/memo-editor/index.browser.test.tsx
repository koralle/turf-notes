import { ORPCError } from "@orpc/client";
import type {
  MemoCreateInput,
  MemoDetail,
} from "@turf-notes/api-contract/schemas";
import { tagId } from "@turf-notes/domain";
import { network } from "virtual:msw";
import { beforeEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { renderApp } from "../../../mocks/route.test-utils";
import { mockImpl, rpcMockHandler } from "../../../mocks/rpc";
import { modKey, renderEditor, replaceBody, savedMemoId } from "./test-utils";

/** 保存が何回サーバーへ届いたか。Enter や連打で増えないことを見る。 */
let createCalls = 0;

beforeEach(() => {
  createCalls = 0;
});

/** 保存の応答をテストから止めたいときは gate を渡す。省略時はすぐ返す。 */
const useCountingCreate = (gate?: Promise<undefined>) => {
  network.use(
    rpcMockHandler({
      memos: {
        create: mockImpl.memos.create.handler(async () => {
          createCalls += 1;
          await gate;

          return { id: savedMemoId };
        }),
      },
    })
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
    await replaceBody("道中で力みが出た。");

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

    await replaceBody("道中で力みが出た。");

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
    const gate = Promise.withResolvers<undefined>();

    useCountingCreate(gate.promise);
    await renderEditor();

    await replaceBody("道中で力みが出た。");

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

    gate.resolve(undefined);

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
      updatedAt: Date.parse("2026-11-02T18:24:00+09:00"),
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
    await replaceBody("書き直した本文");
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

    await replaceBody("道中で力みが出た。");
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
    await replaceBody("道中で力みが出た。");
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

  test("太字と箇条書きにした本文が Markdown 文字列として保存される", async () => {
    let sent: MemoCreateInput | null = null;

    network.use(
      rpcMockHandler({
        memos: {
          create: mockImpl.memos.create.handler(({ input }) => {
            sent = input;

            return { id: savedMemoId };
          }),
        },
      })
    );

    await renderEditor();
    await replaceBody("道中で力みが出た。");
    await userEvent.click(page.getByLabelText("本文"));
    await userEvent.keyboard(`{${modKey()}>}a{/${modKey()}}`);
    await userEvent.click(page.getByRole("button", { name: "太字" }));
    await userEvent.click(page.getByRole("button", { name: "箇条書き" }));
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect.element(page.getByText("保存しました")).toBeVisible();
    expect(sent).toStrictEqual({
      body: "- **道中で力みが出た。**\n\n",
      linkIds: [],
      race: null,
      tagIds: [],
      title: null,
    });
  });

  test("Mod+S で保存し、ブラウザの既定動作を止める", async () => {
    useCountingCreate();
    await renderEditor();
    await replaceBody("道中で力みが出た。");

    const event = new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      key: "s",
      ...(modKey() === "Meta" ? { metaKey: true } : { ctrlKey: true }),
    });

    window.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    await expect.element(page.getByText("保存しました")).toBeVisible();
    expect(createCalls).toBe(1);
  });

  test("修飾キーの無い S では保存せず、既定動作も止めない", async () => {
    useCountingCreate();
    await renderEditor();
    await replaceBody("道中で力みが出た。");

    const event = new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      key: "s",
    });

    window.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
    expect(createCalls).toBe(0);
    expect(page.getByText("保存しました").elements()).toStrictEqual([]);
  });

  test("Mod+S の長押し（repeat）では保存せず、既定動作だけ止める", async () => {
    useCountingCreate();
    await renderEditor();
    await replaceBody("道中で力みが出た。");

    const event = new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      key: "s",
      repeat: true,
      ...(modKey() === "Meta" ? { metaKey: true } : { ctrlKey: true }),
    });

    window.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(createCalls).toBe(0);
    expect(page.getByText("保存しました").elements()).toStrictEqual([]);
  });

  test("IME 変換中（isComposing）の Mod+S では保存しない", async () => {
    useCountingCreate();
    await renderEditor();
    await replaceBody("道中で力みが出た。");

    const event = new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      isComposing: true,
      key: "s",
      ...(modKey() === "Meta" ? { metaKey: true } : { ctrlKey: true }),
    });

    window.dispatchEvent(event);

    expect(createCalls).toBe(0);
    expect(page.getByText("保存しました").elements()).toStrictEqual([]);
  });

  test("保存の応答待ちに保存ボタンと Mod+S を続けても1回しか送らない", async () => {
    const gate = Promise.withResolvers<undefined>();

    useCountingCreate(gate.promise);
    await renderEditor();
    await replaceBody("道中で力みが出た。");

    await userEvent.click(page.getByRole("button", { name: "保存" }));

    const event = new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      key: "s",
      ...(modKey() === "Meta" ? { metaKey: true } : { ctrlKey: true }),
    });

    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);

    gate.resolve(undefined);

    await expect.element(page.getByText("保存しました")).toBeVisible();
    expect(createCalls).toBe(1);
  });

  test("モバイル上部に検索ボタンはなく、保存ボタンで保存できる", async () => {
    await page.viewport(390, 844);
    useCountingCreate();
    await renderEditor();
    await replaceBody("道中で力みが出た。");

    expect(page.getByRole("button", { name: "検索" }).elements()).toStrictEqual(
      []
    );
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect.element(page.getByText("保存しました")).toBeVisible();
    expect(createCalls).toBe(1);
    await page.viewport(1280, 720);
  });

  test("モバイルの保存失敗は書式バーの上のフローに出す", async () => {
    await page.viewport(390, 844);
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
    await replaceBody("道中で力みが出た。");
    await userEvent.click(page.getByRole("button", { name: "保存" }));

    await expect.element(page.getByRole("alert")).toBeVisible();
    const alertRect = page.getByRole("alert").element().getBoundingClientRect();

    const formatBar = [
      ...document.querySelectorAll('[aria-label="書式"]'),
    ].find((element) => element.getClientRects().length > 0);

    if (!(formatBar instanceof HTMLElement)) {
      throw new TypeError("書式バーが見つからない");
    }

    expect(alertRect.bottom).toBeLessThanOrEqual(
      formatBar.getBoundingClientRect().top + 1
    );
    await page.viewport(1280, 720);
  });
});

describe("MemoEditor のキーボード", () => {
  test("本文エディタで Mod+K を押すとリンク編集だけが開く", async () => {
    await renderApp("/memos/new");

    const body = page.getByLabelText("本文");

    await expect.element(body).toBeVisible();
    await userEvent.click(body);
    await userEvent.keyboard(`{${modKey()}>}k{/${modKey()}}`);

    await expect
      .element(page.getByRole("dialog", { name: "リンクを挿入" }))
      .toBeVisible();
    expect(page.getByRole("dialog", { name: "検索" }).elements()).toStrictEqual(
      []
    );
  });

  test("本文エディタの外で Mod+K を押すと検索が開く", async () => {
    await renderApp("/memos/new");

    const title = page.getByLabelText("タイトル");

    await expect.element(title).toBeVisible();
    await userEvent.click(title);
    await userEvent.keyboard(`{${modKey()}>}k{/${modKey()}}`);

    await expect
      .element(page.getByRole("dialog", { name: "検索" }))
      .toBeVisible();
  });
});
