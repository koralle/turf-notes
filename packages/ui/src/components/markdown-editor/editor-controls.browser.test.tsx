import { Editor } from "@tiptap/react";
import { useState } from "react";
import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { MarkdownEditor } from ".";
import { markdownEditorExtensions } from "./extensions";
import { TableContextMenu } from "./table-context-menu";
import type { ToolbarState } from "./toolbar-state";
import type { TableContextMenuControl } from "./use-table-context-menu";

const Harness = ({
  initialValue = "",
  onChange,
}: {
  initialValue?: string;
  onChange?: (value: string) => void;
}) => {
  const [value, setValue] = useState(initialValue);

  return (
    <>
      <MarkdownEditor
        aria-label="本文"
        id="body"
        onChange={(next) => {
          setValue(next);
          onChange?.(next);
        }}
        placeholder="レースの感想"
        value={value}
      />
      <output>{value}</output>
    </>
  );
};

const renderEditor = async (initialValue: string) => {
  const screen = await render(<Harness initialValue={initialValue} />);

  await expect
    .element(screen.getByRole("textbox", { name: "本文" }))
    .toBeVisible();

  return screen;
};

const isMac = /mac/iu.test(navigator.platform || navigator.userAgent);
const modKey = isMac ? "Meta" : "Control";

const selectAllInEditor = async () => {
  await userEvent.click(page.getByRole("textbox", { name: "本文" }));
  await userEvent.keyboard(`{${modKey}>}a{/${modKey}}`);
};

const clearEditor = async () => {
  await userEvent.click(page.getByRole("textbox", { name: "本文" }));
  await userEvent.keyboard(`{${modKey}>}a{/${modKey}}{Backspace}`);
};

const linkMarkdown = "詳しくは [JRA](https://www.jra.go.jp/) を見る。";

const isEditorFocused = () =>
  document.activeElement?.classList.contains("ProseMirror") === true;

const firstHeaderCell = (container: ParentNode): HTMLElement => {
  const cell = container.querySelector("th");

  if (!(cell instanceof HTMLElement)) {
    throw new TypeError("ヘッダーセルが見つからない");
  }

  return cell;
};

const transparentColor = "rgba(0, 0, 0, 0)";

const cssValue = (
  property: "color" | "backgroundColor" | "boxShadow",
  variable: string
): string => {
  const probe = document.createElement("span");

  probe.style[property] = `var(${variable})`;
  document.body.append(probe);
  const value = getComputedStyle(probe)[property];

  probe.remove();

  return value;
};

const buttonVisual = (element: Element) => {
  const style = getComputedStyle(element);

  return {
    bg: style.backgroundColor,
    color: style.color,
    opacity: style.opacity,
  };
};

const tableTextMatrix = (container: ParentNode): string[][] =>
  [...container.querySelectorAll("tr")].map((row) =>
    [...row.children].map((cell) => cell.textContent?.trim() ?? "")
  );

const openTableMenu = async () => {
  await userEvent.click(page.getByRole("button", { name: "表の操作" }));
  await expect
    .element(page.getByRole("menu", { name: "表の操作" }))
    .toBeVisible();
};

const confirmTableDelete = async () => {
  const dialog = page.getByRole("alertdialog", { name: "表を削除" });

  await expect.element(dialog).toBeVisible();
  await userEvent.click(dialog.getByRole("button", { name: "表を削除" }));
  await expect.element(dialog).not.toBeInTheDocument();
};

const dispatchContextMenu = (
  target: Element,
  x?: number,
  y?: number
): boolean => {
  const rect = target.getBoundingClientRect();

  const event = new MouseEvent("contextmenu", {
    bubbles: true,
    button: 2,
    cancelable: true,
    clientX: x ?? rect.left + rect.width / 2,
    clientY: y ?? rect.top + rect.height / 2,
  });

  return target.dispatchEvent(event);
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("MarkdownEditor の書式ツールバー（PC）", () => {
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

  test("リンクを直接クリックすると小バーが出て、開くを押せる", async () => {
    await page.viewport(1280, 720);
    await renderEditor("詳しくは [JRA](mailto:info@example.com) を見る。");
    const open = vi.spyOn(window, "open");

    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await expect
      .element(page.getByRole("button", { name: "開く" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "編集" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "解除" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "開く" }));
    expect(open).toHaveBeenCalledWith(
      "mailto:info@example.com",
      "_blank",
      "noopener,noreferrer"
    );
  });

  test("小バーの編集から URL を変えて適用できる", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(linkMarkdown);

    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await userEvent.click(page.getByRole("button", { name: "編集" }));

    const dialog = page.getByRole("dialog", { name: "リンクを編集" });

    await expect.element(dialog).toBeVisible();

    const input = page.getByLabelText("URL");

    await expect.element(input).toHaveFocus();
    await expect.element(input).toHaveValue("https://www.jra.go.jp/");
    expect(input.element().getAttribute("type")).toBe("url");
    expect(getComputedStyle(input.element()).fontSize).toBe("16px");

    await input.fill("example.com");
    await userEvent.click(page.getByRole("button", { name: "適用" }));
    await expect.element(dialog).not.toBeInTheDocument();
    expect(screen.container.querySelector("a")?.getAttribute("href")).toBe(
      "https://example.com"
    );
  });

  test("適用後は本文へフォーカスが戻る", async () => {
    await page.viewport(1280, 720);
    await renderEditor(linkMarkdown);

    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await userEvent.click(page.getByRole("button", { name: "編集" }));
    await page.getByLabelText("URL").fill("https://example.com");
    await userEvent.click(page.getByRole("button", { name: "適用" }));
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveFocus();
  });

  test("小バーの解除は Undo でき、テキストを選択すると小バーは消える", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(linkMarkdown);

    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await userEvent.click(page.getByRole("button", { name: "解除" }));
    expect(screen.container.querySelector("a")).toBeNull();
    await userEvent.click(page.getByRole("button", { name: "元に戻す" }));
    expect(screen.container.querySelector("a")).not.toBeNull();

    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await userEvent.keyboard("{Shift>}{ArrowRight}{/Shift}");
    await expect
      .element(page.getByRole("button", { name: "開く" }))
      .not.toBeInTheDocument();
  });

  test("ツールバーのリンクボタンで空選択に URL をリンク文字として挿入できる", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor("本文です");

    await userEvent.click(page.getByRole("textbox", { name: "本文" }));
    await userEvent.keyboard("{End}");
    await userEvent.click(page.getByRole("button", { name: "リンク" }));
    const dialog = page.getByRole("dialog", { name: "リンクを挿入" });

    await expect.element(dialog).toBeVisible();

    const apply = page.getByRole("button", { name: "適用" });

    await expect.element(apply).toBeDisabled();
    await page.getByLabelText("URL").fill("example.com");
    await userEvent.click(apply);
    await expect.element(dialog).not.toBeInTheDocument();
    expect(screen.container.querySelector("a")?.getAttribute("href")).toBe(
      "https://example.com"
    );
    expect(screen.container.querySelector("a")?.textContent).toBe(
      "https://example.com"
    );
  });

  test("Mod-K で既存リンクの Popover を開き、解除できる", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(linkMarkdown);

    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await userEvent.keyboard(`{${modKey}>}k{/${modKey}}`);

    const dialog = page.getByRole("dialog", { name: "リンクを編集" });

    await expect.element(dialog).toBeVisible();
    await expect
      .element(page.getByLabelText("URL"))
      .toHaveValue("https://www.jra.go.jp/");
    await userEvent.click(page.getByRole("button", { name: "解除" }));
    await expect.element(dialog).not.toBeInTheDocument();
    expect(screen.container.querySelector("a")).toBeNull();
  });

  test("リンクの Popover は Escape でキャンセルできる", async () => {
    await page.viewport(1280, 720);
    await renderEditor("本文です");

    await userEvent.click(page.getByRole("textbox", { name: "本文" }));
    await userEvent.click(page.getByRole("button", { name: "リンク" }));
    await expect
      .element(page.getByRole("dialog", { name: "リンクを挿入" }))
      .toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect
      .element(page.getByRole("dialog", { name: "リンクを挿入" }))
      .not.toBeInTheDocument();
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveFocus();
  });

  test("リンクの Popover は外側を押すと閉じる", async () => {
    await page.viewport(1280, 720);
    await renderEditor("本文です");

    await userEvent.click(page.getByRole("textbox", { name: "本文" }));
    await userEvent.click(page.getByRole("button", { name: "リンク" }));
    await expect
      .element(page.getByRole("dialog", { name: "リンクを挿入" }))
      .toBeVisible();
    document.body.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, cancelable: true })
    );
    document.body.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true })
    );
    await expect
      .element(page.getByRole("dialog", { name: "リンクを挿入" }))
      .not.toBeInTheDocument();
  });

  test("Ctrl+クリックはリンクを新しいタブで開く", async () => {
    await page.viewport(1280, 720);

    const screen = await renderEditor(
      "詳しくは [JRA](mailto:info@example.com) を見る。"
    );

    const open = vi.spyOn(window, "open");
    const anchor = screen.container.querySelector("a");

    if (!(anchor instanceof HTMLAnchorElement)) {
      throw new TypeError("link が見つからない");
    }

    const rect = anchor.getBoundingClientRect();

    anchor.dispatchEvent(
      new MouseEvent("click", {
        bubbles: true,
        button: 0,
        cancelable: true,
        clientX: rect.x + rect.width / 2,
        clientY: rect.y + rect.height / 2,
        ctrlKey: true,
      })
    );

    expect(open).toHaveBeenCalledWith(
      "mailto:info@example.com",
      "_blank",
      "noopener,noreferrer"
    );
    expect(page.getByRole("button", { name: "開く" }).elements()).toHaveLength(
      0
    );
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
    await expect
      .element(page.getByText("変換中は書式を変更できません"))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "開く" }))
      .not.toBeInTheDocument();

    textbox
      .element()
      .dispatchEvent(new CompositionEvent("compositionend", { bubbles: true }));

    await expect.element(bold).toBeEnabled();
    await expect
      .element(page.getByText("変換中は書式を変更できません"))
      .not.toBeInTheDocument();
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

describe("MarkdownEditor の書式バー（モバイル）", () => {
  test("390px では全ボタンが 44px で並び、横スクロールに隠れない", async () => {
    await page.viewport(390, 844);
    const screen = await renderEditor("本文");

    const toolbar = screen.container.querySelector(
      '[role="toolbar"][aria-label="書式"]'
    );

    if (!(toolbar instanceof HTMLElement)) {
      throw new TypeError("ツールバーが見つからない");
    }

    const labels = [...toolbar.querySelectorAll("button")].map(
      (button) =>
        button.getAttribute("aria-label") ?? button.textContent?.trim()
    );

    expect(labels).toStrictEqual([
      "見出しレベル: 本文",
      "太字",
      "斜体",
      "リンク",
      "元に戻す",
      "やり直す",
      "箇条書き",
      "番号付きリスト",
      "引用",
      "インラインコード",
      "その他の書式",
    ]);

    const box = page
      .getByRole("button", { name: "太字" })
      .element()
      .getBoundingClientRect();

    expect(box.width).toBe(44);
    expect(box.height).toBe(44);
    expect(toolbar.scrollWidth).toBeLessThanOrEqual(toolbar.clientWidth);
    expect(toolbar.getBoundingClientRect().height).toBeGreaterThan(44);
  });

  test("モバイルでは番号付きリスト・引用・インラインコードも直接押せる", async () => {
    await page.viewport(390, 844);
    const screen = await renderEditor("本文");

    const toolbar = screen.container.querySelector(
      '[role="toolbar"][aria-label="書式"]'
    );

    if (!(toolbar instanceof HTMLElement)) {
      throw new TypeError("ツールバーが見つからない");
    }

    expect(toolbar.scrollWidth).toBeLessThanOrEqual(toolbar.clientWidth);

    await selectAllInEditor();
    await userEvent.click(page.getByRole("button", { name: "番号付きリスト" }));
    expect(screen.container.querySelector("ol")).not.toBeNull();
    await userEvent.click(page.getByRole("button", { name: "引用" }));
    expect(screen.container.querySelector("blockquote")).not.toBeNull();
    await userEvent.click(
      page.getByRole("button", { name: "インラインコード" })
    );
    expect(screen.container.querySelector("code")).not.toBeNull();
  });

  test("モバイルの直接トグルで太字と見出しを切り替えられる", async () => {
    await page.viewport(390, 844);
    const screen = await renderEditor("本文");
    const bold = page.getByRole("button", { name: "太字" });

    await selectAllInEditor();
    await userEvent.click(bold);
    await expect.element(bold).toHaveAttribute("aria-pressed", "true");
    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("**本文**");
    await userEvent.click(
      page.getByRole("button", { name: "見出しレベル: 本文" })
    );
    await userEvent.click(page.getByRole("menuitemradio", { name: "見出し2" }));
    await expect
      .element(screen.getByRole("heading", { level: 2 }))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "見出しレベル: 見出し2" }))
      .toBeVisible();
  });

  test("モバイルのリンクボタンは小バーを経由せず Popover を開く", async () => {
    await page.viewport(390, 844);
    await renderEditor("本文");

    await selectAllInEditor();
    await userEvent.click(page.getByRole("button", { name: "リンク" }));
    await expect
      .element(page.getByRole("dialog", { name: "リンクを挿入" }))
      .toBeVisible();
    expect(page.getByRole("button", { name: "開く" }).elements()).toHaveLength(
      0
    );
    await page.getByLabelText("URL").fill("https://example.com");
    await userEvent.click(page.getByRole("button", { name: "適用" }));
    await expect
      .element(page.getByRole("link", { name: "本文" }))
      .toHaveAttribute("href", "https://example.com");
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

  test("横向きスマホ（844x390）でも高さが足りずモバイル用バーになる", async () => {
    await page.viewport(844, 390);
    const screen = await renderEditor("本文");
    const toolbars = screen.container.querySelectorAll('[role="toolbar"]');
    const [mobileToolbar, desktopToolbar] = toolbars;
    const mobileWrap = mobileToolbar?.parentElement;

    expect({
      desktopDisplay:
        desktopToolbar === undefined
          ? null
          : getComputedStyle(desktopToolbar).display,
      mobileDisplay:
        mobileWrap === null || mobileWrap === undefined
          ? null
          : getComputedStyle(mobileWrap).display,
    }).toStrictEqual({ desktopDisplay: "none", mobileDisplay: "block" });
  });

  test("タブレット（768x1024）では PC 用ツールバーになる", async () => {
    await page.viewport(768, 1024);
    const screen = await renderEditor("本文");
    const toolbars = screen.container.querySelectorAll('[role="toolbar"]');
    const [mobileToolbar, desktopToolbar] = toolbars;
    const mobileWrap = mobileToolbar?.parentElement;

    expect({
      desktopDisplay:
        desktopToolbar === undefined
          ? null
          : getComputedStyle(desktopToolbar).display,
      mobileDisplay:
        mobileWrap === null || mobileWrap === undefined
          ? null
          : getComputedStyle(mobileWrap).display,
    }).toStrictEqual({ desktopDisplay: "flex", mobileDisplay: "none" });
  });
});

describe("MarkdownEditor のその他の操作", () => {
  test("PC の斜体とインラインコードを切り替えられる", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor("本文");

    await selectAllInEditor();
    await userEvent.click(page.getByRole("button", { name: "斜体" }));
    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("*本文*");
    await userEvent.click(page.getByRole("button", { name: "斜体" }));
    await userEvent.click(
      page.getByRole("button", { name: "インラインコード" })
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
    await userEvent.click(page.getByRole("button", { name: "番号付きリスト" }));
    expect(screen.container.querySelector("ol")).not.toBeNull();
    await userEvent.click(page.getByRole("button", { name: "番号付きリスト" }));
    await userEvent.click(page.getByRole("button", { name: "引用" }));
    expect(screen.container.querySelector("blockquote")).not.toBeNull();
  });

  test("ツールチップに日本語のラベルとショートカットが出る", async () => {
    await page.viewport(1280, 720);
    await renderEditor("本文");

    // RAC の Tooltip はポインタ操作のモダリティが必要なので、先にクリックしてから hover する。
    await userEvent.click(page.getByRole("textbox", { name: "本文" }));
    await userEvent.hover(page.getByRole("button", { name: "太字" }));
    await expect.element(page.getByText("⌘B")).toBeVisible();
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

  test("Popover の開くは既存リンクの URL を開く", async () => {
    await page.viewport(1280, 720);
    await renderEditor("詳しくは [JRA](mailto:info@example.com) を見る。");
    const open = vi.spyOn(window, "open");

    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await userEvent.click(page.getByRole("button", { name: "編集" }));
    await userEvent.click(page.getByRole("button", { name: "開く" }));
    expect(open).toHaveBeenCalledWith(
      "mailto:info@example.com",
      "_blank",
      "noopener,noreferrer"
    );
  });

  test("Popover の開くを isDirty で押すと Popover を閉じて確認ダイアログを前に出す", async () => {
    await page.viewport(1280, 720);
    const open = vi.spyOn(window, "open");

    await render(
      <MarkdownEditor
        aria-label="本文"
        isDirty
        value="詳しくは [JRA](https://www.jra.go.jp/) を見る。"
      />
    );

    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await userEvent.click(page.getByRole("button", { name: "編集" }));
    await expect
      .element(page.getByRole("dialog", { name: "リンクを編集" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("button", { name: "開く" }).last());

    expect(
      page.getByRole("alertdialog", { name: "別タブで開きますか？" }).elements()
    ).toHaveLength(1);
    expect(
      page.getByRole("dialog", { name: "リンクを編集" }).elements()
    ).toHaveLength(0);
    expect(open).not.toHaveBeenCalled();

    await userEvent.click(
      page
        .getByRole("alertdialog", { name: "別タブで開きますか？" })
        .getByRole("button", { name: "キャンセル" })
    );
  });

  test("小バーは Escape と外側の押下で閉じる", async () => {
    await page.viewport(1280, 720);
    await renderEditor(linkMarkdown);

    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await expect
      .element(page.getByRole("button", { name: "開く" }))
      .toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect
      .element(page.getByRole("button", { name: "開く" }))
      .not.toBeInTheDocument();

    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await expect
      .element(page.getByRole("button", { name: "開く" }))
      .toBeVisible();
    document.body.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, cancelable: true })
    );
    await expect
      .element(page.getByRole("button", { name: "開く" }))
      .not.toBeInTheDocument();
  });

  test("モバイルの各トグルと元に戻すが動く", async () => {
    await page.viewport(390, 844);
    const screen = await renderEditor("本文");

    await selectAllInEditor();
    await userEvent.click(page.getByRole("button", { name: "斜体" }));
    const italic = screen.container.querySelector("em") !== null;

    await userEvent.click(page.getByRole("button", { name: "斜体" }));
    await userEvent.click(page.getByRole("button", { name: "箇条書き" }));
    const list = screen.container.querySelector("ul") !== null;

    await userEvent.click(page.getByRole("button", { name: "箇条書き" }));
    await userEvent.click(page.getByRole("button", { name: "番号付きリスト" }));
    const ordered = screen.container.querySelector("ol") !== null;

    await userEvent.click(page.getByRole("button", { name: "番号付きリスト" }));
    await userEvent.click(page.getByRole("button", { name: "引用" }));
    const quote = screen.container.querySelector("blockquote") !== null;

    expect({ italic, list, ordered, quote }).toStrictEqual({
      italic: true,
      list: true,
      ordered: true,
      quote: true,
    });
  });

  test("モバイルのインラインコードと元に戻すが動く", async () => {
    await page.viewport(390, 844);
    const screen = await renderEditor("本文");

    await selectAllInEditor();
    await userEvent.click(
      page.getByRole("button", { name: "インラインコード" })
    );
    expect(screen.container.querySelector("code")).not.toBeNull();
    await userEvent.click(page.getByRole("button", { name: "元に戻す" }));
    expect(screen.container.querySelector("code")).toBeNull();
    await expect
      .element(page.getByRole("button", { name: "元に戻す" }))
      .toBeDisabled();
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

  test("小バーは文字入力とカーソル移動でも閉じる", async () => {
    await page.viewport(1280, 720);
    await renderEditor(linkMarkdown);

    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await expect
      .element(page.getByRole("button", { name: "開く" }))
      .toBeVisible();
    await userEvent.keyboard("a");
    await expect
      .element(page.getByRole("button", { name: "開く" }))
      .not.toBeInTheDocument();

    await userEvent.click(page.getByRole("link"));
    await expect
      .element(page.getByRole("button", { name: "開く" }))
      .toBeVisible();
    await userEvent.keyboard("{ArrowLeft}".repeat(12));
    await expect
      .element(page.getByRole("button", { name: "開く" }))
      .not.toBeInTheDocument();
  });
});

describe("レビュー指摘の修正", () => {
  const singleCharLinkMarkdown = "詳しくは [A](https://example.com) を見る。";

  test("小バーは初回表示から対象リンクの真上または flip した直下に出る", async () => {
    await page.viewport(1280, 720);
    await renderEditor(linkMarkdown);

    const link = page.getByRole("link", { name: "JRA" });

    await userEvent.click(link);

    const openButton = page.getByRole("button", { name: "開く" });

    await expect.element(openButton).toBeVisible();

    const pill = openButton
      .element()
      .closest('[role="toolbar"]')?.parentElement;

    if (!(pill instanceof HTMLElement)) {
      throw new TypeError("小バーのコンテナが見つからない");
    }

    await expect
      .poll(() => {
        const pillRect = pill.getBoundingClientRect();
        const linkRect = link.element().getBoundingClientRect();

        const above =
          Math.abs(linkRect.top - pillRect.bottom - 8) <= 2 &&
          pillRect.bottom <= linkRect.top + 1;

        const below =
          Math.abs(pillRect.top - linkRect.bottom - 8) <= 2 &&
          pillRect.top >= linkRect.bottom - 1;

        const horizontal =
          pillRect.left < linkRect.right && pillRect.right > linkRect.left;

        return horizontal && (above || below);
      })
      .toBe(true);
  });

  test("キャンセルすると元のキャレット位置に戻り、リンク全体を選択しない", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(singleCharLinkMarkdown);

    await userEvent.click(page.getByRole("link", { name: "A" }));
    await userEvent.keyboard(`{${modKey}>}k{/${modKey}}`);

    const dialog = page.getByRole("dialog", { name: "リンクを編集" });

    await expect.element(dialog).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect.element(dialog).not.toBeInTheDocument();
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveFocus();
    await userEvent.keyboard("x");

    const text = screen.container.querySelector("p")?.textContent ?? "";

    expect(text).toContain("A");
    expect(text).toContain("x");
  });

  test("既存リンクの適用後は元のキャレット位置に戻る", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(singleCharLinkMarkdown);

    await userEvent.click(page.getByRole("link", { name: "A" }));
    await userEvent.keyboard(`{${modKey}>}k{/${modKey}}`);
    await page.getByLabelText("URL").fill("https://example.org");
    await userEvent.click(page.getByRole("button", { name: "適用" }));
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveFocus();
    await userEvent.keyboard("x");

    const paragraph = screen.container.querySelector("p");
    const anchor = screen.container.querySelector("a");

    expect({
      hasA: paragraph?.textContent?.includes("A") === true,
      hasX: paragraph?.textContent?.includes("x") === true,
      href: anchor?.getAttribute("href"),
    }).toStrictEqual({
      hasA: true,
      hasX: true,
      href: "https://example.org",
    });
  });

  test("新規リンク挿入後は URL の後ろにカーソルが置かれる", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor("");

    await userEvent.click(page.getByRole("textbox", { name: "本文" }));
    await userEvent.click(page.getByRole("button", { name: "リンク" }));
    await page.getByLabelText("URL").fill("example.com");
    await userEvent.click(page.getByRole("button", { name: "適用" }));
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveFocus();
    await userEvent.keyboard("後");

    expect(screen.container.querySelector("p")?.textContent).toBe(
      "https://example.com後"
    );
  });

  test("解除後は元のキャレット位置に戻り、続けて打ってもリンク文字列を置き換えない", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(singleCharLinkMarkdown);

    await userEvent.click(page.getByRole("link", { name: "A" }));
    await userEvent.keyboard(`{${modKey}>}k{/${modKey}}`);
    await userEvent.click(page.getByRole("button", { name: "解除" }));
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveFocus();
    await userEvent.keyboard("x");

    const text = screen.container.querySelector("p")?.textContent ?? "";

    expect(screen.container.querySelector("a")).toBeNull();
    expect(text).toContain("A");
    expect(text).toContain("x");
  });

  test("範囲選択から開いた場合のキャンセルは元の範囲選択へ戻す", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor("本文です");

    await selectAllInEditor();
    await userEvent.click(page.getByRole("button", { name: "リンク" }));

    const dialog = page.getByRole("dialog", { name: "リンクを挿入" });

    await expect.element(dialog).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect.element(dialog).not.toBeInTheDocument();
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveFocus();
    await userEvent.keyboard("置換");
    await expect.element(screen.getByRole("status")).toHaveTextContent("置換");
  });

  test("Popover 表示中に外部 value が差し替わったら適用しない", async () => {
    await page.viewport(1280, 720);

    const screen = await render(
      <MarkdownEditor aria-label="本文" value={linkMarkdown} />
    );

    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await userEvent.click(page.getByRole("button", { name: "編集" }));

    const dialog = page.getByRole("dialog", { name: "リンクを編集" });

    await expect.element(dialog).toBeVisible();
    await screen.rerender(<MarkdownEditor aria-label="本文" value="短い" />);
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveTextContent("短い");
    await page.getByLabelText("URL").fill("https://example.org");
    await userEvent.click(page.getByRole("button", { name: "適用" }));
    await expect.element(dialog).not.toBeInTheDocument();
    expect(
      page.getByRole("textbox", { name: "本文" }).element().textContent
    ).toBe("短い");
  });

  test("Popover 表示中に外部 value が差し替わったら解除しない", async () => {
    await page.viewport(1280, 720);

    const screen = await render(
      <MarkdownEditor aria-label="本文" value={linkMarkdown} />
    );

    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await userEvent.click(page.getByRole("button", { name: "編集" }));

    const dialog = page.getByRole("dialog", { name: "リンクを編集" });

    await expect.element(dialog).toBeVisible();
    await screen.rerender(<MarkdownEditor aria-label="本文" value="短い" />);
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveTextContent("短い");
    await userEvent.click(page.getByRole("button", { name: "解除" }));
    await expect.element(dialog).not.toBeInTheDocument();
    expect(
      page.getByRole("textbox", { name: "本文" }).element().textContent
    ).toBe("短い");
  });

  test("Popover 表示中に外部 value が差し替わったらキャンセルでも復帰しない", async () => {
    await page.viewport(1280, 720);

    const screen = await render(
      <MarkdownEditor aria-label="本文" value={linkMarkdown} />
    );

    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await userEvent.click(page.getByRole("button", { name: "編集" }));

    const dialog = page.getByRole("dialog", { name: "リンクを編集" });

    await expect.element(dialog).toBeVisible();
    await screen.rerender(<MarkdownEditor aria-label="本文" value="短い" />);
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveTextContent("短い");
    await userEvent.keyboard("{Escape}");
    await expect.element(dialog).not.toBeInTheDocument();
    expect(
      page.getByRole("textbox", { name: "本文" }).element().textContent
    ).toBe("短い");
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

  test("範囲選択が単一リンクに覆われているときは既存リンクとして開く", async () => {
    await page.viewport(1280, 720);
    await renderEditor(linkMarkdown);

    await page.getByRole("link", { name: "JRA" }).dblClick();
    await userEvent.click(page.getByRole("button", { name: "リンク" }));

    await expect
      .element(page.getByRole("dialog", { name: "リンクを編集" }))
      .toBeVisible();
    await expect
      .element(page.getByLabelText("URL"))
      .toHaveValue("https://www.jra.go.jp/");
  });

  test("Mod-K は Shift 付きでは開かない", async () => {
    await page.viewport(1280, 720);
    await renderEditor(linkMarkdown);

    const textbox = page.getByRole("textbox", { name: "本文" });

    textbox.element().dispatchEvent(
      new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        key: "k",
        metaKey: true,
        shiftKey: true,
      })
    );

    expect(page.getByRole("dialog").elements()).toHaveLength(0);
  });

  test("編集不可のときは Mod-K で開かない", async () => {
    await page.viewport(1280, 720);

    const screen = await render(
      <MarkdownEditor aria-label="本文" disabled value="編集できない本文" />
    );

    const prose = screen.container.querySelector(".ProseMirror");

    if (!(prose instanceof HTMLElement)) {
      throw new TypeError("ProseMirror が見つからない");
    }

    prose.dispatchEvent(
      new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        key: "k",
        metaKey: true,
      })
    );

    expect(page.getByRole("dialog").elements()).toHaveLength(0);
  });

  test("URL 入力欄で Enter を押すと適用される", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor("本文です");

    await userEvent.click(page.getByRole("textbox", { name: "本文" }));
    await userEvent.click(page.getByRole("button", { name: "リンク" }));

    const dialog = page.getByRole("dialog", { name: "リンクを挿入" });

    await expect.element(dialog).toBeVisible();

    const input = page.getByLabelText("URL");

    await input.click();
    await userEvent.keyboard("{ArrowLeft}{Enter}");
    await expect.element(dialog).toBeVisible();
    await input.fill("example.com");
    await userEvent.keyboard("{Enter}");
    await expect.element(dialog).not.toBeInTheDocument();
    expect(screen.container.querySelector("a")?.getAttribute("href")).toBe(
      "https://example.com"
    );
  });

  test("リンク末尾の右（bar.to）へカーソルが出たら小バーを閉じる", async () => {
    await page.viewport(1280, 720);
    await renderEditor("詳しくは [JRA開催情報](https://www.jra.go.jp/)");

    await userEvent.click(page.getByRole("link", { name: "JRA開催情報" }));

    const openButton = page.getByRole("button", { name: "開く" });

    await expect.element(openButton).toBeVisible();
    await userEvent.keyboard("{End}");
    await expect.element(openButton).not.toBeInTheDocument();
  });

  test("リンク開始（bar.from）では小バーを残す", async () => {
    await page.viewport(1280, 720);
    await renderEditor("[JRA](https://www.jra.go.jp/) を見る。");

    await userEvent.click(page.getByRole("link", { name: "JRA" }));

    const openButton = page.getByRole("button", { name: "開く" });

    await expect.element(openButton).toBeVisible();
    await userEvent.keyboard("{ArrowLeft}".repeat(5));
    await expect.element(openButton).toBeVisible();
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

describe("表の見た目と右クリックメニュー", () => {
  const tableMarkdown = "| A | B |\n| --- | --- |\n| 1 | 2 |\n| 3 | 4 |";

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
        .map((item) => item.textContent?.trim())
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
    const italic = page.getByRole("button", { name: "斜体" });

    await userEvent.pointer({ coords: { x: 1, y: 1 } });
    await expect
      .poll(() => buttonVisual(italic.element()))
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

describe("アクセシビリティと検証", () => {
  test("不正な URL はインラインで理由を出し、適用できない", async () => {
    await page.viewport(1280, 720);
    await renderEditor("本文です");

    await userEvent.click(page.getByRole("textbox", { name: "本文" }));
    await userEvent.click(page.getByRole("button", { name: "リンク" }));

    const dialog = page.getByRole("dialog", { name: "リンクを挿入" });

    await expect.element(dialog).toBeVisible();

    const input = page.getByLabelText("URL");
    const apply = page.getByRole("button", { name: "適用" });

    await input.fill("ftp://example.com");
    await expect
      .element(page.getByRole("alert"))
      .toHaveTextContent("http(s) または mailto の URL を入力してください");
    await expect.element(apply).toBeDisabled();
    expect(input.element().getAttribute("aria-invalid")).toBe("true");
    expect(input.element().getAttribute("aria-describedby")).not.toBeNull();
    expect(getComputedStyle(input.element()).borderTopColor).toBe(
      cssValue("color", "--colors-danger-border")
    );
    expect(getComputedStyle(input.element()).backgroundColor).toBe(
      cssValue("color", "--colors-danger-subtle")
    );

    await input.fill("example.com");
    await expect.element(page.getByRole("alert")).not.toBeInTheDocument();
    await expect.element(apply).toBeEnabled();
  });

  test("リンク編集はキャンセルで閉じ、リンクを変えない", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(linkMarkdown);

    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await userEvent.click(page.getByRole("button", { name: "編集" }));

    const dialog = page.getByRole("dialog", { name: "リンクを編集" });

    await expect.element(dialog).toBeVisible();
    await page.getByLabelText("URL").fill("https://example.com");
    await userEvent.click(page.getByRole("button", { name: "キャンセル" }));
    await expect.element(dialog).not.toBeInTheDocument();
    expect(screen.container.querySelector("a")?.getAttribute("href")).toBe(
      "https://www.jra.go.jp/"
    );
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveFocus();
  });

  test("キーボードでリンク内にキャレットを置くと小バーが出て、リンクボタンが押下状態になる", async () => {
    await page.viewport(1280, 720);
    await renderEditor(linkMarkdown);

    const textbox = page.getByRole("textbox", { name: "本文" });

    await userEvent.click(textbox);
    await userEvent.keyboard("{End}");
    await userEvent.keyboard("{ArrowLeft}".repeat(6));

    await expect
      .element(page.getByRole("button", { name: "開く" }))
      .toBeVisible();
    expect(
      page
        .getByRole("toolbar", { name: "リンク操作" })
        .element()
        .getAttribute("aria-label")
    ).toBe("リンク操作");
    await expect
      .element(page.getByRole("button", { name: "リンク" }))
      .toHaveAttribute("aria-pressed", "true");
  });

  test("未保存の変更があるときはリンクを開く前に確認する", async () => {
    await page.viewport(1280, 720);
    const open = vi.spyOn(window, "open");

    await render(
      <MarkdownEditor aria-label="本文" isDirty value={linkMarkdown} />
    );

    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toBeVisible();
    await userEvent.click(page.getByRole("link", { name: "JRA" }));
    await userEvent.click(page.getByRole("button", { name: "開く" }));

    const dialog = page.getByRole("alertdialog", {
      name: "別タブで開きますか？",
    });

    await expect.element(dialog).toBeVisible();
    expect(open).not.toHaveBeenCalled();

    await userEvent.click(dialog.getByRole("button", { name: "別タブで開く" }));
    await expect.element(dialog).not.toBeInTheDocument();
    expect(open).toHaveBeenCalledWith(
      "https://www.jra.go.jp/",
      "_blank",
      "noopener,noreferrer"
    );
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

  test("エラーを渡すと本文が invalid になり、エラー文と結びつく", async () => {
    await page.viewport(1280, 720);

    const screen = await render(
      <MarkdownEditor error="本文を入力してください" value="" />
    );

    const textbox = screen.getByRole("textbox", { name: "本文" });

    await expect.element(textbox).toBeVisible();
    expect(textbox.element().getAttribute("aria-invalid")).toBe("true");
    const describedBy = textbox.element().getAttribute("aria-describedby");

    expect(describedBy).not.toBeNull();
    expect(
      screen.container.querySelector(`[id="${describedBy ?? ""}"]`)?.textContent
    ).toBe("本文を入力してください");

    const root = textbox.element().closest("[data-invalid]");

    if (!(root instanceof HTMLElement)) {
      throw new TypeError("invalid の外枠が見つからない");
    }

    expect(getComputedStyle(root).borderTopColor).toBe(
      cssValue("color", "--colors-danger-border")
    );
    expect(getComputedStyle(root).backgroundColor).toBe(
      cssValue("color", "--colors-danger-subtle")
    );
  });

  test("小バーに Tab で入り矢印キーで移動し、Escape で本文へフォーカスが戻る", async () => {
    await page.viewport(1280, 720);
    await renderEditor(linkMarkdown);

    const textbox = page.getByRole("textbox", { name: "本文" });

    await userEvent.click(textbox);
    await userEvent.keyboard("{End}");
    await userEvent.keyboard("{ArrowLeft}".repeat(6));

    await expect
      .element(page.getByRole("button", { name: "開く" }))
      .toBeVisible();

    await userEvent.keyboard("{Tab}");
    expect(page.getByRole("button", { name: "開く" }).element()).toBe(
      document.activeElement
    );

    await userEvent.keyboard("{ArrowRight}");
    expect(page.getByRole("button", { name: "編集" }).element()).toBe(
      document.activeElement
    );

    await userEvent.keyboard("{ArrowLeft}");
    expect(page.getByRole("button", { name: "開く" }).element()).toBe(
      document.activeElement
    );

    await userEvent.keyboard("{Escape}");
    await expect
      .element(page.getByRole("button", { name: "開く" }))
      .not.toBeInTheDocument();
    await expect.element(textbox).toHaveFocus();
  });

  test("小バーの解除をキーボードで押すとリンクが外れフォーカスが本文へ戻る", async () => {
    await page.viewport(1280, 720);
    const screen = await renderEditor(linkMarkdown);

    const textbox = page.getByRole("textbox", { name: "本文" });

    await userEvent.click(textbox);
    await userEvent.keyboard("{End}");
    await userEvent.keyboard("{ArrowLeft}".repeat(6));
    await expect
      .element(page.getByRole("button", { name: "解除" }))
      .toBeVisible();

    await userEvent.keyboard("{Tab}");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(page.getByRole("button", { name: "解除" }).element()).toBe(
      document.activeElement
    );

    await userEvent.keyboard("{Enter}");
    expect(screen.container.querySelector("a")).toBeNull();
    await expect.element(textbox).toHaveFocus();
  });

  test("モバイルの書式行は狭い幅でもボタンを潰さず横スクロールで届く", async () => {
    await page.viewport(320, 720);

    const screen = await render(
      <div style={{ padding: "16px" }}>
        <MarkdownEditor aria-label="本文" value="本文です" />
      </div>
    );

    const [mobileToolbar] = screen.container.querySelectorAll(
      '[role="toolbar"][aria-label="書式"]'
    );

    if (!(mobileToolbar instanceof HTMLElement)) {
      throw new TypeError("モバイルのツールバーが見つからない");
    }

    const row = mobileToolbar.firstElementChild;

    if (!(row instanceof HTMLElement)) {
      throw new TypeError("書式の1行目が見つからない");
    }

    expect(getComputedStyle(row).overflowX).toBe("auto");
    expect(row.scrollWidth).toBeGreaterThan(row.clientWidth);

    const redo = [...row.querySelectorAll("button")].at(-1);

    if (!(redo instanceof HTMLElement)) {
      throw new TypeError("やり直すボタンが見つからない");
    }

    expect(redo.getBoundingClientRect().width).toBe(44);

    row.scrollLeft = row.scrollWidth;
    const rowRect = row.getBoundingClientRect();
    const redoRect = redo.getBoundingClientRect();

    expect(redoRect.right).toBeLessThanOrEqual(rowRect.right + 1);
  });

  test("下端の保存バーがある画面ではドックの下端オフセットでバーに隠れない", async () => {
    await page.viewport(390, 844);

    const screen = await render(
      <div
        style={{ height: "500px", overflowY: "auto" }}
        data-testid="scroll-box"
      >
        <div
          ref={(el) => {
            el?.style.setProperty("--markdown-editor-dock-bottom", "76px");
          }}
        >
          <MarkdownEditor
            aria-label="本文"
            value={Array.from({ length: 30 }, (_, i) => `本文 ${i + 1}`).join(
              "\n\n"
            )}
          />
          <div
            data-testid="save-bar"
            style={{
              background: "white",
              bottom: 0,
              height: "76px",
              position: "sticky",
              zIndex: 10,
            }}
          >
            保存
          </div>
        </div>
      </div>
    );

    const scrollBox = screen.container.querySelector(
      '[data-testid="scroll-box"]'
    );

    if (!(scrollBox instanceof HTMLElement)) {
      throw new TypeError("スクロール容器が見つからない");
    }

    scrollBox.scrollTop = 120;

    const toolbars = [
      ...screen.container.querySelectorAll(
        '[role="toolbar"][aria-label="書式"]'
      ),
    ];

    const mobilePanel = toolbars.find(
      (el) => getComputedStyle(el).display !== "none"
    );

    const dock = mobilePanel?.parentElement;
    const bar = screen.container.querySelector('[data-testid="save-bar"]');

    if (!(dock instanceof HTMLElement) || !(bar instanceof HTMLElement)) {
      throw new TypeError("ドックまたは保存バーが見つからない");
    }

    expect(getComputedStyle(dock).bottom).toBe("76px");
    expect(dock.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      bar.getBoundingClientRect().top + 1
    );
  });

  test("モバイルの見出しメニューは見出し1・2・3を選べる", async () => {
    await page.viewport(390, 844);
    const screen = await renderEditor("本文です");

    await userEvent.click(
      page.getByRole("button", { name: "見出しレベル: 本文" })
    );
    await userEvent.click(page.getByRole("menuitemradio", { name: "見出し3" }));
    await expect
      .element(screen.getByRole("heading", { level: 3 }))
      .toBeVisible();
  });

  test("モバイルの書式ドックはカードの角に触れず、紙面の内側に収まる", async () => {
    await page.viewport(390, 844);
    const screen = await renderEditor("本文です");

    const toolbar = screen.container.querySelector(
      '[role="toolbar"][aria-label="書式"]'
    );

    if (!(toolbar instanceof HTMLElement)) {
      throw new TypeError("ツールバーが見つからない");
    }

    const dockWrap = toolbar.parentElement;

    if (!(dockWrap instanceof HTMLElement)) {
      throw new TypeError("ドックの外枠が見つからない");
    }

    const root = dockWrap.parentElement;

    if (!(root instanceof HTMLElement)) {
      throw new TypeError("エディタの外枠が見つからない");
    }

    const panel = toolbar.getBoundingClientRect();
    const card = root.getBoundingClientRect();

    expect(getComputedStyle(root).overflow).toBe("clip");
    expect(panel.left - card.left).toBeGreaterThanOrEqual(4);
    expect(card.right - panel.right).toBeGreaterThanOrEqual(4);
    expect(card.bottom - panel.bottom).toBeGreaterThanOrEqual(4);
  });

  test("モバイルの書式バーは下端に貼り付き、デスクトップのボタンも 44px になる", async () => {
    await page.viewport(390, 844);
    const screen = await renderEditor("本文");

    const mobileWrap = screen.container.querySelector(
      '[role="toolbar"][aria-label="書式"]'
    )?.parentElement;

    if (!(mobileWrap instanceof HTMLElement)) {
      throw new TypeError("モバイルバーが見つからない");
    }

    const style = getComputedStyle(mobileWrap);

    expect(style.position).toBe("sticky");
    expect(style.bottom).toBe("0px");

    await page.viewport(1280, 720);

    const desktopButton = page
      .getByRole("button", { name: "太字" })
      .element()
      .getBoundingClientRect();

    expect({
      height: desktopButton.height,
      width: desktopButton.width,
    }).toStrictEqual({
      height: 44,
      width: 44,
    });
  });
});
