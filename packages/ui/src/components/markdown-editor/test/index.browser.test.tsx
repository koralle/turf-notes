import { useState } from "react";
import { describe, expect, test, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { MarkdownEditor } from "..";
import { cssValue } from "./test-helpers";

const Stateful = ({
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
        placeholder="レースの感想、馬の観察、買い方の反省など"
        value={value}
      />
      <output>{value}</output>
    </>
  );
};

describe("MarkdownEditor", () => {
  test("初期 value を Markdown として表示し、onChange は呼ばない", async () => {
    const onChange = vi.fn<(value: string) => void>();

    const screen = await render(
      <MarkdownEditor
        aria-label="本文"
        id="body"
        onChange={onChange}
        placeholder="レースの感想"
        value={"# 見出し\n\n**太字**"}
      />
    );

    const textbox = screen.getByRole("textbox", { name: "本文" });

    await expect.element(textbox).toBeVisible();
    expect(textbox.element().id).toBe("body");
    expect(
      screen.getByRole("heading", { level: 1 }).element().textContent
    ).toBe("見出し");
    expect(screen.container.querySelector("strong")?.textContent).toBe("太字");
    expect(onChange).not.toHaveBeenCalled();
  });

  test("本文にフォーカスすると本文自身だけにフォーカスリングを出し、外枠は囲まない", async () => {
    await page.viewport(390, 844);

    const screen = await render(
      <MarkdownEditor aria-label="本文" value="本文" />
    );

    const textbox = screen.getByRole("textbox", { name: "本文" }).element();

    textbox.focus();

    expect(textbox.matches(":focus-visible")).toBe(true);
    const style = getComputedStyle(textbox);

    expect({
      outlineColor: style.outlineColor,
      outlineOffset: style.outlineOffset,
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
    }).toStrictEqual({
      outlineColor: cssValue("color", "--colors-focus-ring"),
      outlineOffset: "-2px",
      outlineStyle: "solid",
      outlineWidth: "2px",
    });

    let ancestor = textbox.parentElement;

    while (ancestor !== null) {
      expect(getComputedStyle(ancestor).outlineStyle).toBe("none");
      ancestor = ancestor.parentElement;
    }
  });

  test("ポインタ操作で本文にフォーカスしたときはリングを出さず、Tab で入ったときは出す", async () => {
    const screen = await render(
      <MarkdownEditor aria-label="本文" value="本文" />
    );

    const textbox = screen.getByRole("textbox", { name: "本文" }).element();

    document.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    textbox.focus();

    expect(getComputedStyle(textbox).outlineStyle).toBe("none");

    document.dispatchEvent(
      new KeyboardEvent("keydown", { bubbles: true, key: "Tab" })
    );
    textbox.focus();

    expect(getComputedStyle(textbox).outlineStyle).toBe("solid");
  });

  test("ユーザー編集で Markdown 文字列を onChange に渡す", async () => {
    const onChange = vi.fn<(value: string) => void>();
    const screen = await render(<Stateful onChange={onChange} />);
    const textbox = screen.getByRole("textbox", { name: "本文" });

    await expect.element(textbox).toBeVisible();
    await userEvent.click(textbox);
    await userEvent.type(textbox, "道中で力みが出た。");

    await expect
      .poll(() => onChange.mock.calls.at(-1)?.[0])
      .toBe("道中で力みが出た。");
  });

  test("親が onChange の値をそのまま返しても、続けて入力できる", async () => {
    const screen = await render(<Stateful />);
    const textbox = screen.getByRole("textbox", { name: "本文" });

    await expect.element(textbox).toBeVisible();
    await userEvent.click(textbox);
    await userEvent.type(textbox, "道中で力みが出た。");

    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("道中で力みが出た。");

    await userEvent.type(textbox, "続き");

    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("道中で力みが出た。続き");
  });

  test("外部から value を差し替えると表示が追従し、onChange は呼ばない", async () => {
    const onChange = vi.fn<(value: string) => void>();

    const screen = await render(
      <MarkdownEditor
        aria-label="本文"
        onChange={onChange}
        value="最初の本文"
      />
    );

    const textbox = screen.getByRole("textbox", { name: "本文" });

    await expect.element(textbox).toHaveTextContent("最初の本文");

    await screen.rerender(
      <MarkdownEditor
        aria-label="本文"
        onChange={onChange}
        value={"# 差し替え\n\n**太字**"}
      />
    );

    await expect
      .element(screen.getByRole("heading", { level: 1 }))
      .toHaveTextContent("差し替え");
    expect(
      screen.getByRole("textbox", { name: "本文" }).element().textContent
    ).toContain("太字");
    expect(onChange).not.toHaveBeenCalled();
  });

  test("disabled では編集できず、切り替えても onChange を呼ばない", async () => {
    const onChange = vi.fn<(value: string) => void>();

    const screen = await render(
      <MarkdownEditor
        aria-label="本文"
        onChange={onChange}
        value="編集できない本文"
      />
    );

    const textbox = screen.getByRole("textbox", { name: "本文" });

    await expect.element(textbox).toBeVisible();

    await screen.rerender(
      <MarkdownEditor
        aria-label="本文"
        disabled
        onChange={onChange}
        value="編集できない本文"
      />
    );

    await expect
      .element(screen.getByRole("textbox", { name: "本文" }))
      .toHaveAttribute("contenteditable", "false");
    await expect
      .element(screen.getByRole("textbox", { name: "本文" }))
      .toHaveAttribute("aria-disabled", "true");

    screen.getByRole("textbox", { name: "本文" }).element().focus();
    await userEvent.keyboard("追記");

    expect(
      screen.getByRole("textbox", { name: "本文" }).element().textContent
    ).toBe("編集できない本文");
    expect(onChange).not.toHaveBeenCalled();
  });

  test("placeholder を空の文書に出す", async () => {
    const screen = await render(
      <MarkdownEditor aria-label="本文" placeholder="レースの感想" value="" />
    );

    const textbox = screen.getByRole("textbox", { name: "本文" });

    await expect.element(textbox).toBeVisible();
    await expect
      .poll(() => textbox.element().dataset["placeholder"])
      .toBe("レースの感想");
    expect(textbox.element().getAttribute("aria-placeholder")).toBe(
      "レースの感想"
    );
    expect(
      textbox
        .element()
        .querySelector("p")
        ?.classList.contains("is-editor-empty")
    ).toBe(true);
  });
});

describe("MarkdownEditor の検証", () => {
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

    expect(getComputedStyle(root).backgroundColor).toBe(
      cssValue("color", "--colors-danger-subtle")
    );
  });
});
