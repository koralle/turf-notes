import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { MarkdownEditor } from ".";
import {
  linkMarkdown,
  modKey,
  renderEditor,
  selectAllInEditor,
} from "./test-helpers";

const singleCharLinkMarkdown = "詳しくは [A](https://example.com) を見る。";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("MarkdownEditor のリンク編集後のキャレット・範囲選択の復帰", () => {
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
});
