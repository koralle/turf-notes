import { useState } from "react";
import { describe, expect, test } from "vite-plus/test";
import { userEvent } from "vite-plus/test/browser";
import { render } from "vitest-browser-react";

import { TextField } from ".";
import { expectSameColor } from "../../lib/test-color";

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

  test("aria-labelで欄を引け、defaultValueが初期値になる", async () => {
    const screen = await render(
      <TextField
        aria-label="パスキーの名前"
        defaultValue="MacBook"
        name="passkeyName"
        placeholder="名前を入れてください"
      />
    );

    const input = screen.getByRole("textbox", { name: "パスキーの名前" });

    await expect.element(input).toHaveValue("MacBook");
    await expect
      .element(screen.getByPlaceholder("名前を入れてください"))
      .toBeVisible();
  });

  test("labelもaria-labelも無ければnameで隠しラベルを付け、無ければ入力欄になる", async () => {
    const screen = await render(
      <>
        <TextField name="passkeyName" />
        <TextField />
      </>
    );

    await expect
      .element(screen.getByRole("textbox", { name: "passkeyName" }))
      .toBeVisible();
    await expect
      .element(screen.getByRole("textbox", { name: "入力欄" }))
      .toBeVisible();
  });

  test("ヒント・errorId・必須・パスワード型を渡せる", async () => {
    const screen = await render(
      <TextField
        ariaDescribedBy="ext-desc"
        ariaInvalid
        autoComplete="current-password"
        error="間違っています"
        errorId="pw-error"
        hint="半角で入れてください"
        id="pw"
        label="パスワード"
        name="password"
        required
        type="password"
      />
    );

    await expect
      .element(screen.getByText("半角で入れてください"))
      .toBeVisible();
    expect(document.querySelector("#pw-error")?.textContent).toContain(
      "間違っています"
    );
    expect(screen.getByLabelText("パスワード").element()).toBeTruthy();
  });

  test("isDisabledで欄を無効化でき、classNameを足せる", async () => {
    const screen = await render(
      <TextField className="tf-custom" isDisabled label="名前" name="name" />
    );

    const input = screen.getByRole("textbox", { name: "名前" });

    await expect.element(input).toBeDisabled();
    expect(input.element().closest(".tf-custom")).not.toBeNull();
  });

  test("無効時は bgDisabled の面になり、有効時の bgSurface と違う", async () => {
    const screen = await render(
      <>
        <TextField isDisabled label="無効" name="disabled" />
        <TextField label="有効" name="enabled" />
      </>
    );

    const disabledStyle = getComputedStyle(
      screen.getByRole("textbox", { name: "無効" }).element()
    );

    const enabledStyle = getComputedStyle(
      screen.getByRole("textbox", { name: "有効" }).element()
    );

    expectSameColor(disabledStyle.backgroundColor, "bg-disabled");
    expectSameColor(enabledStyle.backgroundColor, "bg-surface");
    expectSameColor(disabledStyle.color, "text-secondary");
  });

  test("inputMode・spellCheck・autoFocus・onBlur を素通しする", async () => {
    const blurred: string[] = [];

    const screen = await render(
      <TextField
        autoFocus
        inputMode="email"
        label="メールアドレス"
        onBlur={() => {
          blurred.push("blur");
        }}
        spellCheck={false}
      />
    );

    const input = screen.getByRole("textbox", { name: "メールアドレス" });

    expect(input.element().getAttribute("inputmode")).toBe("email");
    expect(input.element().getAttribute("spellcheck")).toBe("false");
    await expect.element(input).toHaveFocus();

    await userEvent.tab();

    expect(blurred).toStrictEqual(["blur"]);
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
