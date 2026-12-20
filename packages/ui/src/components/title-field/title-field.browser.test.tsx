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

  test("空でも保存できることを、任意のプレースホルダで示す", async () => {
    const screen = await render(<Harness />);

    await expect
      .element(screen.getByPlaceholder("タイトル（任意）"))
      .toBeVisible();
  });

  test("Markdown の説明文が入力欄の説明として読める", async () => {
    const screen = await render(<Harness />);

    const input = screen.getByRole("textbox", { name: "タイトル" }).element();
    const describedBy = input.getAttribute("aria-describedby");

    expect(describedBy).not.toBeNull();
    expect(
      document.querySelector(`[id="${describedBy ?? ""}"]`)?.textContent
    ).toContain("本文は Markdown");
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
