import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { MarkdownEditor, MarkdownEditorFallback } from "..";
import { MobileToolbarFallback } from "../fallback";
import { BlockMenu } from "../toolbar/block-menu";
import { MoreMenu } from "../toolbar/more-menu";
import { MORE_MENU_ITEMS } from "../toolbar/more-menu/items";
import { TableMenu } from "../toolbar/table-menu";
import { defaultToolbarState } from "../toolbar/toolbar-state";
import {
  buttonVisual,
  clearEditor,
  cssValue,
  linkMarkdown,
  modKey,
  renderEditor,
  selectAllInEditor,
  transparentColor,
} from "./test-helpers";

afterEach(() => {
  vi.restoreAllMocks();
});

const openMore = async () => {
  await userEvent.click(page.getByRole("button", { name: "その他の書式" }));
};

const findVisibleToolbar = () => {
  const toolbar = [
    ...document.querySelectorAll<HTMLElement>(
      '[role="toolbar"][aria-label="書式"]'
    ),
  ].find((element) => element.getClientRects().length > 0);

  if (toolbar === undefined) {
    throw new TypeError("ツールバーが見つからない");
  }

  return toolbar;
};

describe("MarkdownEditor の書式ツールバー（PC）", () => {
  test("エディタ生成前も無効状態のツールバーを描き、実物と同じ高さになる", async () => {
    await page.viewport(1280, 720);

    const fallback = await render(
      <MarkdownEditorFallback placeholder="レースの感想" />
    );

    const fallbackToolbar = findVisibleToolbar();
    const fallbackHeight = fallbackToolbar.getBoundingClientRect().height;

    const bold = fallbackToolbar.querySelector<HTMLButtonElement>(
      'button[aria-label="太字"]'
    );

    expect(bold?.disabled).toBe(true);
    await fallback.unmount();
    await renderEditor("本文");

    expect(fallbackHeight).toBe(
      findVisibleToolbar().getBoundingClientRect().height
    );
  });

  test("太字のトグル状態がボタンと本文に反映される", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor("本文");

    await selectAllInEditor();

    const bold = page.getByRole("button", { name: "太字" });

    await userEvent.click(bold);
    await expect.element(bold).toHaveAttribute("aria-pressed", "true");
    expect(Object.hasOwn(bold.element().dataset, "selected")).toBe(true);
    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("**本文**");

    await userEvent.click(bold);
    await expect.element(bold).toHaveAttribute("aria-pressed", "false");
    await expect.element(screen.getByRole("status")).toHaveTextContent("本文");
  });

  test("履歴が無いときは Undo が無効になる", async () => {
    await page.viewport(1280, 720);
    await renderEditor("");

    await expect
      .element(page.getByRole("button", { name: "元に戻す" }))
      .toBeDisabled();
  });

  test("編集すると Undo が有効になり、戻す・やり直すができる", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor("");
    const undo = page.getByRole("button", { name: "元に戻す" });
    const redo = page.getByRole("button", { name: "やり直す" });
    const textbox = page.getByRole("textbox", { name: "本文" });

    await userEvent.click(textbox);
    await userEvent.type(textbox, "道中で力みが出た。");
    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("道中で力みが出た。");
    await userEvent.click(undo);
    await expect.element(screen.getByRole("status")).toHaveTextContent("");
    await expect.element(redo).toBeEnabled();
    await userEvent.click(redo);
    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("道中で力みが出た。");
  });

  test("ブロック種別メニューで見出しを切り替えても幅が動かない", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor("本文");
    const bold = page.getByRole("button", { name: "太字" });
    const trigger = page.getByRole("button", { name: "本文" });
    const triggerElement = trigger.element();

    const boldOffsetBefore =
      bold.element().getBoundingClientRect().x -
      triggerElement.getBoundingClientRect().x;

    await userEvent.click(trigger);
    expect(page.getByRole("menuitemradio").elements()).toHaveLength(4);
    expect({
      checked: page
        .getByRole("menuitemradio", { name: "本文" })
        .element()
        .getAttribute("aria-checked"),
      selectedCheck:
        page
          .getByRole("menuitemradio", { name: "本文" })
          .element()
          .querySelector("svg") !== null,
      unselectedCheck:
        page
          .getByRole("menuitemradio", { name: "見出し1" })
          .element()
          .querySelector("svg") !== null,
    }).toStrictEqual({
      checked: "true",
      selectedCheck: true,
      unselectedCheck: false,
    });

    await userEvent.click(page.getByRole("menuitemradio", { name: "見出し1" }));
    await expect
      .element(screen.getByRole("heading", { level: 1 }))
      .toHaveTextContent("本文");
    await expect
      .poll(
        () =>
          bold.element().getBoundingClientRect().x -
          triggerElement.getBoundingClientRect().x
      )
      .toBe(boldOffsetBefore);
  });

  test("ブロック種別メニューで h2・h3・本文へ切り替えられる", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor("本文");

    await userEvent.click(page.getByRole("button", { name: "本文" }));
    await userEvent.click(page.getByRole("menuitemradio", { name: "見出し2" }));
    await expect
      .element(screen.getByRole("heading", { level: 2 }))
      .toHaveTextContent("本文");
    await userEvent.click(page.getByRole("button", { name: "見出し2" }));
    await userEvent.click(page.getByRole("menuitemradio", { name: "見出し3" }));
    await expect
      .element(screen.getByRole("heading", { level: 3 }))
      .toHaveTextContent("本文");
    await userEvent.click(page.getByRole("button", { name: "見出し3" }));
    await userEvent.click(page.getByRole("menuitemradio", { name: "本文" }));
    await expect
      .element(page.getByRole("button", { name: "本文" }))
      .toBeVisible();
  });

  test("その他の書式メニューから取り消し線を切り替え、チェックが出る", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor("本文");

    await selectAllInEditor();
    await userEvent.click(page.getByRole("button", { name: "その他の書式" }));
    await expect
      .element(page.getByRole("menuitem", { name: /取り消し線/u }))
      .toBeVisible();
    await userEvent.click(page.getByRole("menuitem", { name: /取り消し線/u }));
    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("~~本文~~");

    await userEvent.click(page.getByRole("button", { name: "その他の書式" }));
    expect(
      page
        .getByRole("menuitem", { name: /取り消し線/u })
        .element()
        .querySelector("svg")
    ).not.toBeNull();
    await userEvent.keyboard("{Escape}");
  });

  test("その他の書式メニューから区切り線・コードブロック・表を挿入できる", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor("本文");

    await clearEditor();
    await userEvent.click(page.getByRole("button", { name: "その他の書式" }));
    await userEvent.click(page.getByRole("menuitem", { name: /区切り線/u }));
    expect(screen.container.querySelector("hr")).not.toBeNull();

    await clearEditor();
    await userEvent.click(page.getByRole("button", { name: "その他の書式" }));
    await userEvent.click(
      page.getByRole("menuitem", { name: /コードブロック/u })
    );
    expect(screen.container.querySelector("pre")).not.toBeNull();
  });

  test("IME 変換中は書式ボタンが無効になり、小バーも閉じる", async () => {
    await page.viewport(1280, 720);
    await renderEditor(linkMarkdown);

    const textbox = page.getByRole("textbox", { name: "本文" });
    const bold = page.getByRole("button", { name: "太字" });

    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await expect
      .element(page.getByRole("button", { name: "開く" }))
      .toBeVisible();

    textbox
      .element()
      .dispatchEvent(
        new CompositionEvent("compositionstart", { bubbles: true })
      );

    await expect.element(bold).toBeDisabled();
    expect(
      page.getByText("変換中は書式を変更できません").elements().length
    ).toBeGreaterThan(0);
    await expect
      .element(page.getByRole("button", { name: "開く" }))
      .not.toBeInTheDocument();

    textbox
      .element()
      .dispatchEvent(new CompositionEvent("compositionend", { bubbles: true }));

    await expect.element(bold).toBeEnabled();
    expect(
      page.getByText("変換中は書式を変更できません").elements()
    ).toStrictEqual([]);
  });

  test("disabled のエディタでは書式ボタンが無効になる", async () => {
    await page.viewport(1280, 720);
    await render(
      <MarkdownEditor aria-label="本文" disabled value="編集できない本文" />
    );

    await expect
      .element(page.getByRole("button", { name: "太字" }))
      .toBeDisabled();
    await expect
      .element(page.getByRole("button", { name: "元に戻す" }))
      .toBeDisabled();
    await expect
      .element(page.getByRole("button", { name: "本文" }))
      .toBeDisabled();
  });
});

describe("MarkdownEditor のその他のツールバー操作", () => {
  test("その他の書式メニューから斜体とインラインコードを切り替えられる", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor("本文");

    await selectAllInEditor();
    await openMore();
    await userEvent.click(page.getByRole("menuitem", { name: /^斜体/u }));
    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("*本文*");

    await openMore();
    await expect
      .element(page.getByRole("menuitem", { name: /^斜体\s*（有効）/u }))
      .toBeVisible();
    await userEvent.click(page.getByRole("menuitem", { name: /^斜体/u }));

    await openMore();
    await userEvent.click(
      page.getByRole("menuitem", { name: /^インラインコード/u })
    );
    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("`本文`");
  });

  test("PC の箇条書き・番号付きリスト・引用を切り替えられる", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor("本文");

    await selectAllInEditor();
    await userEvent.click(page.getByRole("button", { name: "箇条書き" }));
    expect(screen.container.querySelector("ul")).not.toBeNull();
    await userEvent.click(page.getByRole("button", { name: "箇条書き" }));

    await openMore();
    await userEvent.click(
      page.getByRole("menuitem", { name: /^番号付きリスト/u })
    );
    expect(screen.container.querySelector("ol")).not.toBeNull();

    await openMore();
    await userEvent.click(
      page.getByRole("menuitem", { name: /^番号付きリスト/u })
    );

    await openMore();
    await userEvent.click(page.getByRole("menuitem", { name: /^引用/u }));
    expect(screen.container.querySelector("blockquote")).not.toBeNull();
  });

  test("ツールチップに日本語のラベルとショートカットが出る", async () => {
    await page.viewport(1280, 720);
    await renderEditor("本文");

    // RAC の Tooltip はポインタ操作のモダリティが必要なので、先にクリックしてから hover する。
    await userEvent.click(page.getByRole("textbox", { name: "本文" }));
    await userEvent.hover(page.getByRole("button", { name: "太字" }));
    await expect
      .element(page.getByRole("tooltip", { name: /^太字 (?:⌘B|Ctrl\+B)$/u }))
      .toBeVisible();
  });

  test("メニューを閉じると本文へフォーカスが戻り、トリガーにリングが残らない", async () => {
    await page.viewport(1280, 720);
    await renderEditor("本文");
    const trigger = page.getByRole("button", { name: "本文" });

    await userEvent.click(trigger);
    const triggerElement = trigger.element();

    await userEvent.click(page.getByRole("menuitemradio", { name: "見出し2" }));
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveFocus();
    expect({
      focusVisible: triggerElement.matches(":focus-visible"),
      outlineStyle: getComputedStyle(triggerElement).outlineStyle,
    }).toStrictEqual({ focusVisible: false, outlineStyle: "none" });
  });

  test("Mod-U で underline を付けない", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor("本文");

    await selectAllInEditor();
    await userEvent.keyboard(`{${modKey}>}u{/${modKey}}`);
    expect(screen.container.querySelector("u")).toBeNull();
    expect(screen.getByRole("status").element().textContent).not.toContain(
      "<u>"
    );
  });

  test("メニューを Escape で閉じるとフォーカスはトリガーに残る", async () => {
    await page.viewport(1280, 720);
    await renderEditor("本文");

    const trigger = page.getByRole("button", { name: "本文" });

    await userEvent.click(trigger);
    await expect
      .element(page.getByRole("menuitemradio", { name: "本文" }))
      .toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect.element(trigger).toHaveFocus();
  });

  test("h4 見出しではブロックメニューに選択項目がない", async () => {
    await page.viewport(1280, 720);
    await renderEditor("#### 見出し4");

    await userEvent.click(page.getByRole("button", { name: "見出し" }));

    const items = page.getByRole("menuitemradio").elements();

    expect({
      checked: items.filter(
        (item) => item.getAttribute("aria-checked") === "true"
      ).length,
      count: items.length,
    }).toStrictEqual({ checked: 0, count: 4 });
  });
});

describe("ツールバーの polish", () => {
  test("disabled のツールバーボタンは背景透明・textTertiary・opacity 1 になる", async () => {
    await page.viewport(1280, 720);
    await renderEditor("本文");

    const undo = page.getByRole("button", { name: "元に戻す" });

    const expected = {
      bg: transparentColor,
      color: cssValue("color", "--colors-text-tertiary"),
      opacity: "1",
    };

    await expect
      .poll(() => buttonVisual(undo.element()))
      .toStrictEqual(expected);
    await userEvent.hover(undo);
    await expect
      .poll(() => buttonVisual(undo.element()))
      .toStrictEqual(expected);
  });

  test("IME 合成中の disabled な太字も背景透明・textTertiary・opacity 1 のまま", async () => {
    await page.viewport(1280, 720);
    await renderEditor("本文");

    const bold = page.getByRole("button", { name: "太字" });
    const textbox = page.getByRole("textbox", { name: "本文" });

    await userEvent.click(textbox);
    textbox
      .element()
      .dispatchEvent(
        new CompositionEvent("compositionstart", { bubbles: true })
      );
    await expect.element(bold).toBeDisabled();

    const expected = {
      bg: transparentColor,
      color: cssValue("color", "--colors-text-tertiary"),
      opacity: "1",
    };

    await expect
      .poll(() => buttonVisual(bold.element()))
      .toStrictEqual(expected);
    await userEvent.hover(bold);
    await expect
      .poll(() => buttonVisual(bold.element()))
      .toStrictEqual(expected);
    textbox
      .element()
      .dispatchEvent(new CompositionEvent("compositionend", { bubbles: true }));
  });

  test("選択中の太字は通常・ホバーとも淡い緑背景と深緑の文字になる", async () => {
    await page.viewport(1280, 720);
    await renderEditor("本文");

    const bold = page.getByRole("button", { name: "太字" });
    const bullet = page.getByRole("button", { name: "箇条書き" });

    await userEvent.pointer({ coords: { x: 1, y: 1 } });
    await expect
      .poll(() => buttonVisual(bullet.element()))
      .toStrictEqual({
        bg: transparentColor,
        color: cssValue("color", "--colors-text-secondary"),
        opacity: "1",
      });

    await selectAllInEditor();
    await userEvent.click(bold);
    const selectedColor = cssValue("color", "--colors-accent-text");

    const selectedVisual = () => {
      const style = getComputedStyle(bold.element());

      return {
        ariaPressed: bold.element().getAttribute("aria-pressed"),
        bg: style.backgroundColor,
        color: style.color,
        dataSelected: bold.element().dataset["selected"],
      };
    };

    await expect.poll(selectedVisual).toStrictEqual({
      ariaPressed: "true",
      bg: cssValue("backgroundColor", "--colors-accent-subtle-hover"),
      color: selectedColor,
      dataSelected: "true",
    });

    await userEvent.pointer({ coords: { x: 1, y: 1 } });
    await expect.poll(selectedVisual).toStrictEqual({
      ariaPressed: "true",
      bg: cssValue("backgroundColor", "--colors-accent-subtle"),
      color: selectedColor,
      dataSelected: "true",
    });

    await userEvent.hover(bold);
    await expect.poll(selectedVisual).toStrictEqual({
      ariaPressed: "true",
      bg: cssValue("backgroundColor", "--colors-accent-subtle-hover"),
      color: selectedColor,
      dataSelected: "true",
    });
  });

  test("キーボードフォーカスのリングはボタンの外側に描かれる", async () => {
    await page.viewport(1280, 720);
    await renderEditor("本文");

    await userEvent.tab();
    const trigger = page.getByRole("button", { name: "本文" });

    await expect.element(trigger).toHaveFocus();
    expect({
      focusVisible: trigger.element().matches(":focus-visible"),
      outlineOffset: getComputedStyle(trigger.element()).outlineOffset,
      outlineStyle: getComputedStyle(trigger.element()).outlineStyle,
      outlineWidth: getComputedStyle(trigger.element()).outlineWidth,
    }).toStrictEqual({
      focusVisible: true,
      outlineOffset: "2px",
      outlineStyle: "solid",
      outlineWidth: "2px",
    });
  });

  test("ツールチップは上に表示され、枠だけの軽い見た目になる", async () => {
    await page.viewport(1280, 720);
    await render(
      <div style={{ paddingLeft: "24px", paddingTop: "80px" }}>
        <MarkdownEditor aria-label="本文" value="本文" />
      </div>
    );

    await userEvent.click(page.getByRole("textbox", { name: "本文" }));
    const bold = page.getByRole("button", { name: "太字" });

    await userEvent.hover(bold);

    const tooltip = page.getByRole("tooltip");

    await expect.element(tooltip).toBeVisible();
    const tooltipElement = tooltip.element();
    const shortcut = tooltipElement.querySelector("span");
    const tooltipRect = tooltipElement.getBoundingClientRect();
    const buttonRect = bold.element().getBoundingClientRect();
    const tooltipStyle = getComputedStyle(tooltipElement);
    const shortcutStyle = shortcut === null ? null : getComputedStyle(shortcut);

    expect({
      above:
        tooltipRect.bottom <= buttonRect.top &&
        Math.abs(buttonRect.top - tooltipRect.bottom - 6) <= 2,
      bg: tooltipStyle.backgroundColor,
      borderStyle: tooltipStyle.borderTopStyle,
      borderWidth: tooltipStyle.borderTopWidth,
      boxShadow: tooltipStyle.boxShadow,
      radius: tooltipStyle.borderRadius,
      shortcutBg: shortcutStyle?.backgroundColor,
      shortcutBorder: shortcutStyle?.borderTopStyle,
      shortcutColor: shortcutStyle?.color,
    }).toStrictEqual({
      above: true,
      bg: cssValue("backgroundColor", "--colors-bg-surface"),
      borderStyle: "solid",
      borderWidth: "1px",
      boxShadow: "none",
      radius: "8px",
      shortcutBg: transparentColor,
      shortcutBorder: "none",
      shortcutColor: cssValue("color", "--colors-text-secondary"),
    });
  });
});

describe("ツールバーの到達性", () => {
  test("狭い幅でも1行のまま、横スクロールで Undo/Redo に届き、表の操作でも崩れない", async () => {
    await page.viewport(1280, 720);
    await render(
      <div style={{ width: "480px" }}>
        <MarkdownEditor aria-label="本文" value="本文" />
      </div>
    );

    await userEvent.click(page.getByRole("textbox", { name: "本文" }));
    await openMore();
    await userEvent.click(page.getByRole("menuitem", { name: /^表を挿入/u }));

    await expect
      .element(page.getByRole("button", { name: "表の操作" }))
      .toBeVisible();

    const toolbars = [
      ...document.querySelectorAll<HTMLElement>(
        '[role="toolbar"][aria-label="書式"]'
      ),
    ].filter((element) => element.getClientRects().length > 0);

    expect(toolbars).toHaveLength(1);
    const [toolbar] = toolbars;

    if (toolbar === undefined) {
      throw new TypeError("ツールバーが見つからない");
    }

    expect(toolbar.getBoundingClientRect().height).toBeLessThanOrEqual(60);

    toolbar.scrollLeft = toolbar.scrollWidth;
    const barRect = toolbar.getBoundingClientRect();

    for (const name of ["元に戻す", "やり直す"]) {
      const rect = page
        .getByRole("button", { name })
        .element()
        .getBoundingClientRect();

      expect(rect.left).toBeGreaterThanOrEqual(barRect.left - 1);
      expect(rect.right).toBeLessThanOrEqual(barRect.right + 1);
    }
  });
});

describe("書式ツールバーのフォールバックとメニューの未接続状態", () => {
  test("受け皿が null のときはモバイル用ツールバーを描かず、フォールバック単体は描ける", async () => {
    const fallback = await render(
      <MarkdownEditorFallback
        mobileToolbarContainer={null}
        placeholder="レースの感想"
      />
    );

    expect(
      fallback.container.querySelector('[aria-label^="見出しレベル:"]')
    ).toBeNull();
    await fallback.unmount();

    const mobile = await render(<MobileToolbarFallback />);

    expect(
      mobile.container.querySelector('[aria-label^="見出しレベル:"]')
    ).not.toBeNull();
  });

  test("エディタ未生成のメニュー項目を押しても操作を実行しない", async () => {
    const onRun = vi.fn<() => void>();
    const onRequestDeleteTable = vi.fn<() => void>();
    const state = { ...defaultToolbarState, canToggleHeader: true };

    await render(
      <>
        <BlockMenu
          className=""
          editor={null}
          locked={false}
          onRun={onRun}
          state={state}
          tooltipLabel="見出しレベル"
        >
          <span>本文</span>
        </BlockMenu>
        <MoreMenu
          editor={null}
          items={MORE_MENU_ITEMS}
          locked={false}
          onRun={onRun}
          state={state}
        />
        <TableMenu
          editor={null}
          locked={false}
          onRequestDeleteTable={onRequestDeleteTable}
          onRun={onRun}
          state={state}
        />
      </>
    );

    await userEvent.click(page.getByRole("button", { name: "本文" }));
    await userEvent.click(page.getByRole("menuitemradio", { name: "見出し1" }));
    await userEvent.click(page.getByRole("button", { name: "その他の書式" }));
    await userEvent.click(page.getByRole("menuitem", { name: /^斜体/u }));
    await userEvent.click(page.getByRole("button", { name: "表の操作" }));
    await userEvent.click(
      page.getByRole("menuitem", { name: "ヘッダー行の切り替え" })
    );

    expect(onRun).not.toHaveBeenCalled();
    expect(onRequestDeleteTable).not.toHaveBeenCalled();
  });
});
