import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";

import { linkMarkdown, renderEditor } from "./test-helpers";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("MarkdownEditor のリンク小バー", () => {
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
});
