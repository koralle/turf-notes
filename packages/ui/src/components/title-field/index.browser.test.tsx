import { useState } from "react";
import { describe, expect, test } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { TitleField } from ".";

const Harness = ({ error }: { error?: string }) => {
  const [title, setTitle] = useState("");

  return (
    <TitleField error={error} id="title" onChange={setTitle} value={title} />
  );
};

describe("TitleField", () => {
  test("打った文字が値になる", async () => {
    const screen = await render(<Harness />);

    const input = screen.getByRole("textbox", { name: "タイトル" });

    await userEvent.type(input, "秋華賞は前残りだった");

    await expect.element(input).toHaveValue("秋華賞は前残りだった");
  });

  test("入力欄は 44px のタップ高さを持つ", async () => {
    const screen = await render(<Harness />);
    const input = screen.getByRole("textbox", { name: "タイトル" }).element();

    expect(input.getBoundingClientRect().height).toBe(44);
  });

  test("ポインタ操作ではリングを出さず、Tab で入ったときは出す", async () => {
    const screen = await render(<Harness />);
    const input = screen.getByRole("textbox", { name: "タイトル" }).element();

    document.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    input.focus();

    expect(getComputedStyle(input).outlineStyle).toBe("none");

    document.dispatchEvent(
      new KeyboardEvent("keydown", { bubbles: true, key: "Tab" })
    );
    input.focus();

    expect(getComputedStyle(input).outlineStyle).toBe("solid");
  });

  test("空でも保存できることを、任意のプレースホルダで示す", async () => {
    const screen = await render(<Harness />);

    await expect
      .element(screen.getByPlaceholder("タイトル（任意）"))
      .toBeVisible();
  });

  test("タイトルの説明文が入力欄の説明として読める", async () => {
    const screen = await render(<Harness />);

    const input = screen.getByRole("textbox", { name: "タイトル" }).element();
    const describedBy = input.getAttribute("aria-describedby");

    expect(describedBy).not.toBeNull();
    expect(
      document.querySelector(`[id="${describedBy ?? ""}"]`)?.textContent
    ).toContain("タイトルが空のときは、本文の最初の行が見出しになります");
  });

  test("エラーがあるときも説明文とエラーの両方が入力欄に関連付く", async () => {
    const screen = await render(<Harness error="タイトルは60文字までです" />);

    const input = screen.getByRole("textbox", { name: "タイトル" }).element();
    const describedBy = input.getAttribute("aria-describedby");

    expect(describedBy).not.toBeNull();

    const texts = (describedBy ?? "")
      .split(" ")
      .map((id) => document.querySelector(`[id="${id}"]`)?.textContent ?? "")
      .join(" ");

    expect(texts).toContain(
      "タイトルが空のときは、本文の最初の行が見出しになります"
    );
    expect(texts).toContain("タイトルは60文字までです");
  });

  test("エラーを渡すと入力欄の上に出し、欄が invalid になる", async () => {
    const screen = await render(<Harness error="タイトルは60文字までです" />);

    await expect
      .element(screen.getByText("タイトルは60文字までです"))
      .toBeVisible();
    expect(
      screen
        .getByRole("textbox", { name: "タイトル" })
        .element()
        .getAttribute("aria-invalid")
    ).toBe("true");
  });

  test("Enter では送信しない（保存は明示的な操作のまま）", async () => {
    const screen = await render(<Harness />);

    let submitted = false;

    document.body.addEventListener("submit", () => {
      submitted = true;
    });

    await userEvent.type(
      screen.getByRole("textbox", { name: "タイトル" }),
      "{Enter}"
    );

    expect(submitted).toBe(false);
  });
});
