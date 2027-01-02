import { Editor } from "@tiptap/react";
import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { markdownEditorExtensions } from "../extensions";
import { TableContextMenu } from "../table/context-menu";
import type { TableContextMenuControl } from "../table/hooks/use-table-context-menu";
import type { ToolbarState } from "../toolbar/toolbar-state";
import {
  confirmTableDelete,
  dispatchContextMenu,
  firstHeaderCell,
  renderEditor,
  tableTextMatrix,
} from "./test-helpers";

const tableMarkdown = "| A | B |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("表の見た目と右クリックメニュー", () => {
  test("挿入した表は3列×3行＋ヘッダー行で、空セルにも列の境界とアクティブセルが見える", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor("");

    await userEvent.click(page.getByRole("button", { name: "その他の書式" }));
    await userEvent.click(page.getByRole("menuitem", { name: /表を挿入/u }));

    const table = screen.container.querySelector("table");
    const rows = screen.container.querySelectorAll("tr");

    const firstRow = [
      ...screen.container.querySelectorAll("tr:first-child > *"),
    ];

    const [firstCell] = firstRow;

    if (
      !(table instanceof HTMLElement) ||
      !(firstCell instanceof HTMLElement)
    ) {
      throw new TypeError("表が見つからない");
    }

    await userEvent.click(firstCell);
    await userEvent.keyboard("1");

    const active = screen.container.querySelector(".activeCell");
    const lastCell = firstRow.at(-1);
    const firstStyle = getComputedStyle(firstCell);

    expect({
      activeCount: screen.container.querySelectorAll(".activeCell").length,
      activeShadowOk:
        active instanceof HTMLElement &&
        getComputedStyle(active).boxShadow.includes("2px"),
      cols: firstRow.length,
      colWidthsOk: [...firstRow].every(
        (cell) => cell.getBoundingClientRect().width >= 64
      ),
      firstVerticalBorder: firstStyle.borderRightWidth,
      lastVerticalBorder:
        lastCell instanceof Element
          ? getComputedStyle(lastCell).borderRightWidth
          : null,
      rows: rows.length,
      selectedCount: screen.container.querySelectorAll(".selectedCell").length,
      td: screen.container.querySelectorAll("td").length,
      th: screen.container.querySelectorAll("th").length,
    }).toStrictEqual({
      activeCount: 1,
      activeShadowOk: true,
      cols: 3,
      colWidthsOk: true,
      firstVerticalBorder: "1px",
      lastVerticalBorder: "0px",
      rows: 4,
      selectedCount: 0,
      td: 9,
      th: 3,
    });
  });

  test("ドラッグで複数セルを選択すると selectedCell が付き、activeCell と区別される", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(tableMarkdown);

    await userEvent.pointer([
      {
        keys: "[MouseLeft>]",
        target: firstHeaderCell(screen.container),
      },
      {
        coords: { x: 10, y: 10 },
        keys: "[/MouseLeft]",
        target: page.getByRole("cell", { name: "2" }),
      },
    ]);

    const selected = [
      ...screen.container.querySelectorAll<HTMLElement>(".selectedCell"),
    ];

    const style =
      selected[0] === undefined ? null : getComputedStyle(selected[0]);

    expect({
      activeCount: screen.container.querySelectorAll(".activeCell").length,
      bgVisible:
        style !== null &&
        style.backgroundColor !== "rgba(0, 0, 0, 0)" &&
        style.backgroundColor !== "transparent",
      borderRight: style?.borderRightWidth,
      shadowOk:
        style !== null &&
        style.boxShadow.includes("1px") &&
        style.boxShadow.includes("inset"),
      selectedEnough: selected.length >= 2,
    }).toStrictEqual({
      activeCount: 0,
      bgVisible: true,
      borderRight: "1px",
      shadowOk: true,
      selectedEnough: true,
    });
  });

  test("表セルで右クリックするとメニューが開き、標準メニューを抑止して点の近傍に出す", async () => {
    await page.viewport(1280, 720);
    await renderEditor(tableMarkdown);

    const cell = page.getByRole("cell", { name: "1" }).element();
    const rect = cell.getBoundingClientRect();
    const x = rect.left + 24;
    const y = rect.top + 14;

    expect(dispatchContextMenu(cell, x, y)).toBe(false);

    const menu = page.getByRole("menu", { name: "表の操作" });

    await expect.element(menu).toBeVisible();
    await expect
      .element(page.getByRole("menuitem", { name: "行を上に追加" }))
      .toHaveFocus();
    await expect
      .poll(() => {
        const menuRect = menu.element().getBoundingClientRect();

        return (
          menuRect.left >= x - 2 &&
          menuRect.left <= x + 16 &&
          menuRect.top >= y - 2 &&
          menuRect.top <= y + 20 &&
          menuRect.left >= 0 &&
          menuRect.top >= 0 &&
          menuRect.right <= window.innerWidth &&
          menuRect.bottom <= window.innerHeight
        );
      })
      .toBe(true);
    expect(page.getByRole("separator").elements()).toHaveLength(2);
    await userEvent.keyboard("{Escape}");
  });

  test("右クリックメニューの行・列追加が表を変更し、本文へフォーカスが戻る", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(tableMarkdown);

    dispatchContextMenu(page.getByRole("cell", { name: "1" }).element());
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("menuitem", { name: "行を下に追加" }));
    expect(screen.container.querySelectorAll("tr")).toHaveLength(4);
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveFocus();

    dispatchContextMenu(page.getByRole("cell", { name: "1" }).element());
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("menuitem", { name: "列を右に追加" }));
    expect(screen.container.querySelectorAll("th")).toHaveLength(3);
  });

  test("右クリックメニューは方向付きの項目を並べる", async () => {
    await page.viewport(1280, 720);
    await renderEditor(tableMarkdown);

    dispatchContextMenu(page.getByRole("cell", { name: "1" }).element());
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    expect(
      page
        .getByRole("menuitem")
        .elements()
        .map((item) => item.textContent.trim())
    ).toStrictEqual([
      "行を上に追加",
      "行を下に追加",
      "行を削除",
      "列を左に追加",
      "列を右に追加",
      "列を削除",
      "ヘッダー行の切り替え",
      "表を削除",
    ]);
    await userEvent.keyboard("{Escape}");
  });

  test("行を上に追加すると現在の行の上に挿入される", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(tableMarkdown);

    dispatchContextMenu(page.getByRole("cell", { name: "1" }).element());
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("menuitem", { name: "行を上に追加" }));
    expect(tableTextMatrix(screen.container)).toStrictEqual([
      ["A", "B"],
      ["", ""],
      ["1", "2"],
      ["3", "4"],
    ]);
  });

  test("行を下に追加すると現在の行の下に挿入される", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(tableMarkdown);

    dispatchContextMenu(page.getByRole("cell", { name: "1" }).element());
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("menuitem", { name: "行を下に追加" }));
    expect(tableTextMatrix(screen.container)).toStrictEqual([
      ["A", "B"],
      ["1", "2"],
      ["", ""],
      ["3", "4"],
    ]);
  });

  test("列を左に追加すると現在の列の左に挿入される", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(tableMarkdown);

    dispatchContextMenu(page.getByRole("cell", { name: "2" }).element());
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("menuitem", { name: "列を左に追加" }));
    expect(tableTextMatrix(screen.container)).toStrictEqual([
      ["A", "", "B"],
      ["1", "", "2"],
      ["3", "", "4"],
    ]);
  });

  test("列を右に追加すると現在の列の右に挿入される", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(tableMarkdown);

    dispatchContextMenu(page.getByRole("cell", { name: "2" }).element());
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("menuitem", { name: "列を右に追加" }));
    expect(tableTextMatrix(screen.container)).toStrictEqual([
      ["A", "B", ""],
      ["1", "2", ""],
      ["3", "4", ""],
    ]);
  });

  test("右クリックメニューの行・列削除が表を変更する", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(tableMarkdown);

    dispatchContextMenu(page.getByRole("cell", { name: "1" }).element());
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("menuitem", { name: "行を削除" }));
    expect(screen.container.querySelectorAll("tr")).toHaveLength(2);

    dispatchContextMenu(page.getByRole("cell", { name: "3" }).element());
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("menuitem", { name: "列を削除" }));
    expect(screen.container.querySelectorAll("th")).toHaveLength(1);
  });

  test("右クリックメニューから表を削除できる", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(tableMarkdown);

    dispatchContextMenu(page.getByRole("cell", { name: "1" }).element());
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("menuitem", { name: "表を削除" }));
    await confirmTableDelete();
    expect(screen.container.querySelector("table")).toBeNull();
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toBeVisible();
  });

  test("ヘッダー行の切り替えは現在行がヘッダーのときチェックが付く", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(tableMarkdown);

    dispatchContextMenu(firstHeaderCell(screen.container));
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    expect(
      page
        .getByRole("menuitem", { name: /ヘッダー行の切り替え/u })
        .element()
        .querySelector("svg")
    ).not.toBeNull();
    await userEvent.click(
      page.getByRole("menuitem", { name: /ヘッダー行の切り替え/u })
    );
    expect(screen.container.querySelectorAll("th")).toHaveLength(0);
  });

  test("選択外のセルを右クリックするとそのセルに選択が移る", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(tableMarkdown);

    await userEvent.click(page.getByRole("cell", { name: "1" }));
    dispatchContextMenu(page.getByRole("cell", { name: "2" }).element());
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    expect({
      active: screen.container.querySelector(".activeCell")?.textContent,
      selected: screen.container.querySelectorAll(".selectedCell").length,
    }).toStrictEqual({ active: "2", selected: 0 });
    await userEvent.keyboard("{Escape}");
  });

  test("複数セル選択の内側を右クリックすると選択を維持する", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(tableMarkdown);

    await userEvent.pointer([
      {
        keys: "[MouseLeft>]",
        target: firstHeaderCell(screen.container),
      },
      {
        coords: { x: 10, y: 10 },
        keys: "[/MouseLeft]",
        target: page.getByRole("cell", { name: "1" }),
      },
    ]);

    const selectedBefore =
      screen.container.querySelectorAll(".selectedCell").length;

    dispatchContextMenu(firstHeaderCell(screen.container));
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    expect({
      activeCount: screen.container.querySelectorAll(".activeCell").length,
      selected: screen.container.querySelectorAll(".selectedCell").length,
      selectedEnough: selectedBefore >= 2,
    }).toStrictEqual({
      activeCount: 0,
      selected: selectedBefore,
      selectedEnough: true,
    });
    await userEvent.keyboard("{Escape}");
  });

  test("複数セル選択の外側を右クリックすると、そのセルへ選択が移る", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(tableMarkdown);

    await userEvent.pointer([
      {
        keys: "[MouseLeft>]",
        target: firstHeaderCell(screen.container),
      },
      {
        coords: { x: 10, y: 10 },
        keys: "[/MouseLeft]",
        target: page.getByRole("cell", { name: "1" }),
      },
    ]);
    dispatchContextMenu(page.getByRole("cell", { name: "4" }).element());
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    expect({
      active: screen.container.querySelector(".activeCell")?.textContent,
      selected: screen.container.querySelectorAll(".selectedCell").length,
    }).toStrictEqual({ active: "4", selected: 0 });
  });

  test("Escape で閉じるとエディタへフォーカスが戻る", async () => {
    await page.viewport(1280, 720);
    await renderEditor(tableMarkdown);

    dispatchContextMenu(page.getByRole("cell", { name: "1" }).element());
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .not.toBeInTheDocument();
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveFocus();
  });

  test("メニュー外をクリックすると閉じてエディタへフォーカスが戻る", async () => {
    await page.viewport(1280, 720);
    await renderEditor(tableMarkdown);

    dispatchContextMenu(page.getByRole("cell", { name: "1" }).element());
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    await userEvent.pointer({ coords: { x: 5, y: 5 }, keys: "[MouseLeft]" });
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .not.toBeInTheDocument();
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveFocus();
  });

  test("右クリックメニューはタイプアヘッドで項目を選べる", async () => {
    await page.viewport(1280, 720);
    await renderEditor(tableMarkdown);

    dispatchContextMenu(page.getByRole("cell", { name: "1" }).element());
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("menuitem", { name: "行を上に追加" }))
      .toHaveFocus();
    document.activeElement?.dispatchEvent(
      new KeyboardEvent("keydown", { bubbles: true, key: "列" })
    );
    await expect
      .element(page.getByRole("menuitem", { name: "列を左に追加" }))
      .toHaveFocus();
    await userEvent.keyboard("{Escape}");
  });

  test("画面右端・下端の右クリックでもメニューが画面内に収まる", async () => {
    await page.viewport(360, 240);
    await renderEditor(tableMarkdown);

    const cell = page.getByRole("cell", { name: "2" }).element();
    const rect = cell.getBoundingClientRect();
    const x = Math.min(rect.right - 2, window.innerWidth - 2);
    const y = Math.min(rect.bottom - 2, window.innerHeight - 2);
    const notPrevented = dispatchContextMenu(cell, x, y);

    expect(notPrevented).toBe(false);
    const menu = page.getByRole("menu", { name: "表の操作" });

    await expect.element(menu).toBeVisible();
    await expect
      .poll(() => {
        const container = menu.element().parentElement ?? menu.element();
        const menuRect = container.getBoundingClientRect();

        return (
          menuRect.left >= 0 &&
          menuRect.top >= 0 &&
          menuRect.right <= window.innerWidth &&
          menuRect.bottom <= window.innerHeight
        );
      })
      .toBe(true);
    await userEvent.keyboard("{Escape}");
  });

  test("表の外の右クリックではメニューを開かず、標準メニューを抑止しない", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(`前の段落\n\n${tableMarkdown}`);
    const paragraph = screen.container.querySelector("p");
    const cell = page.getByRole("cell", { name: "1" }).element();

    if (!(paragraph instanceof HTMLElement)) {
      throw new TypeError("段落が見つからない");
    }

    const paragraphNotPrevented = dispatchContextMenu(paragraph);
    const bodyNotPrevented = dispatchContextMenu(cell.ownerDocument.body);

    const event = new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
    });

    const tablePrevented = !cell.dispatchEvent(event);

    expect({
      menuCount: page.getByRole("menu", { name: "表の操作" }).elements().length,
      paragraphNotPrevented,
      tablePrevented,
    }).toStrictEqual({
      menuCount: 0,
      paragraphNotPrevented: true,
      tablePrevented: true,
    });
    expect(bodyNotPrevented).toBe(true);
    await userEvent.keyboard("{Escape}");
  });

  test("右クリックメニューは矢印キーと Enter で操作できる", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(tableMarkdown);

    dispatchContextMenu(page.getByRole("cell", { name: "1" }).element());
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("menuitem", { name: "行を上に追加" }))
      .toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect
      .element(page.getByRole("menuitem", { name: "行を下に追加" }))
      .toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(screen.container.querySelectorAll("tr")).toHaveLength(4);
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveFocus();
  });

  test("IME 合成中はコンテキストメニュー項目が無効になる", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(tableMarkdown);

    dispatchContextMenu(page.getByRole("cell", { name: "1" }).element());
    await expect
      .element(page.getByRole("menu", { name: "表の操作" }))
      .toBeVisible();

    const prose = screen.container.querySelector(".ProseMirror");

    if (!(prose instanceof HTMLElement)) {
      throw new TypeError("ProseMirror が見つからない");
    }

    prose.dispatchEvent(
      new CompositionEvent("compositionstart", { bubbles: true })
    );

    await expect
      .element(page.getByRole("menuitem", { name: "行を上に追加" }))
      .toHaveAttribute("aria-disabled", "true");
    expect(
      getComputedStyle(
        page.getByRole("menuitem", { name: "行を上に追加" }).element()
      ).opacity
    ).toBe("1");
    await userEvent.keyboard("{Escape}");
  });

  test("editor.can() が false の項目は無効になる", async () => {
    await page.viewport(1280, 720);
    const host = document.createElement("div");

    document.body.append(host);

    const editor = new Editor({
      content: tableMarkdown,
      contentType: "markdown",
      element: host,
      extensions: markdownEditorExtensions,
    });

    const state: ToolbarState = {
      blockType: "paragraph",
      blockquote: false,
      bold: false,
      bulletList: false,
      canAddColumn: false,
      canAddColumnAfter: false,
      canAddColumnBefore: true,
      canAddRow: false,
      canAddRowAfter: true,
      canAddRowBefore: false,
      canDeleteColumn: true,
      canDeleteRow: true,
      canDeleteTable: true,
      canRedo: false,
      canToggleHeader: true,
      canUndo: false,
      code: false,
      codeBlock: false,
      heading2: false,
      inTable: true,
      inTableHeader: false,
      italic: false,
      link: false,
      orderedList: false,
      strike: false,
    };

    const control: TableContextMenuControl = {
      closeMenu: () => {},
      closeOnOpenChange: () => {},
      contextMenuProps: {},
      getTargetRect: () => new DOMRect(100, 100, 0, 0),
      handleContextMenuCapture: () => {},
      menu: { x: 100, y: 100 },
      triggerRef: { current: document.body },
    };

    await render(
      <TableContextMenu
        control={control}
        onRequestDeleteTable={() => {}}
        editor={editor}
        locked={false}
        onRun={(command) => {
          command();
        }}
        state={state}
      />
    );

    const addRowBefore = page.getByRole("menuitem", { name: "行を上に追加" });

    await expect.element(addRowBefore).toBeVisible();
    expect({
      addColumnAfter: page
        .getByRole("menuitem", { name: "列を右に追加" })
        .element()
        .getAttribute("aria-disabled"),
      addColumnBefore: page
        .getByRole("menuitem", { name: "列を左に追加" })
        .element()
        .getAttribute("aria-disabled"),
      addRowAfter: page
        .getByRole("menuitem", { name: "行を下に追加" })
        .element()
        .getAttribute("aria-disabled"),
      addRowBefore: addRowBefore.element().getAttribute("aria-disabled"),
    }).toStrictEqual({
      addColumnAfter: "true",
      addColumnBefore: null,
      addRowAfter: null,
      addRowBefore: "true",
    });

    editor.destroy();
    host.remove();
  });
});
