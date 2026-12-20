import { useState } from "react";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";

import { TextField } from ".";

const Harness = ({ error }: { error?: string }) => {
  const [value, setValue] = useState("");

  return (
    <TextField
      error={error}
      id="email"
      label="メールアドレス"
      name="email"
      onChange={setValue}
      type="email"
      value={value}
    />
  );
};

describe("TextField", () => {
  test("ラベルで欄を引けて、打った文字が値になる", async () => {
    const screen = await render(<Harness />);

    const input = screen.getByRole("textbox", { name: "メールアドレス" });

    await userEvent.type(input, "me@example.com");

    await expect.element(input).toHaveValue("me@example.com");
  });

  test("Tab で欄に移り、フォーカスが当たる", async () => {
    const screen = await render(<Harness />);

    const input = screen.getByRole("textbox", { name: "メールアドレス" });

    await userEvent.tab();

    expect(document.activeElement).toBe(input.element());
  });

  test("エラーを渡すと欄が invalid になり、エラー文言が見える", async () => {
    const screen = await render(<Harness error="形式が違います" />);

    await expect.element(screen.getByText("形式が違います")).toBeVisible();
    expect(
      screen
        .getByRole("textbox", { name: "メールアドレス" })
        .element()
        .getAttribute("aria-invalid")
    ).toBe("true");
  });
});
