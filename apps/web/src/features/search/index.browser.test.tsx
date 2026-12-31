import { ORPCError } from "@orpc/client";
import { memoId } from "@turf-notes/domain";
import { network } from "virtual:msw";
import { afterEach, describe, expect, test } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { renderApp } from "../../mocks/route.test-utils";
import {
  defaultMemos,
  mockImpl,
  page2Memo,
  rpcMockHandler,
  sodashiMemo,
} from "../../mocks/rpc";
import "./index";

const dialog = () => page.getByRole("dialog", { name: "検索" });
const input = () => page.getByLabelText("メモを検索");
const trigger = () => page.getByRole("button", { name: "検索" });
const overlayElement = () => document.querySelector(".bg_bgOverlay");

const resultOf = (heading: RegExp) =>
  page.getByRole("option", { name: heading });

/** トークンの計算値を解決して返す。テストに色・影のリテラルを書かないため。 */
const tokenValue = (property: "boxShadow" | "color", value: string) => {
  const probe = document.createElement("div");

  probe.style[property] = value;
  document.body.append(probe);

  const computed = getComputedStyle(probe)[property];

  probe.remove();

  return computed;
};

const cardOf = (option: Element) => {
  const card = option.firstElementChild;

  if (!(card instanceof HTMLElement)) {
    throw new TypeError("候補のカードが見つからない");
  }

  return card;
};

const expectInnerFocusRing = (option: Element) => {
  const style = getComputedStyle(cardOf(option));

  expect([
    style.outlineStyle,
    style.outlineWidth,
    style.outlineOffset,
  ]).toStrictEqual(["solid", "2px", "-4px"]);
  expect(style.outlineColor).toBe(
    tokenValue("color", "var(--colors-focus-ring)")
  );
  expect(style.boxShadow).toBe(tokenValue("boxShadow", "var(--shadows-xs)"));
};

const expectNoFocusRing = async (option: Element) => {
  await expect.poll(() => getComputedStyle(option).outlineStyle).toBe("none");
  await expect
    .poll(() => getComputedStyle(cardOf(option)).outlineStyle)
    .toBe("none");
};

/** TanStack Hotkeys の Mod は macOS では Meta、それ以外は Control。 */
const isMac = /mac/iu.test(navigator.platform || navigator.userAgent);

const pressModK = async () => {
  const modifier = isMac ? "Meta" : "Control";

  await userEvent.keyboard(`{${modifier}>}k{/${modifier}}`);
};

const makeManyMemos = () =>
  Array.from({ length: 20 }, (_, i) => ({
    ...sodashiMemo,
    excerpt: `抜粋 ${i}`,
    heading: `候補 ${i}`,
    id: memoId(`01a175cd-b61e-7992-8d03-54303f56${String(i).padStart(4, "0")}`),
  }));

afterEach(async () => {
  await page.viewport(1280, 720);
});

describe("検索モーダル", () => {
  test("サイドバーの検索を押して開き、入力した候補から詳細へ遷移する", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) => {
            if (listInput.q === undefined) {
              return { items: defaultMemos, nextCursor: null };
            }

            if (listInput.q === "ソダシ") {
              return { items: [sodashiMemo], nextCursor: null };
            }

            return { items: [], nextCursor: null };
          }),
        },
      })
    );

    const router = await renderApp("/");

    await expect
      .element(page.getByText("ソダシは道中で力みが出た"))
      .toBeVisible();

    await userEvent.click(trigger());

    await expect.element(dialog()).toBeVisible();
    await expect.element(input()).toHaveValue("");
    await expect.element(input()).toHaveFocus();
    await expect
      .element(page.getByText("タイトル・本文・タグからメモを検索できます。"))
      .toBeVisible();
    await expect
      .element(dialog().getByRole("link", { name: "新規メモ" }))
      .toBeVisible();

    await userEvent.type(input(), "ソダシ");

    const candidate = resultOf(/ソダシは道中で力みが出た/u);

    await expect.element(candidate).toBeVisible();
    expect(page.getByRole("status").element().textContent).toBe(
      "「ソダシ」の検索結果は1件です。"
    );
    await userEvent.click(candidate);

    await expect
      .element(page.getByRole("heading", { name: sodashiMemo.heading }))
      .toBeVisible();
    expect(router.state.location.pathname).toBe(`/memos/${sodashiMemo.id}`);
    await expect.element(dialog()).not.toBeInTheDocument();
    await expect.poll(overlayElement).toBeNull();
    await expect.poll(() => document.activeElement?.id).toBe("main-content");
  });

  test("Enter で選択中の候補から詳細へ遷移する", async () => {
    const router = await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");
    await expect.element(resultOf(/ソダシは道中で力みが出た/u)).toBeVisible();

    await userEvent.keyboard("{Enter}");

    await expect
      .element(page.getByRole("heading", { name: sodashiMemo.heading }))
      .toBeVisible();
    expect(router.state.location.pathname).toBe(`/memos/${sodashiMemo.id}`);
    await expect.poll(overlayElement).toBeNull();
  });

  test("検索語を変えても前の候補を残し、取得中は開かない", async () => {
    const gate = Promise.withResolvers<undefined>();
    const started = Promise.withResolvers<undefined>();

    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(async ({ input: listInput }) => {
            if (listInput.q === undefined) {
              return { items: defaultMemos, nextCursor: null };
            }

            if (listInput.q === "ソ") {
              return { items: [sodashiMemo], nextCursor: null };
            }

            started.resolve(undefined);
            await gate.promise;

            return { items: [page2Memo], nextCursor: null };
          }),
        },
      })
    );

    const router = await renderApp("/");
    await userEvent.click(trigger());
    const field = input();
    await userEvent.type(field, "ソ");

    const previous = resultOf(/ソダシは道中で力みが出た/u);

    await expect.element(previous).toBeVisible();

    await userEvent.type(field, "ダ");
    await started.promise;
    await expect
      .poll(() => input().element().getAttribute("aria-busy"))
      .toBe("true");
    await expect.element(previous).toBeVisible();

    await userEvent.keyboard("{Enter}");
    expect(router.state.location.pathname).toBe("/");

    gate.resolve(undefined);

    await expect.element(resultOf(/秋華賞は前残りだった/u)).toBeVisible();
  });

  test("Mod+K で開き、Esc で閉じる", async () => {
    await renderApp("/");
    await expect.element(trigger()).toBeVisible();

    await pressModK();

    await expect.element(dialog()).toBeVisible();
    await expect.element(input()).toHaveFocus();

    await userEvent.type(input(), "ソダシ");
    await expect.element(input()).toHaveValue("ソダシ");

    await userEvent.keyboard("{Escape}");

    await expect.element(dialog()).not.toBeInTheDocument();
  });

  test("Mod+K で開いているときにもう一度押すと閉じる", async () => {
    await renderApp("/");
    await expect.element(trigger()).toBeVisible();

    await pressModK();
    await expect.element(dialog()).toBeVisible();

    await pressModK();
    await expect.element(dialog()).not.toBeInTheDocument();
  });

  test("開き直すと検索語は空に戻る", async () => {
    await renderApp("/");
    await expect.element(trigger()).toBeVisible();
    await pressModK();

    await expect.element(input()).toBeVisible();
    await userEvent.type(input(), "ソダシ");
    await userEvent.keyboard("{Escape}");

    await expect.element(dialog()).not.toBeInTheDocument();

    await pressModK();

    await expect.element(input()).toHaveValue("");
  });

  test("上下キーで候補を移動し、フォーカスリングはキーボード時だけカードの内側に描く", async () => {
    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");

    const first = resultOf(/ソダシは道中で力みが出た/u);
    const second = resultOf(/三連複の1点あたりの金額が多すぎる/u);

    await expect.element(first).toBeVisible();
    expect(first.element().dataset["focused"]).toBe("true");

    await userEvent.keyboard("{ArrowDown}");
    expect(second.element().dataset["focused"]).toBe("true");
    expectInnerFocusRing(second.element());

    await userEvent.pointer({
      keys: "[MouseLeft>]",
      target: second.element(),
    });
    await expectNoFocusRing(second.element());
  });

  test("クリアで入力を空にし、入力欄へフォーカスを戻す", async () => {
    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");

    await userEvent.click(page.getByRole("button", { name: "検索をクリア" }));

    await expect.element(input()).toHaveValue("");
    await expect.element(input()).toHaveFocus();
    await expect
      .element(page.getByText("タイトル・本文・タグからメモを検索できます。"))
      .toBeVisible();
  });

  test("候補が無いときは見つかりませんでしたと出す", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) =>
            listInput.q === undefined
              ? { items: defaultMemos, nextCursor: null }
              : { items: [], nextCursor: null }
          ),
        },
      })
    );

    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ドウデュース");

    await expect
      .element(
        page.getByText("「ドウデュース」に一致するメモはありませんでした。")
      )
      .toBeVisible();
    await expect
      .element(
        page.getByText("検索語を変えるか、別のキーワードで試してください。")
      )
      .toBeVisible();
    await expect
      .element(dialog().getByRole("link", { name: "すべてのメモを見る" }))
      .toBeVisible();
    expect(page.getByRole("status").element().textContent).toBe(
      "「ドウデュース」の検索結果は0件です。"
    );
  });

  test("取得に失敗したら失敗の文言を出す", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) => {
            if (listInput.q === undefined) {
              return { items: defaultMemos, nextCursor: null };
            }

            throw new ORPCError("INTERNAL_SERVER_ERROR");
          }),
        },
      })
    );

    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");

    await expect.element(page.getByText("検索に失敗しました。")).toBeVisible();
    await expect
      .element(page.getByText("通信状況を確認して、もう一度お試しください。"))
      .toBeVisible();
    expect(page.getByRole("alert").element().textContent).toBe(
      "検索を完了できませんでした。通信状況を確認して再試行してください。"
    );
  });

  test("取得中は検索中と出す", async () => {
    const gate = Promise.withResolvers<undefined>();

    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(async ({ input: listInput }) => {
            if (listInput.q === undefined) {
              return { items: defaultMemos, nextCursor: null };
            }

            await gate.promise;

            return { items: defaultMemos, nextCursor: null };
          }),
        },
      })
    );

    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");

    await expect.element(page.getByText("検索中…")).toBeVisible();
    await expect
      .element(page.getByRole("link", { name: "すべての結果を見る" }))
      .not.toBeInTheDocument();

    gate.resolve(undefined);

    await expect.element(resultOf(/ソダシは道中で力みが出た/u)).toBeVisible();
    await expect
      .element(page.getByRole("link", { name: "すべての結果を見る" }))
      .toBeVisible();
  });

  test("候補が多いときも幕は動かず、候補側だけがスクロールする", async () => {
    const many = makeManyMemos();

    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) =>
            listInput.q === undefined
              ? { items: defaultMemos, nextCursor: null }
              : { items: many, nextCursor: null }
          ),
        },
      })
    );

    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "候補");
    await expect.element(resultOf(/候補 0/u)).toBeVisible();

    const dialogElement = dialog().element();
    const overlay = dialogElement.parentElement?.parentElement;
    const listbox = dialogElement.querySelector('[role="listbox"]');

    if (overlay === null || overlay === undefined || listbox === null) {
      throw new Error("モーダルの構造が見つからない");
    }

    const topBefore = dialogElement.getBoundingClientRect().top;

    await userEvent.wheel(overlay, { delta: { y: 300 } });

    expect([
      overlay.scrollTop,
      dialogElement.getBoundingClientRect().top,
    ]).toStrictEqual([0, topBefore]);

    await userEvent.wheel(resultOf(/候補 0/u), { delta: { y: 300 } });

    expect(listbox.scrollTop).toBeGreaterThan(0);
    expect(dialogElement.getBoundingClientRect().top).toBe(topBefore);
  });

  test("仮想スクロールで見える候補だけを描画し、末尾までキーボードで移動できる", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) =>
            listInput.q === undefined
              ? { items: defaultMemos, nextCursor: null }
              : { items: makeManyMemos(), nextCursor: null }
          ),
        },
      })
    );

    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "候補");
    await expect.element(resultOf(/候補 0/u)).toBeVisible();

    const dialogElement = dialog().element();
    const listElement = dialogElement.querySelector('[role="listbox"]');
    const results = listElement?.parentElement;

    if (listElement === null || results === null || results === undefined) {
      throw new Error("候補一覧が見つからない");
    }

    const firstRow = listElement.querySelector('[role="option"]');

    if (firstRow === null) {
      throw new Error("候補の行が見つからない");
    }

    expect(listElement.querySelectorAll('[role="option"]').length).toBeLessThan(
      20
    );
    await expect
      .poll(() => {
        const scrollRect = listElement.getBoundingClientRect();
        const resultsRect = results.getBoundingClientRect();
        const rowRect = firstRow.getBoundingClientRect();

        return [
          Math.round(scrollRect.top - resultsRect.top),
          Math.round(resultsRect.bottom - scrollRect.bottom),
          Math.round(rowRect.left - resultsRect.left),
          Math.round(resultsRect.right - rowRect.right),
          Math.round(scrollRect.width - resultsRect.width),
        ];
      })
      .toStrictEqual([16, 16, 16, 16, 0]);

    await userEvent.keyboard("{ArrowDown}");
    await expect
      .poll(() => resultOf(/候補 1/u).element().dataset["focused"])
      .toBe("true");
    await userEvent.keyboard("{ArrowDown}");
    await expect
      .poll(() => resultOf(/候補 2/u).element().dataset["focused"])
      .toBe("true");

    await userEvent.keyboard("{End}");

    const last = resultOf(/候補 19/u);

    await expect.element(last).toBeVisible();
    await expect.poll(() => last.element().dataset["focused"]).toBe("true");
  });

  test("候補が出ると入力欄が combobox になり、listbox とつながる", async () => {
    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");

    await expect.element(resultOf(/ソダシは道中で力みが出た/u)).toBeVisible();

    const field = input().element();
    const listbox = page.getByRole("listbox", { name: "検索結果" }).element();

    expect({
      autocapitalize: field.getAttribute("autocapitalize"),
      autocorrect: field.getAttribute("autocorrect"),
      controls: field.getAttribute("aria-controls"),
      enterkeyhint: field.getAttribute("enterkeyhint"),
      expanded: field.getAttribute("aria-expanded"),
      listboxId: listbox.id,
      role: field.getAttribute("role"),
      spellcheck: field.getAttribute("spellcheck"),
      autocomplete: field.getAttribute("aria-autocomplete"),
    }).toStrictEqual({
      autocapitalize: "none",
      autocorrect: "off",
      autocomplete: "list",
      controls: listbox.id,
      enterkeyhint: "search",
      expanded: "true",
      listboxId: listbox.id,
      role: "combobox",
      spellcheck: "false",
    });
  });

  test("モバイルではすべての結果を見るのタップ領域が 44px 以上ある", async () => {
    await page.viewport(390, 844);
    await renderApp("/");
    await userEvent.click(trigger());
    await expect.element(dialog()).toBeVisible();
    await userEvent.type(input(), "ソダシ");

    await expect.element(resultOf(/ソダシは道中で力みが出た/u)).toBeVisible();

    const link = page
      .getByRole("link", { name: "すべての結果を見る" })
      .element();

    expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
  });

  test("320px 幅でも閉じるボタンがモーダル内に収まる", async () => {
    await page.viewport(320, 568);
    await renderApp("/");
    await userEvent.click(trigger());
    await expect.element(dialog()).toBeVisible();

    const close = page.getByRole("button", { name: "閉じる" });

    await expect.element(close).toBeVisible();

    const rect = close.element().getBoundingClientRect();

    expect(rect.left).toBeGreaterThanOrEqual(0);
    expect(rect.right).toBeLessThanOrEqual(320);
    expect(rect.width).toBeGreaterThanOrEqual(44);
  });

  test("すべての結果を見るで検索結果ページへ移動する", async () => {
    const router = await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");

    await expect.element(resultOf(/ソダシは道中で力みが出た/u)).toBeVisible();
    await userEvent.click(
      page.getByRole("link", { name: "すべての結果を見る" })
    );

    await expect
      .element(page.getByRole("heading", { name: "「ソダシ」の検索結果" }))
      .toBeVisible();
    expect(router.state.location.pathname).toBe("/search");
    expect(router.state.location.search).toMatchObject({ q: "ソダシ" });
    await expect.element(dialog()).not.toBeInTheDocument();
    await expect.poll(() => document.activeElement?.id).toBe("main-content");
  });

  test("検索語を消してから入力し直すと検索中を出す", async () => {
    const gate = Promise.withResolvers<undefined>();

    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(async ({ input: listInput }) => {
            if (listInput.q === undefined) {
              return { items: defaultMemos, nextCursor: null };
            }

            if (listInput.q === "ソダシ") {
              return { items: [sodashiMemo], nextCursor: null };
            }

            await gate.promise;

            return { items: defaultMemos, nextCursor: null };
          }),
        },
      })
    );

    const router = await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");
    await expect.element(resultOf(/ソダシは道中で力みが出た/u)).toBeVisible();

    await userEvent.clear(input());
    await userEvent.type(input(), "三連複");

    await expect.element(page.getByText("検索中…")).toBeVisible();

    await userEvent.keyboard("{Enter}");

    expect(router.state.location.pathname).toBe("/");

    gate.resolve(undefined);

    await expect
      .element(resultOf(/三連複の1点あたりの金額が多すぎる/u))
      .toBeVisible();
  });

  test("失敗後に再試行すると候補を取得し直す", async () => {
    let attempts = 0;

    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) => {
            if (listInput.q === undefined) {
              return { items: defaultMemos, nextCursor: null };
            }

            attempts += 1;

            if (attempts === 1) {
              throw new ORPCError("INTERNAL_SERVER_ERROR");
            }

            return { items: [sodashiMemo], nextCursor: null };
          }),
        },
      })
    );

    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");

    await expect
      .element(page.getByRole("button", { name: "再試行" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "再試行" }));

    await expect.element(resultOf(/ソダシは道中で力みが出た/u)).toBeVisible();
  });

  test("idle の新規メモから新規メモ画面へ移動し、モーダルを閉じる", async () => {
    const router = await renderApp("/");
    await userEvent.click(trigger());

    const link = dialog().getByRole("link", { name: "新規メモ" });

    await expect.element(link).toBeVisible();
    await userEvent.click(link);

    await expect.element(dialog()).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/memos/new");
  });

  test("空状態のすべてのメモを見るで一覧へ移動し、モーダルを閉じる", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) =>
            listInput.q === undefined
              ? { items: defaultMemos, nextCursor: null }
              : { items: [], nextCursor: null }
          ),
        },
      })
    );

    const router = await renderApp("/memos/new");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ドウデュース");

    const link = dialog().getByRole("link", { name: "すべてのメモを見る" });

    await expect.element(link).toBeVisible();
    await userEvent.click(link);

    await expect.element(dialog()).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/");
  });

  test("検索中をやめると入力を空にして idle に戻し、フォーカスを入力欄へ戻す", async () => {
    const gate = Promise.withResolvers<undefined>();

    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(async ({ input: listInput }) => {
            if (listInput.q === undefined) {
              return { items: defaultMemos, nextCursor: null };
            }

            await gate.promise;

            return { items: [sodashiMemo], nextCursor: null };
          }),
        },
      })
    );

    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");

    await expect.element(page.getByText("検索中…")).toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "検索をやめる" }));

    await expect.element(input()).toHaveValue("");
    await expect.element(input()).toHaveFocus();
    await expect
      .element(page.getByText("タイトル・本文・タグからメモを検索できます。"))
      .toBeVisible();

    gate.resolve(undefined);
  });

  test("モバイルではヘッダーの検索から開き、閉じると検索ボタンへフォーカスを戻す", async () => {
    await page.viewport(390, 844);
    await renderApp("/");

    await expect.element(trigger()).toBeVisible();
    expect(trigger().element().getAttribute("aria-haspopup")).toBe("dialog");
    await userEvent.click(trigger());

    await expect.element(dialog()).toBeVisible();
    await userEvent.keyboard("{Escape}");

    await expect.element(dialog()).not.toBeInTheDocument();
    await expect.element(trigger()).toHaveFocus();
  });

  test("モバイルのサブ画面ではヘッダーの検索から開く", async () => {
    await page.viewport(390, 844);
    await renderApp("/memos/new");
    await expect.element(trigger()).toBeVisible();

    expect(trigger().element().getAttribute("aria-haspopup")).toBe("dialog");
    await userEvent.click(trigger());

    await expect.element(dialog()).toBeVisible();
  });

  test("IME 変換中の Enter や Esc では選択も閉じもせず、ブラウザに任せる", async () => {
    const router = await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");
    await expect.element(resultOf(/ソダシは道中で力みが出た/u)).toBeVisible();

    const field = input().element();

    for (const key of ["Enter", "Escape"]) {
      const event = new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        isComposing: true,
        key,
      });

      field.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    }

    await expect.element(dialog()).toBeVisible();
    expect(router.state.location.pathname).toBe("/");
  });

  test("Safari の IME 確定 Enter/Esc（keyCode=229）でも選択も閉じもせず、既定動作を止める", async () => {
    const router = await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ソダシ");
    await expect.element(resultOf(/ソダシは道中で力みが出た/u)).toBeVisible();

    const field = input().element();

    for (const key of ["Enter", "Escape"]) {
      const event = new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        key,
      });

      Object.defineProperty(event, "keyCode", { value: 229 });
      field.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(true);
    }

    await expect.element(dialog()).toBeVisible();
    expect(router.state.location.pathname).toBe("/");
  });

  test("j/k/i はショートカットにせず入力文字として扱う", async () => {
    await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "jki");

    await expect.element(input()).toHaveValue("jki");
  });

  test("候補が無いときは上下キーと Enter が何もしない", async () => {
    network.use(
      rpcMockHandler({
        memos: {
          list: mockImpl.memos.list.handler(({ input: listInput }) =>
            listInput.q === undefined
              ? { items: defaultMemos, nextCursor: null }
              : { items: [], nextCursor: null }
          ),
        },
      })
    );

    const router = await renderApp("/");
    await userEvent.click(trigger());
    await userEvent.type(input(), "ドウデュース");
    await expect.element(page.getByText("検索中…")).not.toBeInTheDocument();

    await userEvent.keyboard("{ArrowDown}{ArrowUp}{Enter}");

    expect(router.state.location.pathname).toBe("/");
  });

  test("閉じるボタンは検索欄と同じ高さの正方形で、押すと閉じる", async () => {
    await renderApp("/");
    await userEvent.click(trigger());

    const field = input().element().parentElement;

    if (field === null) {
      throw new Error("検索欄が見つからない");
    }

    const close = page.getByRole("button", { name: "閉じる" }).element();
    const fieldRect = field.getBoundingClientRect();
    const closeRect = close.getBoundingClientRect();

    expect(closeRect.width).toBeCloseTo(fieldRect.height, 0);
    expect(closeRect.height).toBeCloseTo(fieldRect.height, 0);

    await userEvent.click(close);

    await expect.element(dialog()).not.toBeInTheDocument();
    await expect.element(trigger()).toHaveFocus();
  });
});
