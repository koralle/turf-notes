import { describe, expect, test } from "vite-plus/test";
import { render } from "vitest-browser-react";

import { InlineError } from ".";

describe("InlineError", () => {
  test("支援技術に読まれる output として文言を出す", async () => {
    const screen = await render(
      <InlineError>
        保存に失敗しました。読み込み直してもう一度お試しください。
      </InlineError>
    );

    const error = screen.getByRole("status");

    await expect
      .element(error)
      .toHaveTextContent(
        "保存に失敗しました。読み込み直してもう一度お試しください。"
      );
  });

  test("className は既定の見た目に足される（置き換えない）", async () => {
    const screen = await render(
      <InlineError className="custom-spacing">入力が不正です。</InlineError>
    );

    const error = screen.getByRole("status").element();

    expect(error.classList.contains("custom-spacing")).toBe(true);
    // 足しただけなので、渡さなかったときの見た目も残っている。
    await expect
      .element(screen.getByRole("status"))
      .toHaveTextContent("入力が不正です。");
  });

  test("id を渡すとその要素が aria-describedby から指せる", async () => {
    const screen = await render(
      <>
        <input aria-describedby="title-error" aria-label="タイトル" />
        <InlineError id="title-error">レース名が長すぎます。</InlineError>
      </>
    );

    await expect
      .element(screen.getByLabelText("タイトル"))
      .toHaveAttribute("aria-describedby", "title-error");
    expect(screen.container.querySelector("#title-error")?.textContent).toBe(
      "レース名が長すぎます。"
    );
  });
});
