import { createSignal } from "solid-js";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-solid";
import { userEvent } from "vitest/browser";

import { TitleField } from ".";

const Harness = (props: { error?: string }) => {
  const [title, setTitle] = createSignal("");

  return (
    <TitleField
      error={props.error}
      id="title"
      onChange={(next) => {
        setTitle(next);
      }}
      value={title()}
    />
  );
};

describe("TitleField", () => {
  test("打った文字が値になる", async () => {
    const screen = render(() => <Harness />);

    const input = screen.getByRole("textbox", { name: "タイトル" });

    await userEvent.type(input, "秋華賞は前残りだった");

    await expect.element(input).toHaveValue("秋華賞は前残りだった");
  });

  test("空でも保存できることを、任意のプレースホルダで示す", async () => {
    const screen = render(() => <Harness />);

    await expect
      .element(screen.getByPlaceholder("タイトル（任意）"))
      .toBeVisible();
  });

  test("Markdown の説明文が入力欄の説明として読める", () => {
    const screen = render(() => <Harness />);

    const input = screen.getByRole("textbox", { name: "タイトル" }).element();
    const describedBy = input.getAttribute("aria-describedby");

    expect(describedBy).not.toBeNull();
    expect(
      document.querySelector(`[id="${describedBy ?? ""}"]`)?.textContent
    ).toContain("本文は Markdown");
  });

  test("エラーを渡すと入力欄の上に出し、欄が invalid になる", async () => {
    const screen = render(() => <Harness error="タイトルは60文字までです" />);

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
    const screen = render(() => <Harness />);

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
