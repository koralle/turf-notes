import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { MarkdownEditor } from "..";
import { renderEditor, selectAllInEditor } from "./test-helpers";

afterEach(() => {
  vi.restoreAllMocks();
});

const openMore = async () => {
  await userEvent.click(page.getByRole("button", { name: "その他の書式" }));
};

const visibleToolbar = () => {
  const toolbars = [
    ...document.querySelectorAll<HTMLElement>(
      '[role="toolbar"][aria-label="書式"]'
    ),
  ].filter((element) => element.getClientRects().length > 0);

  expect(toolbars).toHaveLength(1);

  const [toolbar] = toolbars;

  if (toolbar === undefined) {
    throw new TypeError("可視のツールバーが見つからない");
  }

  return toolbar;
};

const mobileToolbar = () => {
  const toolbar = document.querySelector<HTMLElement>(
    '[role="toolbar"][aria-label="書式"]'
  );

  if (toolbar === null) {
    throw new TypeError("ツールバーが見つからない");
  }

  const mobile = [
    ...document.querySelectorAll<HTMLElement>(
      '[role="toolbar"][aria-label="書式"]'
    ),
  ].find(
    (element) => element.querySelector('[aria-label^="見出しレベル:"]') !== null
  );

  if (mobile === undefined) {
    throw new TypeError("モバイルのツールバーが見つからない");
  }

  return mobile;
};

describe("MarkdownEditor の書式バー（モバイル）", () => {
  test("390px では全ボタンが 44px で1行に並ぶ", async () => {
    await page.viewport(390, 844);
    await renderEditor("本文");

    const toolbar = visibleToolbar();

    const labels = [...toolbar.querySelectorAll("button")].map(
      (button) => button.getAttribute("aria-label") ?? button.textContent.trim()
    );

    expect(labels).toStrictEqual([
      "見出しレベル: 本文",
      "太字",
      "箇条書き",
      "リンク",
      "その他の書式",
      "元に戻す",
      "やり直す",
    ]);

    const box = page
      .getByRole("button", { name: "太字" })
      .element()
      .getBoundingClientRect();

    expect(box.width).toBe(44);
    expect(box.height).toBe(44);
    expect(toolbar.parentElement?.getBoundingClientRect().height).toBeLessThan(
      60
    );
  });

  test("モバイルの「その他の書式」から番号付きリスト・引用・インラインコードを実行できる", async () => {
    await page.viewport(390, 844);
    const screen = await renderEditor("本文");

    await selectAllInEditor();
    await openMore();
    await userEvent.click(
      page.getByRole("menuitem", { name: /^番号付きリスト/u })
    );
    expect(screen.container.querySelector("ol")).not.toBeNull();

    await openMore();
    await userEvent.click(page.getByRole("menuitem", { name: /^引用/u }));
    expect(screen.container.querySelector("blockquote")).not.toBeNull();

    await openMore();
    await userEvent.click(
      page.getByRole("menuitem", { name: /^インラインコード/u })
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

  test("横向きスマホ（844x390）でもモバイル用バーだけが見える", async () => {
    await page.viewport(844, 390);
    await renderEditor("本文");

    const visible = visibleToolbar();

    expect(
      visible.querySelector('[aria-label^="見出しレベル:"]')
    ).not.toBeNull();
  });

  test("タブレット（768x1024）では PC 用ツールバーだけが見える", async () => {
    await page.viewport(768, 1024);
    await renderEditor("本文");

    const visible = visibleToolbar();

    expect(visible.querySelector('[aria-label^="見出しレベル:"]')).toBeNull();
  });

  test("モバイルの斜体・箇条書き・番号付きリスト・引用が動く", async () => {
    await page.viewport(390, 844);
    const screen = await renderEditor("本文");

    await selectAllInEditor();
    await openMore();
    await userEvent.click(page.getByRole("menuitem", { name: /^斜体/u }));
    const italic = screen.container.querySelector("em") !== null;

    await openMore();
    await userEvent.click(page.getByRole("menuitem", { name: /^斜体/u }));
    await userEvent.click(page.getByRole("button", { name: "箇条書き" }));
    const list = screen.container.querySelector("ul") !== null;

    await userEvent.click(page.getByRole("button", { name: "箇条書き" }));
    await openMore();
    await userEvent.click(
      page.getByRole("menuitem", { name: /^番号付きリスト/u })
    );
    const ordered = screen.container.querySelector("ol") !== null;

    await openMore();
    await userEvent.click(
      page.getByRole("menuitem", { name: /^番号付きリスト/u })
    );
    await openMore();
    await userEvent.click(page.getByRole("menuitem", { name: /^引用/u }));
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
    await openMore();
    await userEvent.click(
      page.getByRole("menuitem", { name: /^インラインコード/u })
    );
    expect(screen.container.querySelector("code")).not.toBeNull();
    await userEvent.click(page.getByRole("button", { name: "元に戻す" }));
    expect(screen.container.querySelector("code")).toBeNull();
    await expect
      .element(page.getByRole("button", { name: "元に戻す" }))
      .toBeDisabled();
  });
});

describe("MarkdownEditor のモバイル書式バーの寸法と配置", () => {
  test("狭い幅でもボタンを潰さず横スクロールで端まで届く", async () => {
    await page.viewport(320, 720);

    await render(
      <div style={{ padding: "16px" }}>
        <MarkdownEditor aria-label="本文" value="本文です" />
      </div>
    );

    const toolbar = mobileToolbar();

    expect(getComputedStyle(toolbar).overflowX).toBe("auto");
    expect(toolbar.scrollWidth).toBeGreaterThan(toolbar.clientWidth);

    const redo = [...toolbar.querySelectorAll("button")].at(-1);

    if (!(redo instanceof HTMLElement)) {
      throw new TypeError("やり直すボタンが見つからない");
    }

    expect(redo.getBoundingClientRect().width).toBe(44);

    toolbar.scrollLeft = toolbar.scrollWidth;
    const rowRect = toolbar.getBoundingClientRect();
    const redoRect = redo.getBoundingClientRect();

    expect(redoRect.right).toBeLessThanOrEqual(rowRect.right + 1);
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

  test("書式バーはエディタの外の受け皿へ出し、エディタは overflow: clip を持たない", async () => {
    await page.viewport(390, 844);
    const screen = await renderEditor("本文です");

    const toolbar = mobileToolbar();
    const editorRoot = screen.container.firstElementChild;

    if (!(editorRoot instanceof HTMLElement)) {
      throw new TypeError("エディタの外枠が見つからない");
    }

    expect(editorRoot.contains(toolbar)).toBe(false);
    expect(getComputedStyle(editorRoot).overflow).not.toBe("clip");
  });

  test("モバイル・デスクトップのボタンは 44px になる", async () => {
    await page.viewport(390, 844);
    await renderEditor("本文");

    const mobileButton = page
      .getByRole("button", { name: "太字" })
      .element()
      .getBoundingClientRect();

    expect({
      height: mobileButton.height,
      width: mobileButton.width,
    }).toStrictEqual({
      height: 44,
      width: 44,
    });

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
