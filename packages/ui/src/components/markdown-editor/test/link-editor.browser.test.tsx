import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { MarkdownEditor } from "..";
import {
  cssValue,
  linkMarkdown,
  modKey,
  renderEditor,
  selectAllInEditor,
} from "./test-helpers";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("MarkdownEditor のリンク編集と Popover", () => {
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

    await expect
      .element(page.getByRole("alertdialog", { name: "別タブで開きますか？" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("dialog", { name: "リンクを編集" }))
      .not.toBeInTheDocument();
    expect(open).not.toHaveBeenCalled();

    await userEvent.click(
      page
        .getByRole("alertdialog", { name: "別タブで開きますか？" })
        .getByRole("button", { name: "キャンセル" })
    );
  });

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
});
