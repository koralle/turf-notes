import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { MarkdownEditor } from ".";
import { renderEditor, selectAllInEditor } from "./test-helpers";

afterEach(() => {
  vi.restoreAllMocks();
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
});

describe("MarkdownEditor のモバイル書式ドックの寸法と配置", () => {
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

  test("モバイルのやり直すボタンで元に戻した編集を復元できる", async () => {
    await page.viewport(390, 844);
    await renderEditor("本文です");

    await selectAllInEditor();
    await userEvent.type(
      page.getByRole("textbox", { name: "本文" }),
      "新しい本文"
    );

    await userEvent.click(page.getByRole("button", { name: "元に戻す" }));
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveTextContent("本文です");

    await userEvent.click(page.getByRole("button", { name: "やり直す" }));
    await expect
      .element(page.getByRole("textbox", { name: "本文" }))
      .toHaveTextContent("新しい本文");
  });
});
