import { createSignal } from "solid-js";
import { describe, expect, test } from "vitest";
import { render } from "vitest-browser-solid";
import { userEvent } from "vitest/browser";

import { BodyField } from ".";

const Harness = (props: { error?: string }) => {
  const [body, setBody] = createSignal("");

  return (
    <BodyField
      error={props.error}
      id="body"
      onChange={(next) => {
        setBody(next);
      }}
      value={body()}
    />
  );
};

describe("BodyField", () => {
  test("打った文字が値になる", async () => {
    const screen = render(() => <Harness />);

    const area = screen.getByRole("textbox", { name: "本文" });

    await userEvent.type(area, "道中で力みが出た。");

    await expect.element(area).toHaveValue("道中で力みが出た。");
  });

  test("改行を入れたまま値になる（複数行の本文）", async () => {
    const screen = render(() => <Harness />);

    const area = screen.getByRole("textbox", { name: "本文" });

    await userEvent.type(area, "1行目{Enter}2行目");

    await expect.element(area).toHaveValue("1行目\n2行目");
  });

  test("エラーを渡すと欄の上に出し、欄が invalid になる", async () => {
    const screen = render(() => <Harness error="本文を入力してください" />);

    await expect
      .element(screen.getByText("本文を入力してください"))
      .toBeVisible();
    expect(
      screen
        .getByRole("textbox", { name: "本文" })
        .element()
        .getAttribute("aria-invalid")
    ).toBe("true");
  });
});
