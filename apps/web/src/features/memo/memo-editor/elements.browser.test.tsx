import type { MemoDetail } from "@turf-notes/api-contract/schemas";
import { memoId, tagId } from "@turf-notes/domain";
import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { renderEditor, replaceBody, savedMemoId } from "./test-utils";

afterEach(async () => {
  vi.restoreAllMocks();
  await page.viewport(1280, 720);
});

const existingMemo = (): MemoDetail => ({
  backlinks: [],
  body: "元の本文",
  createdAt: Date.parse("2026-11-02T18:24:00+09:00"),
  updatedAt: Date.parse("2026-11-02T18:24:00+09:00"),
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

const linkMemo = (): MemoDetail => ({
  ...existingMemo(),
  body: "詳しくは [JRA](https://www.jra.go.jp/) を見る。",
  excerpt: "詳しくは JRA を見る。",
  heading: "詳しくは JRA を見る。",
});

describe("MemoEditor の要素の操作", () => {
  test("320px 幅でも横に溢れない", async () => {
    await page.viewport(320, 568);

    await renderEditor(existingMemo());

    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(
      document.documentElement.clientWidth
    );
  });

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

  test("既存のメモを編集しているとき、スマートフォンのヘッダーの戻るで詳細へ移動する", async () => {
    await page.viewport(390, 844);
    await renderEditor(existingMemo());

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.element(page.getByText("メモ詳細")).toBeVisible();
    await expect.element(page.getByText(savedMemoId)).toBeVisible();
  });

  test("既存のメモを編集しているとき、デスクトップの戻るで詳細へ移動する", async () => {
    await renderEditor(existingMemo());

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.element(page.getByText("メモ詳細")).toBeVisible();
    await expect.element(page.getByText(savedMemoId)).toBeVisible();
  });

  test("2 カラムの切り替えは viewport ではなく main の幅（1024px）で決まる", async () => {
    const screen = await renderEditor(undefined, 1000);
    const row = screen.container.querySelector("form")?.lastElementChild;

    if (!(row instanceof HTMLElement)) {
      throw new TypeError("エディタの本文が見つからない");
    }

    expect(getComputedStyle(row).flexDirection).toBe("column");
    expect(screen.container.querySelector("aside")).toBeNull();
  });

  test("main の幅が 1024px 以上なら 2 カラム", async () => {
    const screen = await renderEditor(undefined, 1024);
    const row = screen.container.querySelector("form")?.lastElementChild;

    if (!(row instanceof HTMLElement)) {
      throw new TypeError("エディタの本文が見つからない");
    }

    expect(getComputedStyle(row).flexDirection).toBe("row");
    expect(screen.container.querySelector("aside")).not.toBeNull();
  });
});

describe("保存していない変更があるときの離脱", () => {
  test("戻ろうとすると確認バーが出て、破棄を選ぶまで移動しない", async () => {
    await renderEditor();

    await replaceBody("道中で力みが出た。");
    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect
      .element(page.getByText("保存していない変更があります。"))
      .toBeVisible();
    await expect.element(page.getByLabelText("本文")).toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "破棄して移動" }));

    await expect.element(page.getByText("ホーム")).toBeVisible();
  });

  test("確認バーは戻るボタンを隠さず、編集を続けるとブロック前のフォーカス位置に戻る", async () => {
    await renderEditor();

    await replaceBody("道中で力みが出た。");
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

    // ブロックした「戻る」ボタンに戻る（バーの削除で body に落ちない）。
    await expect
      .element(page.getByRole("button", { name: "戻る" }))
      .toHaveFocus();
  });

  test("本文にフォーカスしたまま移動をブロックすると、編集を続けるで本文に戻る", async () => {
    await renderEditor();

    await replaceBody("道中で力みが出た。");
    const body = page.getByLabelText("本文").element();
    const back = page.getByRole("button", { name: "戻る" }).element();

    if (!(back instanceof HTMLElement)) {
      throw new TypeError("戻るボタンが見つからない");
    }

    body.focus();
    // click() はフォーカスを移さないので、本文にフォーカスがある状態で遷移が起きる。
    back.click();

    await expect
      .element(page.getByText("保存していない変更があります。"))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "編集を続ける" }));

    await expect.element(page.getByLabelText("本文")).toHaveFocus();
  });

  test("ブロック前にフォーカスしていた要素が消えていたら、編集を続けるでタイトルに戻る", async () => {
    await renderEditor();

    await replaceBody("道中で力みが出た。");
    const back = page.getByRole("button", { name: "戻る" }).element();

    if (!(back instanceof HTMLElement)) {
      throw new TypeError("戻るボタンが見つからない");
    }

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");

    svg.setAttribute("tabindex", "0");
    document.body.append(svg);
    svg.focus();
    // click() はフォーカスを移さないので、SVG にフォーカスがある状態で遷移が起きる。
    back.click();

    await expect
      .element(page.getByText("保存していない変更があります。"))
      .toBeVisible();
    svg.remove();
    await userEvent.click(page.getByRole("button", { name: "編集を続ける" }));

    await expect.element(page.getByLabelText("タイトル")).toHaveFocus();
  });

  test("何も変えていなければ、戻るでそのまま移動する", async () => {
    await renderEditor();

    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.element(page.getByText("ホーム")).toBeVisible();
    expect(document.body.textContent).not.toContain("保存していない変更");
  });

  test("編集済みのメモは投稿に加えて更新も出す", async () => {
    const memo = {
      ...existingMemo(),
      updatedAt: Date.parse("2026-11-02T19:05:00+09:00"),
    };

    await renderEditor(memo);

    await expect.element(page.getByText("投稿")).toBeVisible();
    await expect.element(page.getByText(/^更新$/u)).toBeVisible();
  });

  test("未編集のメモは更新を出さない", async () => {
    await renderEditor(existingMemo());

    await expect.element(page.getByText("投稿")).toBeVisible();
    expect(page.getByText(/^更新$/u).elements()).toHaveLength(0);
  });

  test("既存メモの変更を破棄すると詳細へ移動する", async () => {
    await renderEditor(existingMemo());

    await replaceBody("道中で力みが出た。");
    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect
      .element(page.getByText("保存していない変更があります。"))
      .toBeVisible();

    await userEvent.click(page.getByRole("button", { name: "破棄して移動" }));

    await expect.element(page.getByText("メモ詳細")).toBeVisible();
    await expect.element(page.getByText(savedMemoId)).toBeVisible();
  });

  test("既存メモを開いただけでは dirty にならず、戻るで確認バーが出ない", async () => {
    await renderEditor(existingMemo());

    await expect
      .element(page.getByLabelText("本文"))
      .toHaveTextContent("元の本文");
    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect.element(page.getByText("メモ詳細")).toBeVisible();
    expect(
      page.getByText("保存していない変更があります。").elements()
    ).toStrictEqual([]);
  });

  test("既存メモの本文を編集すると dirty になり、戻るで確認バーが出る", async () => {
    await renderEditor(existingMemo());
    await replaceBody("道中で力みが出た。");
    await userEvent.click(page.getByRole("button", { name: "戻る" }));

    await expect
      .element(page.getByText("保存していない変更があります。"))
      .toBeVisible();
  });

  test("未編集のメモではリンクの確認を出さずに開く", async () => {
    const open = vi.spyOn(window, "open");

    await renderEditor(linkMemo());
    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await userEvent.click(page.getByRole("button", { name: "開く" }));

    expect(open).toHaveBeenCalledWith(
      "https://www.jra.go.jp/",
      "_blank",
      "noopener,noreferrer"
    );
    expect(
      page.getByRole("alertdialog", { name: "別タブで開きますか？" }).elements()
    ).toStrictEqual([]);
  });

  test("本文を編集したメモではリンクを開く前に未保存の確認が出る", async () => {
    const open = vi.spyOn(window, "open");

    await renderEditor(linkMemo());
    await userEvent.click(page.getByLabelText("本文"));
    await userEvent.keyboard("{Control>}End{/Control}");
    await userEvent.keyboard("追記");
    await expect
      .element(page.getByLabelText("本文"))
      .toHaveTextContent("詳しくは JRA を見る。追記");
    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await userEvent.click(page.getByRole("button", { name: "開く" }));

    await expect
      .element(page.getByRole("alertdialog", { name: "別タブで開きますか？" }))
      .toBeVisible();
    expect(open).not.toHaveBeenCalled();
  });
});
