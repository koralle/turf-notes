import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import {
  clearEditor,
  confirmTableDelete,
  isEditorFocused,
  openTableMenu,
  renderEditor,
} from "./test-helpers";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("MarkdownEditor の表の挿入とツールバーからの表操作", () => {
  test("その他の書式メニューから 3列×3行＋ヘッダー行（4行）の表を挿入できる", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor("本文");

    await clearEditor();
    await userEvent.click(page.getByRole("button", { name: "その他の書式" }));
    await userEvent.click(page.getByRole("menuitem", { name: /表を挿入/u }));
    expect(screen.container.querySelectorAll("th")).toHaveLength(3);
    expect(screen.container.querySelectorAll("td")).toHaveLength(9);
    expect(screen.container.querySelectorAll("tr")).toHaveLength(4);
    expect(
      screen.container.querySelectorAll("tr:first-child > *")
    ).toHaveLength(3);
  });

  test("表の中でも書式は残り、表の操作メニューが増える", async () => {
    await page.viewport(1280, 720);
    await renderEditor("前の段落\n\n| A | B |\n| --- | --- |\n| 1 | 2 |");

    await userEvent.click(page.getByRole("cell", { name: "1" }));
    await expect
      .element(page.getByRole("button", { name: "表の操作" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "その他の書式" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "太字" }))
      .toBeVisible();
  });

  test("表の行・列を追加削除できる", async () => {
    await page.viewport(1280, 720);

    const screen = await renderEditor(
      "前の段落\n\n| A | B |\n| --- | --- |\n| 1 | 2 |"
    );

    await userEvent.click(page.getByRole("cell", { name: "1" }));
    await openTableMenu();
    await userEvent.click(page.getByRole("menuitem", { name: "行を下に追加" }));
    expect(page.getByRole("row").elements()).toHaveLength(3);
    await openTableMenu();
    await userEvent.click(page.getByRole("menuitem", { name: "列を右に追加" }));
    expect(screen.container.querySelectorAll("th")).toHaveLength(3);
    await openTableMenu();
    await userEvent.click(page.getByRole("menuitem", { name: "行を削除" }));
    expect(screen.container.querySelectorAll("tr")).toHaveLength(2);
    await openTableMenu();
    await userEvent.click(page.getByRole("menuitem", { name: "列を削除" }));
    expect(screen.container.querySelectorAll("th")).toHaveLength(2);
  });

  test("表のヘッダー行を切り替え、表を削除できる", async () => {
    await page.viewport(1280, 720);

    const screen = await renderEditor(
      "前の段落\n\n| A | B |\n| --- | --- |\n| 1 | 2 |"
    );

    await userEvent.click(page.getByRole("cell", { name: "1" }));
    await openTableMenu();
    await userEvent.click(
      page.getByRole("menuitem", { name: /ヘッダー行の切り替え/u })
    );
    expect(screen.container.querySelectorAll("th")).toHaveLength(0);

    await openTableMenu();
    await userEvent.click(page.getByRole("menuitem", { name: "表を削除" }));
    await confirmTableDelete();
    expect(screen.container.querySelector("table")).toBeNull();
    await expect
      .element(page.getByRole("button", { name: "本文" }))
      .toBeVisible();
  });

  test("表の中では表メニューが出て、段落に移ると消える", async () => {
    await page.viewport(390, 844);

    const screen = await renderEditor(
      "前の段落\n\n| A | B |\n| --- | --- |\n| 1 | 2 |"
    );

    await userEvent.click(page.getByRole("cell", { name: "1" }));
    await openTableMenu();
    await userEvent.click(page.getByRole("menuitem", { name: "行を下に追加" }));
    expect(screen.container.querySelectorAll("tr")).toHaveLength(3);
    await openTableMenu();
    await userEvent.click(page.getByRole("menuitem", { name: "表を削除" }));
    await confirmTableDelete();
    expect(screen.container.querySelector("table")).toBeNull();
  });

  test("表の外へ移ると表メニューは消える", async () => {
    await page.viewport(390, 844);

    const screen = await renderEditor(
      "前の段落\n\n| A | B |\n| --- | --- |\n| 1 | 2 |"
    );

    await userEvent.click(page.getByRole("cell", { name: "1" }));
    await expect
      .element(page.getByRole("button", { name: "表の操作" }))
      .toBeVisible();
    await userEvent.click(page.getByText("前の段落"));
    await expect
      .element(page.getByRole("button", { name: "表の操作" }))
      .not.toBeInTheDocument();
    expect(screen.container.querySelector("table")).not.toBeNull();
  });

  test("モバイルの表操作で列と行を追加・削除できる", async () => {
    await page.viewport(390, 844);

    const screen = await renderEditor(
      "| A | B |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |"
    );

    await userEvent.click(page.getByRole("cell", { name: "1" }));
    await openTableMenu();
    await userEvent.click(page.getByRole("menuitem", { name: "列を右に追加" }));
    expect(screen.container.querySelectorAll("th")).toHaveLength(3);
    await openTableMenu();
    await userEvent.click(page.getByRole("menuitem", { name: "列を削除" }));
    expect(screen.container.querySelectorAll("th")).toHaveLength(2);
    await openTableMenu();
    await userEvent.click(page.getByRole("menuitem", { name: "行を下に追加" }));
    expect(screen.container.querySelectorAll("tr")).toHaveLength(4);
    await openTableMenu();
    await userEvent.click(page.getByRole("menuitem", { name: "行を削除" }));
    expect(screen.container.querySelectorAll("tr")).toHaveLength(3);
  });

  test("幅に収まらない表は表の内側だけ横スクロールし、ページを横に伸ばさない", async () => {
    await page.viewport(390, 844);
    const columns = Array.from({ length: 12 }, (_, index) => `列${index}`);

    const markdown = [
      `| ${columns.join(" | ")} |`,
      `| ${columns.map(() => "---").join(" | ")} |`,
      `| ${columns.map(() => "1").join(" | ")} |`,
    ].join("\n");

    const screen = await renderEditor(markdown);
    const wrapper = screen.container.querySelector(".tableWrapper");

    if (!(wrapper instanceof HTMLElement)) {
      throw new TypeError("tableWrapper が見つからない");
    }

    const prose = screen.container.querySelector(".ProseMirror");

    if (!(prose instanceof HTMLElement)) {
      throw new TypeError("ProseMirror が見つからない");
    }

    expect({
      proseNoOverflow: prose.scrollWidth <= prose.clientWidth,
      scrollMoves: wrapper.scrollWidth > wrapper.clientWidth,
    }).toStrictEqual({ proseNoOverflow: true, scrollMoves: true });
    wrapper.scrollLeft = 100;
    expect(wrapper.scrollLeft).toBeGreaterThan(0);
  });

  test("PC の表操作メニューは押してもエディタのフォーカスを保つ", async () => {
    await page.viewport(1280, 720);
    await renderEditor("| A | B |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |");

    const textbox = page.getByRole("textbox", { name: "本文" });

    await userEvent.click(page.getByRole("cell", { name: "1" }));

    const results: boolean[] = [];

    await openTableMenu();
    await userEvent.click(page.getByRole("menuitem", { name: "行を下に追加" }));
    await expect.element(textbox).toHaveFocus();
    results.push(isEditorFocused());
    await openTableMenu();
    await userEvent.click(page.getByRole("menuitem", { name: "列を右に追加" }));
    await expect.element(textbox).toHaveFocus();
    results.push(isEditorFocused());
    await openTableMenu();
    await userEvent.click(page.getByRole("menuitem", { name: "行を削除" }));
    await expect.element(textbox).toHaveFocus();
    results.push(isEditorFocused());
    await openTableMenu();
    await userEvent.click(page.getByRole("menuitem", { name: "列を削除" }));
    await expect.element(textbox).toHaveFocus();
    results.push(isEditorFocused());

    expect(results).toStrictEqual([true, true, true, true]);
  });

  test("表を削除の確認でキャンセルすると表は残る", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor("| A | B |\n| --- | --- |\n| 1 | 2 |");

    await userEvent.click(page.getByRole("cell", { name: "1" }));
    await openTableMenu();
    await userEvent.click(page.getByRole("menuitem", { name: "表を削除" }));

    const dialog = page.getByRole("alertdialog", { name: "表を削除" });

    await expect.element(dialog).toBeVisible();
    await userEvent.click(dialog.getByRole("button", { name: "キャンセル" }));
    await expect.element(dialog).not.toBeInTheDocument();
    expect(screen.container.querySelector("table")).not.toBeNull();
  });
});
