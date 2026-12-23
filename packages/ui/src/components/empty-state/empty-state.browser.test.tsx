import { describe, expect, test } from "vite-plus/test";
import { render } from "vitest-browser-react";

import { EmptyState } from ".";

describe("EmptyState", () => {
  test("渡した文言をそのまま出す", async () => {
    const screen = await render(
      <EmptyState>このレースのメモはまだありません。</EmptyState>
    );

    await expect
      .element(screen.getByText("このレースのメモはまだありません。"))
      .toBeVisible();
  });

  test("アイコンを渡すと文言の上に出し、読み上げからは隠す", async () => {
    const screen = await render(
      <EmptyState icon={<span data-testid="empty-icon">i</span>}>
        まだメモがありません。
      </EmptyState>
    );

    await expect.element(screen.getByTestId("empty-icon")).toBeVisible();
    expect(
      screen
        .getByTestId("empty-icon")
        .element()
        .parentElement?.getAttribute("aria-hidden")
    ).toBe("true");
    await expect
      .element(screen.getByText(/まだメモがありません。/u))
      .toBeVisible();
  });

  test("action を渡すと導線を出す", async () => {
    const screen = await render(
      <EmptyState action={<a href="/memos/new">新規メモ</a>}>
        まだメモがありません。
      </EmptyState>
    );

    await expect
      .element(screen.getByRole("link", { name: "新規メモ" }))
      .toBeVisible();
  });
});
